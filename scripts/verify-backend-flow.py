#!/usr/bin/env python3
from __future__ import annotations

import tempfile
import inspect
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable

import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend import main
from backend.tests import test_demo_flow


BackendFlowTest = Callable[..., None]


TESTS: list[tuple[str, BackendFlowTest]] = [
    ("manual_full_seat_handover_flow", test_demo_flow.test_manual_full_seat_handover_flow),
    ("seeded_test_data_contract", test_demo_flow.test_seeded_test_data_contract),
    ("seeded_test_accounts_can_login", test_demo_flow.test_seeded_test_accounts_can_login),
    ("seeded_handover_completion_creates_profile", test_demo_flow.test_seeded_handover_completion_creates_profile),
]


def reset_store(data_file: Path) -> None:
    main.DATA_FILE = data_file
    main.store.backend = "local_json"
    main.store._doc = None
    main.now = lambda: datetime(2026, 7, 4, 2, 0, tzinfo=timezone.utc)
    main.ALLOW_LOCAL_STUDENT_CARD_VERIFICATION = True
    main.official_hk_school_records = lambda: [
        ("Hong Kong Institute of Information Technology", "verify script official school list"),
        ("HKIIT", "verify script official school list"),
    ]
    main.tokens.clear()
    main.human_challenges.clear()
    main.human_verification_tokens.clear()
    main.email_codes.clear()
    main.email_verification_tokens.clear()
    main.users.clear()
    main.password_hashes.clear()
    main.seat_sessions.clear()
    main.release_offers.clear()
    main.availability_reports.clear()
    main.notifications.clear()
    main.handover_records.clear()
    main.user_reports.clear()
    main.appeals.clear()


def run_test(name: str, test: BackendFlowTest) -> None:
    print(f"RUN {name}", flush=True)
    with tempfile.TemporaryDirectory(prefix="easystudy-backend-flow-") as temp_dir:
        reset_store(Path(temp_dir) / "easystudy_state.json")
        with TestClient(main.app) as client:
            response = client.post("/api/admin/reset")
            assert response.status_code == 200, response.text
            assert response.json()["storage"] == "local_json"
            kwargs: dict[str, Any] = {"client": client}
            if "monkeypatch" in inspect.signature(test).parameters:
                monkeypatch = pytest.MonkeyPatch()
                try:
                    kwargs["monkeypatch"] = monkeypatch
                    test(**kwargs)
                finally:
                    monkeypatch.undo()
            else:
                test(**kwargs)
    print(f"PASS {name}", flush=True)


def main_entry() -> int:
    for name, test in TESTS:
        run_test(name, test)
    print(f"{len(TESTS)} backend flow tests passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main_entry())
