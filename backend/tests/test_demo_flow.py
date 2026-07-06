from __future__ import annotations

import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient

from backend import main


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(main, "DATA_FILE", tmp_path / "easystudy_state.json")
    monkeypatch.setattr(main, "now", lambda: datetime(2026, 7, 4, 2, 0, tzinfo=timezone.utc))
    main.store.backend = "local_json"
    main.store._doc = None
    monkeypatch.setattr(main, "ALLOW_LOCAL_STUDENT_CARD_VERIFICATION", True)
    monkeypatch.setattr(
        main,
        "official_hk_school_records",
        lambda: [
            ("Hong Kong Institute of Information Technology", "pytest official school list"),
            ("HKIIT", "pytest official school list"),
        ],
    )

    with TestClient(main.app) as test_client:
        response = test_client.post("/api/admin/reset")
        assert response.status_code == 200
        assert response.json()["storage"] == "local_json"
        yield test_client


def _json(response: Any) -> dict[str, Any]:
    assert response.status_code < 400, response.text
    return response.json()


def test_mysql_state_document_loads_plain_dict() -> None:
    class FakeMySQLDocument(main.MySQLStateDocument):
        def __init__(self, payload: dict[str, Any] | None) -> None:
            self.payload = payload

        def get(self) -> dict[str, Any] | None:
            return self.payload

    store = main.StateStore.__new__(main.StateStore)
    store.backend = "mysql"
    store._doc = FakeMySQLDocument({"schema_version": main.SCHEMA_VERSION, "users": {}})

    assert main.StateStore.load(store) == {"schema_version": main.SCHEMA_VERSION, "users": {}}
    assert store.backend == "mysql"


def test_mysql_identifier_validation_blocks_sql_injection() -> None:
    assert main.safe_mysql_identifier("easystudy_state_documents", fallback="state") == "easystudy_state_documents"
    with pytest.raises(ValueError):
        main.safe_mysql_identifier("state; DROP TABLE users", fallback="state")


def test_mysql_config_uses_explicit_mysql_env_when_database_url_is_not_mysql(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(main, "MYSQL_DATABASE_URL", "postgres://ignored.example/easystudy")
    monkeypatch.setattr(main, "STORAGE_BACKEND", "mysql")
    monkeypatch.setattr(main, "MYSQL_HOST", "mysql")
    monkeypatch.setattr(main, "MYSQL_PORT", 3307)
    monkeypatch.setattr(main, "MYSQL_USER", "easy")
    monkeypatch.setattr(main, "MYSQL_PASSWORD", "pw")
    monkeypatch.setattr(main, "MYSQL_DATABASE", "study")

    assert main.mysql_config_from_env() == {
        "host": "mysql",
        "port": 3307,
        "user": "easy",
        "password": "pw",
        "database": "study",
    }


def _human_token(client: TestClient) -> str:
    challenge = _json(client.post("/api/auth/human-challenge"))
    numbers = [int(value) for value in re.findall(r"\d+", challenge["question"])]
    assert len(numbers) == 2
    answer = numbers[0] + numbers[1] if "+" in challenge["question"] else numbers[0] - numbers[1]
    verified = _json(
        client.post(
            "/api/auth/human-challenge/verify",
            json={"challenge_id": challenge["challenge_id"], "answer": str(answer)},
        )
    )
    return verified["human_verification_token"]


def _email_code(client: TestClient, email: str) -> dict[str, Any]:
    sent = _json(
        client.post(
            "/api/auth/email-code",
            json={"email": email, "human_verification_token": _human_token(client), "purpose": "register"},
        )
    )
    assert sent["delivery_mode"] == "demo"
    assert sent["demo_code"]
    return sent


def _email_verification_token(client: TestClient, email: str) -> str:
    sent = _email_code(client, email)
    verified = _json(
        client.post(
            "/api/auth/email-code/verify",
            json={"email": email, "email_code_id": sent["email_code_id"], "email_code": sent["demo_code"]},
        )
    )
    return verified["email_verification_token"]


def _register(client: TestClient, email: str, display_name: str, student_id: str) -> dict[str, Any]:
    sent = _email_code(client, email)
    payload = {
        "display_name": display_name,
        "student_id": student_id,
        "email": email,
        "password": "correct-horse-battery-staple",
        "human_verification_token": _human_token(client),
        "email_code_id": sent["email_code_id"],
        "email_code": sent["demo_code"],
    }
    created = _json(client.post("/api/auth/register", json=payload))
    logged_in = _json(client.post("/api/auth/login", json={"email": email, "password": payload["password"]}))
    assert logged_in["user"]["user_id"] == created["user"]["user_id"]
    assert logged_in["storage_backend"] == "local_json"
    return logged_in["user"]


def _verify_student(client: TestClient, user_id: str, student_id: str) -> dict[str, Any]:
    verified = _json(
        client.post(
            f"/api/users/{user_id}/student-verification",
            json={
                "user_id": user_id,
                "student_id": student_id,
                "local_verification": {
                    "status": "verified",
                    "confidence": 93,
                    "engine": "android-aicore",
                    "reason": "test fixture student card",
                    "checked_at": "2026-06-04T00:00:00+00:00",
                    "model": "pytest",
                },
                "image_base64": "c3R1ZGVudA==",
                "image_mime_type": "image/jpeg",
            },
        )
    )
    assert verified["user"]["is_student_verified"] is True
    assert verified["user"]["student_verification_status"] == "verified"
    assert verified["verification"]["status"] == "verified"
    return verified["user"]


def test_register_requires_human_and_email_verification(client: TestClient) -> None:
    response = client.post(
        "/api/auth/register",
        json={
            "display_name": "Unverified",
            "student_id": "S00001",
            "email": "unverified@example.com",
            "password": "correct-horse-battery-staple",
        },
    )
    assert response.status_code == 403
    assert "人機驗證" in response.text


def test_turnstile_verification_issues_human_token(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    captured: dict[str, Any] = {}

    class FakeTurnstileResponse:
        status_code = 200
        text = '{"ok": true}'

        def json(self) -> dict[str, Any]:
            return {"ok": True}

    def fake_post(url: str, **kwargs: Any) -> FakeTurnstileResponse:
        captured["url"] = url
        captured["json"] = kwargs.get("json")
        captured["headers"] = kwargs.get("headers")
        return FakeTurnstileResponse()

    monkeypatch.setattr(main.httpx, "post", fake_post)
    response = _json(
        client.post(
            "/api/auth/turnstile/verify",
            json={"turnstile_token": "cf-turnstile-test-token"},
            headers={"CF-Connecting-IP": "203.0.113.8"},
        )
    )

    assert captured["url"] == main.AULAMA_REGISTER_INTENT_URL
    assert captured["json"] == {"turnstileToken": "cf-turnstile-test-token"}
    assert captured["headers"]["CF-Connecting-IP"] == "203.0.113.8"
    assert response["human_verification_token"]

    sent = _json(
        client.post(
            "/api/auth/email-code",
            json={
                "email": "turnstile.user@example.com",
                "human_verification_token": response["human_verification_token"],
                "purpose": "register",
            },
        )
    )
    assert sent["demo_code"]


def test_firebase_email_password_token_creates_backend_user(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def fake_lookup(id_token: str, required_provider: str | None = None) -> dict[str, Any]:
        assert id_token == "firebase-email-password-token"
        assert required_provider is None
        return {
            "uid": "firebase-email-uid-12345678",
            "email": "firebase.user@stu.vtc.edu.hk",
            "display_name": "firebase.user",
            "photo_url": "https://example.com/firebase-user.png",
            "provider_ids": ["password"],
        }

    monkeypatch.setattr(main, "firebase_auth_lookup", fake_lookup)

    email_token = _email_verification_token(client, "firebase.user@stu.vtc.edu.hk")
    first = _json(
        client.post(
            "/api/auth/firebase",
            json={"id_token": "firebase-email-password-token", "email_verification_token": email_token},
        )
    )
    second = _json(client.post("/api/auth/firebase", json={"id_token": "firebase-email-password-token"}))

    assert first["user"]["email"] == "firebase.user@stu.vtc.edu.hk"
    assert first["user"]["photo_url"] == "https://example.com/firebase-user.png"
    assert first["user"]["student_id"].startswith("firebase-")
    assert second["user"]["user_id"] == first["user"]["user_id"]
    assert second["user"]["photo_url"] == "https://example.com/firebase-user.png"
    assert first["storage_backend"] == "local_json"


def test_aulama_token_creates_backend_user(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def fake_lookup(id_token: str, required_provider: str | None = None) -> dict[str, Any]:
        assert id_token == "aulama-email-password-token"
        assert required_provider is None
        return {
            "uid": "aulama-email-uid-12345678",
            "email": "aulama.user@stu.vtc.edu.hk",
            "display_name": "Aulama User",
            "photo_url": "https://example.com/aulama-user.png",
            "provider_ids": ["password"],
        }

    monkeypatch.setattr(main, "firebase_auth_lookup", fake_lookup)

    email_token = _email_verification_token(client, "aulama.user@stu.vtc.edu.hk")
    response = _json(
        client.post(
            "/api/auth/aulama-token",
            json={"id_token": "aulama-email-password-token", "email_verification_token": email_token},
        )
    )

    assert response["user"]["email"] == "aulama.user@stu.vtc.edu.hk"
    assert response["user"]["photo_url"] == "https://example.com/aulama-user.png"
    assert response["user"]["student_id"].startswith("firebase-")
    assert response["storage_backend"] == "local_json"


def test_admin_dashboard_token_allows_configured_admin_email(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def fake_lookup(id_token: str, required_provider: str | None = None) -> dict[str, Any]:
        assert id_token == "peter-admin-token"
        return {
            "uid": "firebase-peter-admin",
            "email": "250345400@stu.vtc.edu.hk",
            "display_name": "Peter",
            "photo_url": "https://example.com/peter.png",
            "provider_ids": ["google.com"],
        }

    monkeypatch.setattr(main, "firebase_auth_lookup", fake_lookup)

    response = _json(
        client.get(
            "/api/admin/dashboard-token",
            headers={"Authorization": "Bearer peter-admin-token"},
        )
    )

    assert response["admin"]["email"] == "250345400@stu.vtc.edu.hk"
    assert response["summary"]["total_users"] == 1


def test_admin_dashboard_token_accepts_aulama_admin_session(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def fake_lookup(id_token: str, required_provider: str | None = None) -> dict[str, Any]:
        assert id_token == "global-admin-token"
        return {
            "uid": "firebase-global-admin",
            "email": "global.admin@example.com",
            "display_name": "Global Admin",
            "photo_url": None,
            "provider_ids": ["google.com"],
        }

    def fake_aulama_session_is_admin(cookie_header: str | None, expected_email: str) -> bool:
        assert cookie_header == "hermes_session=test"
        return expected_email == "global.admin@example.com"

    monkeypatch.setattr(main, "ADMIN_EMAILS", set())
    monkeypatch.setattr(main, "firebase_auth_lookup", fake_lookup)
    monkeypatch.setattr(main, "aulama_session_is_admin", fake_aulama_session_is_admin)

    response = _json(
        client.get(
            "/api/admin/dashboard-token",
            headers={"Authorization": "Bearer global-admin-token", "Cookie": "hermes_session=test"},
        )
    )

    assert response["admin"]["email"] == "global.admin@example.com"
    assert response["admin"]["display_name"] == "Global Admin"


def test_admin_can_enable_demo_robot_activity(client: TestClient) -> None:
    admin = _register(client, "250345400@stu.vtc.edu.hk", "Peter Admin", "ES-ADMIN")

    enabled = _json(
        client.post(
            "/api/admin/demo-robot",
            json={
                "admin_user_id": admin["user_id"],
                "enabled": True,
                "intensity": "normal",
                "seed_history": True,
                "note": "pytest demo robot",
            },
        )
    )

    assert enabled["demo_robot"]["enabled"] is True
    assert enabled["demo_robot"]["generated_users"] >= 100
    assert enabled["summary"]["active_sessions"] > 0
    assert enabled["summary"]["open_releases"] > 0
    assert enabled["occupancy_trends"]

    rooms = _json(client.get("/api/rooms"))
    assert any(room["summary"]["app_occupied_count"] > 0 for room in rooms)

    releases = client.get("/api/releases")
    assert releases.status_code == 200
    assert len(releases.json()) > 0

    disabled = _json(
        client.post(
            "/api/admin/demo-robot",
            json={
                "admin_user_id": admin["user_id"],
                "enabled": False,
                "intensity": "normal",
                "seed_history": False,
            },
        )
    )
    assert disabled["demo_robot"]["enabled"] is False


def test_firebase_lookup_preserves_provider_photo_url(monkeypatch: pytest.MonkeyPatch) -> None:
    class FakeResponse:
        def __enter__(self) -> "FakeResponse":
            return self

        def __exit__(self, exc_type: object, exc: object, tb: object) -> None:
            return None

        def read(self) -> bytes:
            return json.dumps(
                {
                    "users": [
                        {
                            "localId": "google-user-12345678",
                            "email": "google.user@example.com",
                            "emailVerified": True,
                            "displayName": "Google User",
                            "providerUserInfo": [
                                {
                                    "providerId": "google.com",
                                    "federatedId": "google.user@example.com",
                                    "displayName": "Google User",
                                    "photoUrl": "https://example.com/google-photo.jpg",
                                }
                            ],
                        }
                    ]
                }
            ).encode()

    monkeypatch.setattr(main, "FIREBASE_WEB_API_KEY", "test-api-key")
    monkeypatch.setattr(main.urllib.request, "urlopen", lambda request, timeout=30: FakeResponse())

    account = main.firebase_auth_lookup("firebase-google-id-token", required_provider="google.com")

    assert account["email"] == "google.user@example.com"
    assert account["display_name"] == "Google User"
    assert account["photo_url"] == "https://example.com/google-photo.jpg"


def test_backend_ai_image_payload_verifies_seat(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    user = _register(client, "ai.seat@stu.vtc.edu.hk", "AI Seat", "S10001")
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "test-key")

    def fake_verify_image_with_dashscope(
        image_base64: str,
        image_mime_type: str | None,
        *,
        student_card: bool = False,
    ) -> main.Verification:
        assert image_base64 == "aW1hZ2U="
        assert image_mime_type == "image/jpeg"
        assert student_card is False
        return main.Verification(
            verification_id="ver_ai_seat",
            status="verified",
            confidence=91,
            checked_at="2026-06-26T00:00:00+00:00",
            message="AI verification via qwen3-vl-plus: seat detected",
        )

    monkeypatch.setattr(main, "verify_image_with_dashscope", fake_verify_image_with_dashscope)

    response = _json(
        client.post(
            "/api/seat-sessions",
            json={
                "user_id": user["user_id"],
                "room_id": "kowloon-public-library-study-room",
                "seat_number": 31,
                "image_base64": "aW1hZ2U=",
                "image_mime_type": "image/jpeg",
            },
        )
    )

    assert response["session"]["verification_status"] == "verified"
    assert response["session"]["verification"]["confidence"] == 91
    assert response["session"]["verification"]["message"].startswith("AI verification via")


def test_closed_study_room_blocks_seat_registration(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(main, "DISABLE_OPENING_HOURS_FOR_TESTING", False)
    monkeypatch.setattr(main, "now", lambda: datetime(2026, 7, 3, 18, 0, tzinfo=timezone.utc))
    user = _verify_student(
        client,
        _register(client, "closed.hours@stu.vtc.edu.hk", "Closed Hours", "S10009")["user_id"],
        "S10009",
    )

    response = client.post(
        "/api/seat-sessions",
        json={
            "user_id": user["user_id"],
            "room_id": "kowloon-public-library-study-room",
            "seat_number": 9,
        },
    )

    assert response.status_code == 409
    assert "登記座位暫停" in response.json()["detail"]
    room = _json(client.get("/api/rooms/kowloon-public-library-study-room", params={"user_id": user["user_id"]}))
    assert room["opening_status"]["is_open"] is False
    assert room["opening_status"]["next_open_at"].startswith("2026-07-04T09:00:00+08:00")


def test_backend_ai_image_payload_verifies_student_card(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    user = _register(client, "ai.student@stu.vtc.edu.hk", "AI Student", "S20002")
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "test-key")

    def fake_verify_image_with_dashscope(
        image_base64: str,
        image_mime_type: str | None,
        *,
        student_card: bool = False,
    ) -> main.Verification:
        assert image_base64 == "c3R1ZGVudA=="
        assert image_mime_type == "image/png"
        assert student_card is True
        return main.Verification(
            verification_id="ver_ai_student",
            status="verified",
            confidence=94,
            checked_at="2026-06-26T00:00:00+00:00",
            message="AI verification via qwen3-vl-plus: student card detected",
        )

    monkeypatch.setattr(main, "verify_image_with_dashscope", fake_verify_image_with_dashscope)

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20002",
                "image_base64": "c3R1ZGVudA==",
                "image_mime_type": "image/png",
            },
        )
    )

    assert response["user"]["is_student_verified"] is True
    assert response["user"]["student_verification_status"] == "verified"
    assert response["verification"]["confidence"] == 94
    assert response["verification"]["message"].startswith("AI verification via")


def test_student_verification_without_image_is_rejected(client: TestClient) -> None:
    user = _register(client, "student.noimage@stu.vtc.edu.hk", "No Image", "S20003")

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20003",
                "photo_hint": "student card school id",
            },
        )
    )

    assert response["user"]["is_student_verified"] is False
    assert response["user"]["student_verification_status"] == "none"
    assert response["verification"]["status"] == "needs_retake"
    assert "requires an uploaded image" in response["verification"]["message"]


def test_student_verification_rejects_unsupported_local_without_backend_ai(client: TestClient) -> None:
    user = _register(client, "student.unsupported@stu.vtc.edu.hk", "Unsupported Local", "S20004")

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20004",
                "local_verification": {
                    "status": "unsupported",
                    "confidence": 0,
                    "engine": "fallback",
                    "reason": "native verifier unavailable",
                },
                "image_base64": "c3R1ZGVudA==",
                "image_mime_type": "image/jpeg",
            },
        )
    )

    assert response["user"]["is_student_verified"] is False
    assert response["user"]["student_verification_status"] == "pending"
    assert response["verification"]["status"] == "pending"
    assert "manual review" in response["verification"]["message"]
    assert response["manual_review"]["status"] == "pending"


def test_student_verification_rejects_client_local_verdict_when_not_allowed(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(main, "ALLOW_LOCAL_STUDENT_CARD_VERIFICATION", False)
    user = _register(client, "student.forgedlocal@stu.vtc.edu.hk", "Forged Local", "S20006")

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20006",
                "local_verification": {
                    "status": "verified",
                    "confidence": 99,
                    "engine": "android-aicore",
                    "reason": "forged client-side verdict",
                },
                "image_base64": "c3R1ZGVudA==",
                "image_mime_type": "image/jpeg",
            },
        )
    )

    assert response["user"]["is_student_verified"] is False
    assert response["user"]["student_verification_status"] == "pending"
    assert response["verification"]["status"] == "pending"
    assert "manual review" in response["verification"]["message"]
    assert response["manual_review"]["status"] == "pending"


def test_student_verification_sends_low_confidence_ai_verified_to_manual_review(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    user = _register(client, "student.lowconf@stu.vtc.edu.hk", "Low Confidence AI", "S20005")
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "test-key")
    monkeypatch.setattr(main, "STUDENT_CARD_AI_MIN_CONFIDENCE", 85)

    def fake_post(url: str, headers: dict[str, str], json: dict[str, object], timeout: float):
        class FakeResponse:
            def raise_for_status(self) -> None:
                return None

            def json(self) -> dict[str, object]:
                return {
                    "choices": [
                        {
                            "message": {
                                "content": '{"status":"verified","confidence":72,"reason":"Some card-like evidence is visible."}'
                            }
                        }
                    ]
                }

        return FakeResponse()

    monkeypatch.setattr(main.httpx, "post", fake_post)

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20005",
                "image_base64": "c3R1ZGVudA==",
                "image_mime_type": "image/jpeg",
            },
        )
    )

    assert response["user"]["is_student_verified"] is False
    assert response["user"]["student_verification_status"] == "pending"
    assert response["verification"]["status"] == "pending"
    assert response["verification"]["confidence"] == 72
    assert "manual review" in response["verification"]["message"]
    assert response["manual_review"]["status"] == "pending"


def test_student_verification_rejects_obvious_non_card_ai_result(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    user = _register(client, "student.garbage@stu.vtc.edu.hk", "Garbage Image", "S20007")
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "test-key")

    def fake_post(url: str, headers: dict[str, str], json: dict[str, object], timeout: float):
        class FakeResponse:
            def raise_for_status(self) -> None:
                return None

            def json(self) -> dict[str, object]:
                return {
                    "choices": [
                        {
                            "message": {
                                "content": '{"status":"needs_retake","confidence":12,"reason":"The image is blank and not a student card."}'
                            }
                        }
                    ]
                }

        return FakeResponse()

    monkeypatch.setattr(main.httpx, "post", fake_post)

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20007",
                "image_base64": "c3R1ZGVudA==",
                "image_mime_type": "image/jpeg",
            },
        )
    )

    assert response["user"]["is_student_verified"] is False
    assert response["user"]["student_verification_status"] == "pending"
    assert response["verification"]["status"] == "needs_retake"
    assert response["verification"]["confidence"] == 12
    assert response["manual_review"]["status"] == "pending"


def test_student_verification_rejects_high_confidence_non_card_ai_result(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    user = _register(client, "student.businesscard@stu.vtc.edu.hk", "Business Card", "S20008")
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "test-key")

    def fake_post(url: str, headers: dict[str, str], json: dict[str, object], timeout: float):
        class FakeResponse:
            def raise_for_status(self) -> None:
                return None

            def json(self) -> dict[str, object]:
                return {
                    "choices": [
                        {
                            "message": {
                                "content": '{"status":"needs_retake","confidence":100,"reason":"The image is a member card, not a student ID card."}'
                            }
                        }
                    ]
                }

        return FakeResponse()

    monkeypatch.setattr(main.httpx, "post", fake_post)

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20008",
                "image_base64": "Y2FyZA==",
                "image_mime_type": "image/jpeg",
            },
        )
    )

    assert response["user"]["is_student_verified"] is False
    assert response["user"]["student_verification_status"] == "pending"
    assert response["verification"]["status"] == "needs_retake"
    assert response["verification"]["confidence"] == 100
    assert response["manual_review"]["status"] == "pending"


def test_student_verification_sends_unclear_card_to_manual_review(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    user = _register(client, "student.unclear@stu.vtc.edu.hk", "Unclear Card", "S20009")
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "test-key")

    def fake_post(url: str, headers: dict[str, str], json: dict[str, object], timeout: float):
        class FakeResponse:
            def raise_for_status(self) -> None:
                return None

            def json(self) -> dict[str, object]:
                return {
                    "choices": [
                        {
                            "message": {
                                "content": '{"status":"needs_retake","confidence":58,"reason":"The image looks like a real student card, but one evidence category is unclear."}'
                            }
                        }
                    ]
                }

        return FakeResponse()

    monkeypatch.setattr(main.httpx, "post", fake_post)

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20009",
                "image_base64": "Y2FyZA==",
                "image_mime_type": "image/jpeg",
            },
        )
    )

    assert response["user"]["is_student_verified"] is False
    assert response["user"]["student_verification_status"] == "pending"
    assert response["verification"]["status"] == "pending"
    assert response["verification"]["confidence"] == 58
    assert response["manual_review"]["status"] == "pending"


def test_student_verification_extracts_name_and_matches_hk_school(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    user = _register(client, "student.hkiit@stu.vtc.edu.hk", "Card Holder", "S20010")
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "test-key")

    def fake_post(url: str, headers: dict[str, str], json: dict[str, object], timeout: float):
        class FakeResponse:
            def raise_for_status(self) -> None:
                return None

            def json(self) -> dict[str, object]:
                return {
                    "choices": [
                        {
                            "message": {
                                "content": json_module.dumps(
                                    {
                                        "status": "verified",
                                        "confidence": 94,
                                        "reason": "Clear student card with readable student and school names.",
                                        "student_name": "Chan Tai Man",
                                        "school_name": "HKIIT",
                                    }
                                )
                            }
                        }
                    ]
                }

        import json as json_module

        return FakeResponse()

    monkeypatch.setattr(main.httpx, "post", fake_post)

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20010",
                "image_base64": "Y2FyZA==",
                "image_mime_type": "image/jpeg",
            },
        )
    )

    assert response["user"]["is_student_verified"] is True
    assert response["user"]["student_verification_status"] == "verified"
    assert response["user"]["verified_student_name"] == "Chan Tai Man"
    assert response["user"]["verified_school_name"] == "Hong Kong Institute of Information Technology"
    assert response["verification"]["details"]["school_verified"] is True
    assert response["verification"]["details"]["school_match"] == "Hong Kong Institute of Information Technology"


def test_student_verification_sends_unmatched_school_to_manual_review(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    user = _register(client, "student.fakeschool@stu.vtc.edu.hk", "Fake School", "S20011")
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "test-key")

    def fake_post(url: str, headers: dict[str, str], json: dict[str, object], timeout: float):
        class FakeResponse:
            def raise_for_status(self) -> None:
                return None

            def json(self) -> dict[str, object]:
                return {
                    "choices": [
                        {
                            "message": {
                                "content": json_module.dumps(
                                    {
                                        "status": "verified",
                                        "confidence": 92,
                                        "reason": "Clear student card with readable details.",
                                        "student_name": "Test Student",
                                        "school_name": "Made Up Future Academy",
                                    }
                                )
                            }
                        }
                    ]
                }

        import json as json_module

        return FakeResponse()

    monkeypatch.setattr(main.httpx, "post", fake_post)

    response = _json(
        client.post(
            f"/api/users/{user['user_id']}/student-verification",
            json={
                "user_id": user["user_id"],
                "student_id": "S20011",
                "image_base64": "Y2FyZA==",
                "image_mime_type": "image/jpeg",
            },
        )
    )

    assert response["user"]["is_student_verified"] is False
    assert response["user"]["student_verification_status"] == "pending"
    assert response["verification"]["status"] == "pending"
    assert response["verification"]["details"]["school_verified"] is False
    assert "official Hong Kong school records" in response["verification"]["message"]
    assert response["manual_review"]["status"] == "pending"


def test_hk_school_match_does_not_treat_short_alias_as_substring(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(main, "official_hk_school_records", lambda: [])

    matched, canonical, _source = main.match_hk_school("The University of Hong Kong")

    assert matched is True
    assert canonical == "The University of Hong Kong"


def test_dashscope_payload_uses_guarded_json_prompt(monkeypatch: pytest.MonkeyPatch) -> None:
    captured: dict[str, object] = {}
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "test-key")
    monkeypatch.setattr(main, "DASHSCOPE_BASE_URL", "https://dashscope.example.test/v1")

    class FakeResponse:
        def raise_for_status(self) -> None:
            return None

        def json(self) -> dict[str, object]:
            return {
                "choices": [
                    {
                        "message": {
                            "content": '{"status":"verified","confidence":88,"reason":"A study seat is clearly visible."}'
                        }
                    }
                ]
            }

    def fake_post(url: str, headers: dict[str, str], json: dict[str, object], timeout: float) -> FakeResponse:
        captured["url"] = url
        captured["headers"] = headers
        captured["payload"] = json
        captured["timeout"] = timeout
        return FakeResponse()

    monkeypatch.setattr(main.httpx, "post", fake_post)

    verification = main.verify_image_with_dashscope("aW1hZ2U=", "image/jpeg")

    assert verification.status == "verified"
    assert captured["url"] == "https://dashscope.example.test/v1/chat/completions"
    payload = captured["payload"]
    assert isinstance(payload, dict)
    messages = payload["messages"]
    assert isinstance(messages, list)
    assert messages[0]["role"] == "system"
    assert "Never extract student numbers" in messages[0]["content"]
    assert "Return only valid JSON" in messages[0]["content"]
    assert messages[1]["role"] == "user"
    content = messages[1]["content"]
    assert content[0]["type"] == "text"
    assert "study-room seat upload" in content[0]["text"]
    assert "If uncertain, choose needs_retake" in content[0]["text"]
    assert content[1]["image_url"]["url"].startswith("data:image/jpeg;base64,")


def test_coding_plan_key_is_not_used_by_production_backend(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "sk-sp-test-key")
    monkeypatch.setattr(main, "DASHSCOPE_ALLOW_CODING_PLAN", False)

    with pytest.raises(RuntimeError, match="Coding Plan"):
        main.validate_dashscope_runtime_config()


def test_coding_plan_requires_dedicated_url_and_exact_vision_model(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "sk-sp-test-key")
    monkeypatch.setattr(main, "DASHSCOPE_ALLOW_CODING_PLAN", True)
    monkeypatch.setattr(main, "DASHSCOPE_BASE_URL", "https://dashscope-intl.aliyuncs.com/compatible-mode/v1")
    monkeypatch.setattr(main, "DASHSCOPE_VISION_MODEL", "qwen3.7-plus")

    with pytest.raises(RuntimeError, match="coding.dashscope.aliyuncs.com"):
        main.validate_dashscope_runtime_config()

    monkeypatch.setattr(main, "DASHSCOPE_BASE_URL", main.CODING_PLAN_COMPAT_BASE_URL)
    monkeypatch.setattr(main, "DASHSCOPE_VISION_MODEL", "qwen3-vl-plus")
    with pytest.raises(RuntimeError, match="exact supported vision model"):
        main.validate_dashscope_runtime_config()

    monkeypatch.setattr(main, "DASHSCOPE_VISION_MODEL", "qwen3.7-plus")
    main.validate_dashscope_runtime_config()


def test_dashscope_http_status_errors_include_redacted_body(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "sk-test-key")
    monkeypatch.setattr(main, "DASHSCOPE_BASE_URL", "https://dashscope.example.test/v1")
    monkeypatch.setattr(main, "DASHSCOPE_VISION_MODEL", "qwen3-vl-plus")

    request = httpx.Request("POST", "https://dashscope.example.test/v1/chat/completions")
    response = httpx.Response(
        401,
        request=request,
        text='{"code":"invalid_api_key","message":"bad sk-test-key"}',
    )

    def fake_post(url: str, headers: dict[str, str], json: dict[str, object], timeout: float):
        raise httpx.HTTPStatusError("unauthorized", request=request, response=response)

    monkeypatch.setattr(main.httpx, "post", fake_post)

    with pytest.raises(RuntimeError) as exc:
        main.verify_image_with_dashscope("aW1hZ2U=", "image/jpeg")

    message = str(exc.value)
    assert "HTTP 401" in message
    assert "invalid_api_key" in message
    assert "sk-test-key" not in message
    assert "[redacted]" in message


def test_student_card_prompt_extracts_only_required_identity_fields() -> None:
    system_prompt = main.AI_VERIFIER_SYSTEM_PROMPT
    task_prompt = main.ai_verification_prompt(student_card=True)

    assert "student_name" in system_prompt
    assert "school_name" in system_prompt
    assert "Never extract student numbers" in system_prompt
    assert "Read and return only the visible student_name and school_name" in task_prompt
    assert "student ID" in task_prompt
    assert "institution name/logo" in task_prompt
    assert "portrait/photo" in task_prompt
    assert "student number" in task_prompt
    assert "Never return student ID numbers" in task_prompt
    assert "generic business cards" in task_prompt
    assert "human admin can review" in task_prompt
    assert "do not reject solely because the image looks like a clean scan, template, or mock card" in task_prompt
    assert "likelihood that this is an acceptable student card image" in task_prompt
    assert "status, confidence, reason, student_name, school_name" in task_prompt


def test_manual_full_seat_handover_flow(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    base_time = datetime(2026, 7, 4, 2, 0, tzinfo=timezone.utc)
    current_time = base_time
    monkeypatch.setattr(main, "now", lambda: current_time)
    occupant = _verify_student(
        client,
        _register(client, "occupant@example.com", "Seat Owner", "S10001")["user_id"],
        "S10001",
    )
    seeker = _verify_student(
        client,
        _register(client, "seeker@example.com", "Seat Seeker", "S20002")["user_id"],
        "S20002",
    )

    room_id = "kowloon-public-library-study-room"
    seat_number = 42

    session_payload = _json(
        client.post(
            "/api/seat-sessions",
            json={
                "user_id": occupant["user_id"],
                "room_id": room_id,
                "seat_number": seat_number,
            },
        )
    )
    session = session_payload["session"]
    assert session["status"] == "active"
    assert session["verification_status"] == "waived"
    assert session["user_id"] == occupant["user_id"]

    release_payload = _json(
        client.post(
            f"/api/seat-sessions/{session['session_id']}/release",
            json={"user_id": occupant["user_id"], "minutes_from_now": 10},
        )
    )
    release = release_payload["release"]
    assert release["status"] == "open"
    assert release["session_id"] == session["session_id"]
    assert release["room_id"] == room_id
    assert release["seat_number"] == seat_number
    assert release_payload["session"]["status"] == "releasing"

    queued = _json(client.post(f"/api/releases/{release['release_id']}/queue", json={"user_id": seeker["user_id"]}))
    assert queued["release_id"] == release["release_id"]
    assert queued["status"] == "claimed"
    assert queued["accepted_user_id"] == seeker["user_id"]
    assert queued["my_queue_status"] == "accepted"
    assert queued["my_queue_position"] == 1
    assert queued["queue_count"] == 1
    assert queued["can_confirm_handover"] is False
    handover_id = queued["handover_id"]
    assert handover_id

    chat = _json(
        client.post(
            f"/api/releases/{release['release_id']}/chat",
            json={"user_id": occupant["user_id"], "body": "我會準時離開，請到 42 號附近。"},
        )
    )
    assert chat["handover_id"] == handover_id
    assert chat["messages"][-1]["body"] == "我會準時離開，請到 42 號附近。"
    seeker_notifications = _json(client.get(f"/api/users/{seeker['user_id']}/notifications"))
    chat_notifications = [
        item for item in seeker_notifications["items"]
        if item["type"] == "handover_chat_message" and item["handover_id"] == handover_id
    ]
    assert len(chat_notifications) == 1
    assert chat_notifications[0]["release_id"] == release["release_id"]
    assert "Seat Owner" in chat_notifications[0]["body"]
    occupant_notifications = _json(client.get(f"/api/users/{occupant['user_id']}/notifications"))
    assert not [
        item for item in occupant_notifications["items"]
        if item["type"] == "handover_chat_message" and item["handover_id"] == handover_id
    ]

    current_time = base_time + timedelta(minutes=10, seconds=1)
    owner_confirmed = _json(
        client.post(f"/api/handovers/{release['release_id']}/confirm", json={"user_id": occupant["user_id"]})
    )
    assert owner_confirmed["release"]["status"] == "claimed"
    assert owner_confirmed["handover"]["status"] == "pending"
    assert owner_confirmed["handover"]["occupant_confirmed_at"]
    assert owner_confirmed["handover"]["seeker_confirmed_at"] is None

    completed = _json(client.post(f"/api/handovers/{release['release_id']}/confirm", json={"user_id": seeker["user_id"]}))
    assert completed["release"]["status"] == "completed"
    assert completed["release"]["handover_id"] == handover_id
    assert completed["handover"]["status"] == "completed"
    assert completed["handover"]["completed_at"]
    assert completed["handover"]["from_user_id"] == occupant["user_id"]
    assert completed["handover"]["to_user_id"] == seeker["user_id"]

    occupant_profile = _json(client.get(f"/api/users/{occupant['user_id']}/profile"))
    assert occupant_profile["active_session"] is None
    assert occupant_profile["active_release"] is None
    assert occupant_profile["user"]["seats_shared"] == 1
    assert occupant_profile["handover_records"][0]["handover_id"] == handover_id
    assert occupant_profile["handover_records"][0]["status"] == "completed"

    seeker_profile = _json(client.get(f"/api/users/{seeker['user_id']}/profile"))
    assert seeker_profile["user"]["successful_claims"] == 1
    assert seeker_profile["active_release"] is None
    assert seeker_profile["active_session"]["status"] == "active"
    assert seeker_profile["active_session"]["room_id"] == room_id
    assert seeker_profile["active_session"]["seat_number"] == seat_number
    assert seeker_profile["active_session"]["user_id"] == seeker["user_id"]
    assert seeker_profile["active_session"]["verification_status"] == "not_required"
    assert seeker_profile["handover_records"][0]["handover_id"] == handover_id

    releases_for_seeker = _json(client.get("/api/releases", params={"room_id": room_id, "user_id": seeker["user_id"]}))
    assert all(item["release_id"] != release["release_id"] for item in releases_for_seeker)

    saved_state = main.DATA_FILE.read_text()
    assert "release_offers" in saved_state
    assert main.DATA_FILE.parent.exists()


def test_open_release_expires_at_expected_time_without_claim_and_cancels_session(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    base_time = datetime(2026, 7, 4, 2, 0, tzinfo=timezone.utc)
    current_time = base_time
    monkeypatch.setattr(main, "now", lambda: current_time)

    occupant = _verify_student(
        client,
        _register(client, "grace.owner@example.com", "Grace Owner", "S11001")["user_id"],
        "S11001",
    )
    seeker = _register(client, "grace.seeker@example.com", "Grace Seeker", "S22002")
    room_id = "yuen-long-public-library-study-room"

    session_payload = _json(
        client.post(
            "/api/seat-sessions",
            json={
                "user_id": occupant["user_id"],
                "room_id": room_id,
                "seat_number": 60,
            },
        )
    )
    release_payload = _json(
        client.post(
            f"/api/seat-sessions/{session_payload['session']['session_id']}/release",
            json={"user_id": occupant["user_id"], "minutes_from_now": 10},
        )
    )

    current_time = base_time.replace(minute=10, second=1)
    visible = _json(client.get("/api/releases", params={"room_id": room_id, "user_id": seeker["user_id"]}))
    profile = _json(client.get(f"/api/users/{occupant['user_id']}/profile"))

    assert all(item["release_id"] != release_payload["release"]["release_id"] for item in visible)
    assert main.release_offers[release_payload["release"]["release_id"]].status == "expired"
    assert profile["active_release"] is None
    assert profile["active_session"] is None


def test_expired_release_reconciles_stale_active_session(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    base_time = datetime(2026, 7, 4, 2, 30, tzinfo=timezone.utc)
    monkeypatch.setattr(main, "now", lambda: base_time)
    occupant = _verify_student(
        client,
        _register(client, "stale.owner@example.com", "Stale Owner", "S44001")["user_id"],
        "S44001",
    )
    room_id = "yuen-long-public-library-study-room"
    session = main.SeatSession(
        session_id="session_stale_expired_release",
        room_id=room_id,
        seat_number=60,
        user_id=occupant["user_id"],
        status="active",
        registered_at=main.iso(base_time - timedelta(hours=2)),
        verification_status="waived",
        release_id=None,
    )
    main.seat_sessions[session.session_id] = session
    main.release_offers["release_stale_expired"] = main.ReleaseOffer(
        release_id="release_stale_expired",
        session_id=session.session_id,
        room_id=room_id,
        seat_number=60,
        occupant_user_id=occupant["user_id"],
        expected_release_at=main.iso(base_time - timedelta(minutes=5)),
        priority_until=main.iso(base_time - timedelta(minutes=14)),
        status="expired",
        created_at=main.iso(base_time - timedelta(minutes=20)),
    )

    profile = _json(client.get(f"/api/users/{occupant['user_id']}/profile"))
    assert profile["active_session"] is None
    assert main.seat_sessions[session.session_id].status == "cancelled"


def test_claimed_release_is_hidden_from_others_and_auto_cancels_after_ten_minutes(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    base_time = datetime(2026, 7, 4, 2, 0, tzinfo=timezone.utc)
    current_time = base_time
    monkeypatch.setattr(main, "now", lambda: current_time)

    occupant = _verify_student(
        client,
        _register(client, "claim.owner@example.com", "Claim Owner", "S33001")["user_id"],
        "S33001",
    )
    seeker = _verify_student(
        client,
        _register(client, "claim.seeker@example.com", "Claim Seeker", "S33002")["user_id"],
        "S33002",
    )
    other = _register(client, "claim.other@example.com", "Claim Other", "S33003")
    room_id = "yuen-long-public-library-study-room"

    session_payload = _json(
        client.post(
            "/api/seat-sessions",
            json={
                "user_id": occupant["user_id"],
                "room_id": room_id,
                "seat_number": 61,
            },
        )
    )
    release_payload = _json(
        client.post(
            f"/api/seat-sessions/{session_payload['session']['session_id']}/release",
            json={"user_id": occupant["user_id"], "minutes_from_now": 10},
        )
    )
    release_id = release_payload["release"]["release_id"]

    claimed = _json(client.post(f"/api/releases/{release_id}/queue", json={"user_id": seeker["user_id"]}))
    assert claimed["status"] == "claimed"
    assert claimed["my_queue_status"] == "accepted"
    handover_id = claimed["handover_id"]

    hidden = _json(client.get("/api/releases", params={"room_id": room_id, "user_id": other["user_id"]}))
    assert all(item["release_id"] != release_id for item in hidden)

    current_time = base_time.replace(minute=20, second=1)
    _json(client.get("/api/releases", params={"room_id": room_id, "user_id": seeker["user_id"]}))

    assert main.release_offers[release_id].status == "cancelled"
    assert main.handover_records[handover_id].status == "cancelled"
    assert _json(client.get(f"/api/users/{occupant['user_id']}/profile"))["active_session"] is None
    assert _json(client.get(f"/api/users/{seeker['user_id']}/profile"))["active_session"] is None


def test_handover_report_ai_review_deducts_once(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    reporter = _register(client, "reporter@example.com", "Reporter", "S30001")
    reported = _register(client, "reported@example.com", "Reported", "S30002")
    handover = main.HandoverRecord(
        handover_id="handover_report_ai_once",
        release_id="release_report_ai_once",
        room_id="kowloon-public-library-study-room",
        seat_number=42,
        from_user_id=reported["user_id"],
        to_user_id=reporter["user_id"],
        status="completed",
        completed_at=main.iso(main.now()),
    )
    main.handover_records[handover.handover_id] = handover

    calls = 0

    def fake_report_review(*args: Any, **kwargs: Any) -> tuple[main.ReportAiVerdict, int, str]:
        nonlocal calls
        calls += 1
        return "reasonable", 92, "Evidence plausibly shows the reported seat handover issue."

    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "sk-test")
    monkeypatch.setattr(main, "verify_report_with_dashscope", fake_report_review)

    payload = {
        "reporter_user_id": reporter["user_id"],
        "reported_user_id": reported["user_id"],
        "reason": "對方沒有準時到場交接座位。",
        "image_base64": "aGk=",
        "image_mime_type": "image/jpeg",
    }
    first = _json(client.post(f"/api/handovers/{handover.handover_id}/reports", json=payload))
    assert first["report"]["score_delta"] == -20
    assert first["report"]["score_applied"] is True
    assert first["report"]["ai_verdict"] == "reasonable"
    assert first["report"]["ai_confidence"] == 92
    assert first["reported_user"]["trust_score"] == 80
    assert calls == 1

    duplicate = client.post(f"/api/handovers/{handover.handover_id}/reports", json=payload)
    assert duplicate.status_code == 409
    assert calls == 1
    profile = _json(client.get(f"/api/users/{reporter['user_id']}/profile"))
    assert profile["reports_made_by_me"][0]["handover_id"] == handover.handover_id
    assert "evidence_image_base64" not in profile["reports_made_by_me"][0]
    assert _json(client.get(f"/api/users/{reported['user_id']}/profile"))["user"]["trust_score"] == 80


def test_handover_report_unreasonable_goes_to_manual_review_without_penalty(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    reporter = _register(client, "reporter2@example.com", "Reporter Two", "S30003")
    reported = _register(client, "reported2@example.com", "Reported Two", "S30004")
    handover = main.HandoverRecord(
        handover_id="handover_report_manual_review",
        release_id="release_report_manual_review",
        room_id="kowloon-public-library-study-room",
        seat_number=12,
        from_user_id=reported["user_id"],
        to_user_id=reporter["user_id"],
        status="completed",
        completed_at=main.iso(main.now()),
    )
    main.handover_records[handover.handover_id] = handover

    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "sk-test")
    monkeypatch.setattr(
        main,
        "verify_report_with_dashscope",
        lambda *args, **kwargs: ("unreasonable", 88, "The image does not support the complaint."),
    )
    response = _json(
        client.post(
            f"/api/handovers/{handover.handover_id}/reports",
            json={
                "reporter_user_id": reporter["user_id"],
                "reported_user_id": reported["user_id"],
                "reason": "對方沒有準時到場交接座位。",
                "image_base64": "aGk=",
                "image_mime_type": "image/jpeg",
            },
        )
    )
    assert response["report"]["score_delta"] == 0
    assert response["report"]["score_applied"] is False
    assert response["report"]["status"] == "rejected"
    assert response["report"]["evidence_status"] == "rejected"
    assert response["reported_user"]["trust_score"] == 100


def test_handover_report_medium_confidence_goes_to_manual_review_without_penalty(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    reporter = _register(client, "reporter3@example.com", "Reporter Three", "S30005")
    reported = _register(client, "reported3@example.com", "Reported Three", "S30006")
    handover = main.HandoverRecord(
        handover_id="handover_report_medium_review",
        release_id="release_report_medium_review",
        room_id="kowloon-public-library-study-room",
        seat_number=18,
        from_user_id=reported["user_id"],
        to_user_id=reporter["user_id"],
        status="pending",
    )
    main.handover_records[handover.handover_id] = handover

    monkeypatch.setattr(main, "DASHSCOPE_API_KEY", "sk-test")
    monkeypatch.setattr(
        main,
        "verify_report_with_dashscope",
        lambda *args, **kwargs: ("reasonable", 65, "The evidence may support the complaint but is unclear."),
    )
    response = _json(
        client.post(
            f"/api/handovers/{handover.handover_id}/reports",
            json={
                "reporter_user_id": reporter["user_id"],
                "reported_user_id": reported["user_id"],
                "reason": "對方沒有準時到場交接座位。",
                "image_base64": "aGk=",
                "image_mime_type": "image/jpeg",
            },
        )
    )
    assert response["report"]["score_delta"] == 0
    assert response["report"]["score_applied"] is False
    assert response["report"]["status"] == "reviewing"
    assert response["report"]["evidence_status"] == "manual_review"
    assert response["reported_user"]["trust_score"] == 100


def test_seeded_test_data_contract(client: TestClient) -> None:
    seeded = _json(client.post("/api/admin/demo-seed"))

    assert seeded["status"] == "seeded"
    assert seeded["storage"] == "local_json"
    assert seeded["firestore_reset_allowed"] is False
    assert seeded["room"]["room_id"] == "kowloon-public-library-study-room"
    assert seeded["seat_session"]["status"] == "releasing"
    assert seeded["seat_session"]["release_id"] == seeded["release"]["release_id"]
    assert seeded["release"]["status"] == "open"
    assert seeded["release"]["visible_to_queue_student"] is True
    assert seeded["release"]["queue_count"] == 0
    assert seeded["release"]["queue_student_status"] is None
    assert seeded["release"]["queue_student_can_accept"] is False
    assert seeded["credentials"]["seat_owner"]["email"] == "demo.owner@stu.vtc.edu.hk"
    assert seeded["credentials"]["queue_student"]["email"] == "demo.queue@stu.vtc.edu.hk"

    owner_id = seeded["seeded_users"]["seat_owner"]["user_id"]
    queue_student_id = seeded["seeded_users"]["queue_student"]["user_id"]
    release_id = seeded["release"]["release_id"]

    assert seeded["owner_student"]["user_id"] == owner_id
    assert seeded["queue_student"]["user_id"] == queue_student_id
    assert seeded["users"]["occupant_user_id"] == owner_id
    assert seeded["users"]["seeker_user_id"] == queue_student_id

    occupant_profile = _json(client.get(f"/api/users/{owner_id}/profile"))
    seeker_profile = _json(client.get(f"/api/users/{queue_student_id}/profile"))

    assert occupant_profile["user"]["is_student_verified"] is True
    assert seeker_profile["user"]["is_student_verified"] is True
    assert occupant_profile["active_session"]["release_id"] == release_id
    assert occupant_profile["active_release"]["release_id"] == release_id
    assert seeker_profile["active_session"] is None

    accepted = _json(client.post(f"/api/releases/{release_id}/queue", json={"user_id": queue_student_id}))
    assert accepted["status"] == "claimed"
    assert accepted["my_queue_status"] == "accepted"
    assert accepted["can_confirm_handover"] is False
    handover_id = accepted["handover_id"]
    main.release_offers[release_id].expected_release_at = main.iso(main.now() - timedelta(seconds=1))

    owner_confirmed = _json(client.post(f"/api/handovers/{release_id}/confirm", json={"user_id": owner_id}))
    assert owner_confirmed["handover"]["status"] == "pending"
    assert owner_confirmed["handover"]["occupant_confirmed_at"]

    completed = _json(client.post(f"/api/handovers/{release_id}/confirm", json={"user_id": queue_student_id}))
    assert completed["release"]["status"] == "completed"
    assert completed["handover"]["handover_id"] == handover_id
    assert completed["handover"]["status"] == "completed"

    completed_seeker_profile = _json(client.get(f"/api/users/{queue_student_id}/profile"))
    assert completed_seeker_profile["active_session"]["status"] == "active"
    assert completed_seeker_profile["active_session"]["seat_number"] == seeded["seat_session"]["seat_number"]
    assert completed_seeker_profile["user"]["successful_claims"] == 1


def test_seeded_test_accounts_can_login(client: TestClient) -> None:
    seeded = _json(client.post("/api/admin/demo-seed"))

    for key in ("seat_owner", "queue_student"):
        login_response = client.post("/api/auth/login", json=seeded["credentials"][key])
        logged_in = _json(login_response)
        assert logged_in["user"]["user_id"] == seeded["seeded_users"][key]["user_id"]
        assert logged_in["storage_backend"] == "local_json"


def test_release_notification_settings_are_user_configurable(client: TestClient) -> None:
    user = _register(client, "notify@example.com", "Notify User", "N12345")

    default_settings = _json(client.get(f"/api/users/{user['user_id']}/notification-settings"))
    assert default_settings["release_notifications"] == {
        "enabled": True,
        "days": ["mon", "tue", "wed", "thu", "fri"],
        "start_time": "15:00",
        "end_time": "22:00",
    }

    updated = _json(
        client.put(
            f"/api/users/{user['user_id']}/notification-settings",
            json={
                "enabled": False,
                "days": ["sat", "sun"],
                "start_time": "10:30",
                "end_time": "18:45",
            },
        )
    )
    assert updated["release_notifications"] == {
        "enabled": False,
        "days": ["sat", "sun"],
        "start_time": "10:30",
        "end_time": "18:45",
    }
    assert updated["user"]["release_notifications"] == updated["release_notifications"]

    empty_days = client.put(
        f"/api/users/{user['user_id']}/notification-settings",
        json={"enabled": True, "days": [], "start_time": "10:00", "end_time": "18:00"},
    )
    assert empty_days.status_code == 422

    bad_time = client.put(
        f"/api/users/{user['user_id']}/notification-settings",
        json={"enabled": True, "days": ["mon"], "start_time": "9:00", "end_time": "18:00"},
    )
    assert bad_time.status_code == 422


def test_seeded_handover_completion_creates_profile(client: TestClient) -> None:
    seeded = _json(client.post("/api/admin/demo-seed"))
    queue_student_id = seeded["seeded_users"]["queue_student"]["user_id"]

    completed = _json(client.post("/api/admin/demo-complete"))
    assert completed["status"] == "completed"
    assert completed["release"]["status"] == "completed"
    assert completed["handover"]["status"] == "completed"
    assert completed["handover"]["from_user_id"] == seeded["seeded_users"]["seat_owner"]["user_id"]
    assert completed["handover"]["to_user_id"] == queue_student_id
    assert completed["profile"]["active_session"]["status"] == "active"
    assert completed["profile"]["active_session"]["seat_number"] == seeded["seat_session"]["seat_number"]
    assert completed["profile"]["handover_records"][0]["status"] == "completed"
    assert completed["profile"]["user"]["successful_claims"] == 1

    repeated = _json(client.post("/api/admin/demo-complete"))
    assert repeated["profile"]["user"]["successful_claims"] == 1
    assert repeated["profile"]["active_session"]["status"] == "active"
