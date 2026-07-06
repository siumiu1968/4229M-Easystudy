from __future__ import annotations

import base64
import binascii
import csv
import hashlib
import hmac
import io
import json
import os
import random
import re
import secrets
import smtplib
import subprocess
import sys
import threading
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, time, timedelta, timezone
from email.message import EmailMessage
from pathlib import Path
from typing import Any, Literal
from uuid import uuid4

import httpx
from fastapi import FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field


def load_local_env() -> None:
    env_path = Path(__file__).with_name(".env")
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key:
            # Local .env is intentionally allowed to override systemd env so the
            # coursework VPS demo can switch AI providers without root access.
            os.environ[key] = value


load_local_env()


def read_secret_env(env_name: str, file_env_name: str) -> str:
    value = os.getenv(env_name, "").strip()
    if value:
        return value
    secret_path = os.getenv(file_env_name, "").strip()
    if not secret_path:
        return ""
    try:
        return Path(secret_path).expanduser().read_text(encoding="utf-8").strip()
    except OSError as err:
        raise RuntimeError(f"Unable to read configured secret file: {file_env_name}") from err


SCHEMA_VERSION = 3
DATA_FILE = Path(__file__).with_name("data").joinpath("easystudy_state.json")
STORAGE_BACKEND = os.getenv("EASYSTUDY_STORAGE_BACKEND", "").strip().lower()
MYSQL_DATABASE_URL = os.getenv("MYSQL_DATABASE_URL") or os.getenv("DATABASE_URL", "")
MYSQL_HOST = os.getenv("MYSQL_HOST", "127.0.0.1")
MYSQL_PORT = int(os.getenv("MYSQL_PORT", "3306"))
MYSQL_USER = os.getenv("MYSQL_USER", "easystudy")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "easystudy")
MYSQL_STATE_TABLE = os.getenv("MYSQL_STATE_TABLE", "easystudy_state_documents")
MYSQL_STATE_DOCUMENT = os.getenv("MYSQL_STATE_DOCUMENT", "state")
MYSQL_CONNECT_TIMEOUT_SECONDS = int(os.getenv("MYSQL_CONNECT_TIMEOUT_SECONDS", "10"))
HK_TZ = timezone(timedelta(hours=8))
DEMO_BOT_PREFIX = "demo_bot_"
SCRIPTED_DEMO_OWNER_ID = "demo_seat_owner"
SCRIPTED_DEMO_STUDENT_ID = "demo_queue_student"
SCRIPTED_DEMO_OWNER_EMAIL = "1@demo.com"
SCRIPTED_DEMO_STUDENT_EMAIL = "2@demo.com"
SCRIPTED_DEMO_PASSWORD = "123456"
SCRIPTED_DEMO_ROOM_ID = "sha-tin-public-library-study-room"
SCRIPTED_DEMO_SEAT = 60
SCRIPTED_DEMO_RELEASE_ID = "scripted_demo_sha_tin_060"
SCRIPTED_DEMO_SESSION_ID = "scripted_demo_session_owner_060"
SCRIPTED_DEMO_QUEUE_ID = "scripted_demo_queue_student_060"
SCRIPTED_DEMO_HANDOVER_ID = "scripted_demo_handover_060"
SCRIPTED_DEMO_USER_IDS = {SCRIPTED_DEMO_OWNER_ID, SCRIPTED_DEMO_STUDENT_ID}
MAX_RELEASE_MINUTES = 360
RELEASE_CLOSE_BUFFER_MINUTES = 30
release_claim_lock = threading.Lock()
FIREBASE_CLI_CLIENT_ID = os.getenv("FIREBASE_CLIENT_ID", "")
FIREBASE_CLI_CLIENT_SECRET = os.getenv("FIREBASE_CLIENT_SECRET", "")
FIRESTORE_SCOPES = [
    "https://www.googleapis.com/auth/cloud-platform",
]
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
FIREBASE_WEB_API_KEY = os.getenv("FIREBASE_WEB_API_KEY", "")
FIREBASE_AUTH_LOOKUP_URL = "https://identitytoolkit.googleapis.com/v1/accounts:lookup"
DASHSCOPE_API_KEY = read_secret_env("DASHSCOPE_API_KEY", "DASHSCOPE_API_KEY_FILE")
MODEL_STUDIO_COMPAT_BASE_URL = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1"
CODING_PLAN_COMPAT_BASE_URL = "https://coding.dashscope.aliyuncs.com/v1"
CODING_PLAN_VISION_MODELS = {"qwen3.7-plus", "qwen3.6-plus", "qwen3.5-plus", "kimi-k2.5"}
DASHSCOPE_IS_CODING_PLAN_KEY = DASHSCOPE_API_KEY.startswith("sk-sp-")
DASHSCOPE_ALLOW_CODING_PLAN = os.getenv("DASHSCOPE_ALLOW_CODING_PLAN", "").strip().lower() in {
    "1",
    "true",
    "yes",
    "on",
}
DASHSCOPE_BASE_URL = os.getenv(
    "DASHSCOPE_BASE_URL",
    CODING_PLAN_COMPAT_BASE_URL if DASHSCOPE_IS_CODING_PLAN_KEY else MODEL_STUDIO_COMPAT_BASE_URL,
).rstrip("/")
DASHSCOPE_VISION_MODEL = os.getenv(
    "DASHSCOPE_VISION_MODEL",
    "qwen3.7-plus" if DASHSCOPE_IS_CODING_PLAN_KEY else "qwen3-vl-plus",
)
DASHSCOPE_TIMEOUT_SECONDS = float(os.getenv("DASHSCOPE_TIMEOUT_SECONDS", "30"))
DASHSCOPE_REQUIRE_AI = os.getenv("DASHSCOPE_REQUIRE_AI", "").strip().lower() in {"1", "true", "yes", "on"}
AI_IMAGE_MAX_BYTES = int(os.getenv("EASYSTUDY_AI_IMAGE_MAX_BYTES", str(4 * 1024 * 1024)))
STUDENT_CARD_AI_MIN_CONFIDENCE = int(os.getenv("EASYSTUDY_STUDENT_CARD_AI_MIN_CONFIDENCE", "70"))
STUDENT_CARD_LOCAL_MIN_CONFIDENCE = int(os.getenv("EASYSTUDY_STUDENT_CARD_LOCAL_MIN_CONFIDENCE", "90"))
ALLOW_LOCAL_STUDENT_CARD_VERIFICATION = os.getenv("EASYSTUDY_ALLOW_LOCAL_STUDENT_CARD_VERIFICATION", "").strip().lower() in {
    "1",
    "true",
    "yes",
    "on",
}
ADMIN_EMAILS = {
    value.strip().lower()
    for value in os.getenv(
        "EASYSTUDY_ADMIN_EMAILS",
        "250345400@stu.vtc.edu.hk,250047027@stu.vtc.edu.hk,250103331@stu.vtc.edu.hk,250235930@stu.vtc.edu.hk",
    ).split(",")
    if value.strip()
}
ADMIN_USER_IDS = {
    value.strip()
    for value in os.getenv("EASYSTUDY_ADMIN_USER_IDS", "").split(",")
    if value.strip()
}
AULAMA_AUTH_ME_URL = os.getenv("AULAMA_AUTH_ME_URL", "https://127.0.0.1:4443/hermes-auth/me")
AULAMA_AUTH_VERIFY_TLS = os.getenv("AULAMA_AUTH_VERIFY_TLS", "").strip().lower() in {"1", "true", "yes", "on"}
AULAMA_USER_SYNC_URL = os.getenv(
    "AULAMA_USER_SYNC_URL",
    "https://127.0.0.1:4443/hermes-auth/integrations/easystudy/user-role",
).strip()
AULAMA_USER_SYNC_VERIFY_TLS = os.getenv("AULAMA_USER_SYNC_VERIFY_TLS", "").strip().lower() in {"1", "true", "yes", "on"}
AULAMA_INTEGRATION_TOKEN = read_secret_env("AULAMA_INTEGRATION_TOKEN", "AULAMA_INTEGRATION_TOKEN_FILE")
AULAMA_FREE_DAILY_LIMIT = int(os.getenv("AULAMA_FREE_DAILY_LIMIT", "20"))
AULAMA_STUDENT_DAILY_LIMIT = int(os.getenv("AULAMA_STUDENT_DAILY_LIMIT", "30"))
DEMO_SEED_FIRESTORE_OVERRIDE_ENV = "EASYSTUDY_DEMO_SEED_ALLOW_FIRESTORE_RESET"
TRUTHY_ENV_VALUES = {"1", "true", "yes", "on"}
DISABLE_OPENING_HOURS_FOR_TESTING = (
    os.getenv("EASYSTUDY_DISABLE_OPENING_HOURS_FOR_TESTING", "1").strip().lower() in TRUTHY_ENV_VALUES
)
AUTH_HUMAN_CHALLENGE_TTL_SECONDS = int(os.getenv("EASYSTUDY_AUTH_HUMAN_CHALLENGE_TTL_SECONDS", "300"))
AUTH_HUMAN_TOKEN_TTL_SECONDS = int(os.getenv("EASYSTUDY_AUTH_HUMAN_TOKEN_TTL_SECONDS", "900"))
AULAMA_REGISTER_INTENT_URL = os.getenv(
    "AULAMA_REGISTER_INTENT_URL",
    "http://127.0.0.1:8651/auth/register-intent",
).strip()
AULAMA_REGISTER_INTENT_VERIFY_TLS = os.getenv("AULAMA_REGISTER_INTENT_VERIFY_TLS", "").strip().lower() in TRUTHY_ENV_VALUES
AULAMA_REGISTER_INTENT_TIMEOUT_SECONDS = float(os.getenv("AULAMA_REGISTER_INTENT_TIMEOUT_SECONDS", "12"))
EMAIL_CODE_TTL_SECONDS = int(os.getenv("EASYSTUDY_EMAIL_CODE_TTL_SECONDS", "600"))
EMAIL_VERIFICATION_TOKEN_TTL_SECONDS = int(os.getenv("EASYSTUDY_EMAIL_VERIFICATION_TOKEN_TTL_SECONDS", "1800"))
EMAIL_CODE_DEMO_MODE = os.getenv("EASYSTUDY_EMAIL_CODE_DEMO_MODE", "1").strip().lower() in TRUTHY_ENV_VALUES
EMAIL_CODE_FROM = os.getenv("EASYSTUDY_EMAIL_CODE_FROM", "EasyStudy <no-reply@aulama.org>")
SMTP_HOST = os.getenv("EASYSTUDY_SMTP_HOST", "").strip()
SMTP_PORT = int(os.getenv("EASYSTUDY_SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("EASYSTUDY_SMTP_USERNAME", "").strip()
SMTP_PASSWORD = read_secret_env("EASYSTUDY_SMTP_PASSWORD", "EASYSTUDY_SMTP_PASSWORD_FILE")
SMTP_USE_TLS = os.getenv("EASYSTUDY_SMTP_USE_TLS", "1").strip().lower() in TRUTHY_ENV_VALUES
SENDMAIL_PATH = os.getenv("EASYSTUDY_SENDMAIL_PATH", "/usr/sbin/sendmail")
ALLOWED_IMAGE_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
AI_VERIFIER_SYSTEM_PROMPT = (
    "You are EasyStudy's safety-focused image verifier. Decide only whether the "
    "uploaded image is acceptable for the requested verification task. For "
    "student-card verification only, extract the visible student_name and "
    "school_name fields needed for verification. Never extract student numbers, "
    "card numbers, QR codes, barcodes, addresses, dates of birth, phone numbers, "
    "or any other personal data, and never include those private fields in the "
    "reason. If the image is ambiguous, cropped, too blurry, "
    "a screenshot, a photo of a screen, generated artwork, a drawing, unrelated, "
    "or unsafe, return needs_retake. Return only valid JSON with exactly these "
    "keys for seat verification: status, confidence, reason. For student-card "
    "verification return exactly: status, confidence, reason, student_name, "
    "school_name. status must be verified or needs_retake; confidence must be an "
    "integer from 0 to 100; reason must be one short safe sentence."
)

OccupancyLevel = Literal["low", "medium", "high", "no_data"]
SessionStatus = Literal["active", "releasing", "handover_pending", "completed", "cancelled"]
ReleaseStatus = Literal["open", "claimed", "completed", "cancelled", "expired"]
QueueStatus = Literal["waiting", "active_claim", "accepted", "cancelled", "completed", "expired", "reported"]
VerificationStatus = Literal["verified", "needs_retake", "pending", "not_required", "waived"]
LocalVerificationStatus = Literal["verified", "needs_retake", "unsupported"]
UserStatus = Literal["active", "blocked"]
StudentVerificationStatus = Literal["none", "pending", "verified", "rejected"]
AdminReviewStatus = Literal["pending", "approved", "rejected"]
AdminCaseStatus = Literal["open", "reviewing", "resolved", "rejected", "closed"]
ReportAiVerdict = Literal["reasonable", "unreasonable", "manual_review"]
ReportEvidenceStatus = Literal["missing", "accepted", "manual_review", "rejected"]
ChatMessageStatus = Literal["active", "sealed", "deleted"]
OpeningStatus = Literal["open", "closed", "between_sessions"]
OpeningPeriod = Literal["normal", "exam_priority", "exam_fcfs"]
WeekdayKey = Literal["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
WEEKDAY_KEYS: list[WeekdayKey] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
DEFAULT_NOTIFICATION_DAYS: list[WeekdayKey] = ["mon", "tue", "wed", "thu", "fri"]
TIME_VALUE_RE = re.compile(r"^([01]\d|2[0-3]):([0-5]\d)$")


def now() -> datetime:
    return datetime.now(timezone.utc)


def iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).replace(microsecond=0).isoformat()


def parse_dt(value: str) -> datetime:
    cleaned = value.replace("Z", "+00:00")
    parsed = datetime.fromisoformat(cleaned)
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def parse_hhmm(value: str) -> time | None:
    if not TIME_VALUE_RE.match(value):
        return None
    hour, minute = value.split(":", 1)
    return time(int(hour), int(minute))


def normalize_release_notification_settings(settings: ReleaseNotificationSettings) -> ReleaseNotificationSettings:
    days = [day for day in settings.days if day in WEEKDAY_KEYS]
    start_time = settings.start_time if parse_hhmm(settings.start_time) else "15:00"
    end_time = settings.end_time if parse_hhmm(settings.end_time) else "22:00"
    return ReleaseNotificationSettings(
        enabled=settings.enabled,
        days=days or DEFAULT_NOTIFICATION_DAYS.copy(),
        start_time=start_time,
        end_time=end_time,
    )


def time_in_range(current_time: time, start_time: time, end_time: time) -> bool:
    current_minutes = current_time.hour * 60 + current_time.minute
    start_minutes = start_time.hour * 60 + start_time.minute
    end_minutes = end_time.hour * 60 + end_time.minute
    if start_minutes <= end_minutes:
        return start_minutes <= current_minutes <= end_minutes
    return current_minutes >= start_minutes or current_minutes <= end_minutes


def release_notification_allowed(user: "User", reference: datetime | None = None) -> bool:
    settings = normalize_release_notification_settings(user.release_notifications)
    if not settings.enabled:
        return False
    local = (reference or now()).astimezone(HK_TZ)
    weekday = WEEKDAY_KEYS[local.weekday()]
    if weekday not in settings.days:
        return False
    start_time = parse_hhmm(settings.start_time)
    end_time = parse_hhmm(settings.end_time)
    if not start_time or not end_time:
        return False
    return time_in_range(local.time(), start_time, end_time)


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def first_text(*values: Any) -> str | None:
    for value in values:
        if isinstance(value, str) and value.strip():
            return value.strip()
    return None


class RoomCatalogItem(BaseModel):
    room_id: str
    name: str
    name_zh: str
    district: str
    district_zh: str
    region: str
    address: str
    phone: str
    opening_hours: str = "Refer to HKPL Students' Study Room opening hours"
    capacity: int = 170


def room(
    name: str,
    name_zh: str,
    district: str,
    district_zh: str,
    region: str,
    address: str,
    phone: str,
) -> RoomCatalogItem:
    return RoomCatalogItem(
        room_id=f"{slug(name)}-study-room",
        name=name,
        name_zh=name_zh,
        district=district,
        district_zh=district_zh,
        region=region,
        address=address,
        phone=phone,
    )


ROOM_CATALOG: list[RoomCatalogItem] = [
    room("Shek Tong Tsui Public Library", "石塘咀公共圖書館", "Central and Western", "中西區", "Hong Kong Island", "470 Queen's Road West, Hong Kong", "2922 6055"),
    room("Lockhart Road Public Library", "駱克道公共圖書館", "Wan Chai", "灣仔區", "Hong Kong Island", "225 Hennessy Road, Wan Chai", "2879 5560"),
    room("Chai Wan Public Library", "柴灣公共圖書館", "Eastern", "東區", "Hong Kong Island", "338 Chai Wan Road, Chai Wan", "2921 5055"),
    room("Quarry Bay Public Library", "鰂魚涌公共圖書館", "Eastern", "東區", "Hong Kong Island", "38 Quarry Bay Street, Quarry Bay", "2922 4055"),
    room("Aberdeen Public Library", "香港仔公共圖書館", "Southern", "南區", "Hong Kong Island", "203 Aberdeen Main Road, Aberdeen", "2921 1056"),
    room("Pok Fu Lam Public Library", "薄扶林公共圖書館", "Southern", "南區", "Hong Kong Island", "Wah Fu Estate, Pok Fu Lam", "2921 1155"),
    room("Lai Chi Kok Public Library", "荔枝角公共圖書館", "Sham Shui Po", "深水埗區", "Kowloon", "19 Lai Wan Road, Lai Chi Kok", "2746 4270"),
    room("Po On Road Public Library", "保安道公共圖書館", "Sham Shui Po", "深水埗區", "Kowloon", "325-329 Po On Road, Sham Shui Po", "2928 7055"),
    room("Sham Shui Po Public Library", "深水埗公共圖書館", "Sham Shui Po", "深水埗區", "Kowloon", "G/F & 1/F, Sham Shui Po Leisure and Cultural Building, 38 Sham Mong Road, Sham Shui Po, Kowloon", "2234 5122"),
    room("Fa Yuen Street Public Library", "花園街公共圖書館", "Yau Tsim Mong", "油尖旺區", "Kowloon", "123A Fa Yuen Street, Mong Kok", "2928 4055"),
    room("Yau Ma Tei Public Library", "油蔴地公共圖書館", "Yau Tsim Mong", "油尖旺區", "Kowloon", "251 Shanghai Street, Yau Ma Tei", "2928 6055"),
    room("Kowloon Public Library", "九龍公共圖書館", "Kowloon City", "九龍城區", "Kowloon", "5 Pui Ching Road, Kowloon", "2926 4055"),
    room("To Kwa Wan Public Library", "土瓜灣公共圖書館", "Kowloon City", "九龍城區", "Kowloon", "165 Ma Tau Wai Road, To Kwa Wan", "2926 4155"),
    room("Ngau Chi Wan Public Library", "牛池灣公共圖書館", "Wong Tai Sin", "黃大仙區", "Kowloon", "11 Clear Water Bay Road, Ngau Chi Wan", "2927 6055"),
    room("San Po Kong Public Library", "新蒲崗公共圖書館", "Wong Tai Sin", "黃大仙區", "Kowloon", "33 Shung Ling Street, San Po Kong", "2927 6107"),
    room("Lam Tin Public Library", "藍田公共圖書館", "Kwun Tong", "觀塘區", "Kowloon", "1 Hing Tin Street, Lam Tin", "2927 7055"),
    room("Ngau Tau Kok Public Library", "牛頭角公共圖書館", "Kwun Tong", "觀塘區", "Kowloon", "183 Ngau Tau Kok Road, Ngau Tau Kok", "2927 4055"),
    room("Shui Wo Street Public Library", "瑞和街公共圖書館", "Kwun Tong", "觀塘區", "Kowloon", "9 Shui Wo Street, Kwun Tong", "2927 3055"),
    room("North Kwai Chung Public Library", "北葵涌公共圖書館", "Kwai Tsing", "葵青區", "New Territories", "Shek Yam Road, Kwai Chung", "2421 4740"),
    room("South Kwai Chung Public Library", "南葵涌公共圖書館", "Kwai Tsing", "葵青區", "New Territories", "166-174 Hing Fong Road, Kwai Chung", "2429 6338"),
    room("Tsing Yi Public Library", "青衣公共圖書館", "Kwai Tsing", "葵青區", "New Territories", "38 Tsing Luk Street, Tsing Yi", "2497 2904"),
    room("Tsuen Wan Public Library", "荃灣公共圖書館", "Tsuen Wan", "荃灣區", "New Territories", "38 Sai Lau Kok Road, Tsuen Wan", "2490 3891"),
    room("Tuen Mun Public Library", "屯門公共圖書館", "Tuen Mun", "屯門區", "New Territories", "1 Tuen Hi Road, Tuen Mun", "2450 0671"),
    room("Ping Shan Tin Shui Wai Public Library", "屏山天水圍公共圖書館", "Yuen Long", "元朗區", "New Territories", "1 Tsui Sing Road, Tin Shui Wai", "2126 7520"),
    room("Yuen Long Public Library", "元朗公共圖書館", "Yuen Long", "元朗區", "New Territories", "52 Ma Tin Road, Yuen Long", "2479 2511"),
    room("Fanling Public Library", "粉嶺公共圖書館", "North", "北區", "New Territories", "9 Wo Mun Street, Fanling", "2669 4444"),
    room("Sheung Shui Public Library", "上水公共圖書館", "North", "北區", "New Territories", "13 Chi Cheong Road, Sheung Shui", "2679 2804"),
    room("Tai Po Public Library", "大埔公共圖書館", "Tai Po", "大埔區", "New Territories", "8 Heung Sze Wui Street, Tai Po", "2651 4334"),
    room("Ma On Shan Public Library", "馬鞍山公共圖書館", "Sha Tin", "沙田區", "New Territories", "14 On Chun Street, Ma On Shan", "2630 1911"),
    room("Sha Tin Public Library", "沙田公共圖書館", "Sha Tin", "沙田區", "New Territories", "1 Yuen Wo Road, Sha Tin", "2694 3788"),
    room("Yuen Chau Kok Public Library", "圓洲角公共圖書館", "Sha Tin", "沙田區", "New Territories", "35 Ngan Shing Street, Sha Tin", "2324 2700"),
    room("Sai Kung Public Library", "西貢公共圖書館", "Sai Kung", "西貢區", "New Territories", "34 Chan Man Street, Sai Kung", "2792 3669"),
    room("Tiu Keng Leng Public Library", "調景嶺公共圖書館", "Sai Kung", "西貢區", "New Territories", "4 Chui Ling Road, Tseung Kwan O", "2360 1678"),
    room("Tseung Kwan O Public Library", "將軍澳公共圖書館", "Sai Kung", "西貢區", "New Territories", "9 Wan Lung Road, Tseung Kwan O", "2706 8101"),
    room("Cheung Chau Public Library", "長洲公共圖書館", "Islands", "離島區", "New Territories", "2 Tai Hing Tai Road, Cheung Chau", "2981 5455"),
    room("Tung Chung Public Library", "東涌公共圖書館", "Islands", "離島區", "New Territories", "39 Man Tung Road, Tung Chung", "2109 3011"),
]
ROOM_BY_ID = {item.room_id: item for item in ROOM_CATALOG}

# Official source: HKPL "Opening Hours for Public Libraries and Students' Study Room".
# Normal period groups differ by weekly late-opening day; examination period is
# common to all HKPL students' study rooms.
MONDAY_LATE_STUDY_ROOM_IDS = {
    "kowloon-public-library-study-room",
    "tsuen-wan-public-library-study-room",
    "tuen-mun-public-library-study-room",
    "aberdeen-public-library-study-room",
    "chai-wan-public-library-study-room",
    "lam-tin-public-library-study-room",
    "lockhart-road-public-library-study-room",
    "ma-on-shan-public-library-study-room",
    "ngau-chi-wan-public-library-study-room",
    "north-kwai-chung-public-library-study-room",
    "po-on-road-public-library-study-room",
    "sham-shui-po-public-library-study-room",
    "shek-tong-tsui-public-library-study-room",
    "sheung-shui-public-library-study-room",
    "shui-wo-street-public-library-study-room",
    "tseung-kwan-o-public-library-study-room",
    "tung-chung-public-library-study-room",
    "yau-ma-tei-public-library-study-room",
    "yuen-long-public-library-study-room",
}
THURSDAY_LATE_STUDY_ROOM_IDS = {
    "ping-shan-tin-shui-wai-public-library-study-room",
    "sha-tin-public-library-study-room",
    "cheung-chau-public-library-study-room",
    "fa-yuen-street-public-library-study-room",
    "fanling-public-library-study-room",
    "lai-chi-kok-public-library-study-room",
    "ngau-tau-kok-public-library-study-room",
    "quarry-bay-public-library-study-room",
    "sai-kung-public-library-study-room",
    "san-po-kong-public-library-study-room",
    "south-kwai-chung-public-library-study-room",
    "tai-po-public-library-study-room",
    "tiu-keng-leng-public-library-study-room",
    "to-kwa-wan-public-library-study-room",
    "tsing-yi-public-library-study-room",
    "yuen-chau-kok-public-library-study-room",
}
SMALL_LIBRARY_STUDY_ROOM_IDS = {"pok-fu-lam-public-library-study-room"}
STUDY_ROOM_SCHEDULE_IDS = MONDAY_LATE_STUDY_ROOM_IDS | THURSDAY_LATE_STUDY_ROOM_IDS | SMALL_LIBRARY_STUDY_ROOM_IDS
if STUDY_ROOM_SCHEDULE_IDS != set(ROOM_BY_ID):
    missing = sorted(set(ROOM_BY_ID) - STUDY_ROOM_SCHEDULE_IDS)
    extra = sorted(STUDY_ROOM_SCHEDULE_IDS - set(ROOM_BY_ID))
    raise RuntimeError(f"Study room schedule mapping mismatch. Missing={missing}; extra={extra}")

# Source: GovHK "General holidays for 2026". Sundays are handled separately.
HK_GENERAL_HOLIDAYS_2026 = {
    date(2026, 1, 1),
    date(2026, 2, 17),
    date(2026, 2, 18),
    date(2026, 2, 19),
    date(2026, 4, 3),
    date(2026, 4, 4),
    date(2026, 4, 6),
    date(2026, 4, 7),
    date(2026, 5, 1),
    date(2026, 5, 25),
    date(2026, 6, 19),
    date(2026, 7, 1),
    date(2026, 9, 26),
    date(2026, 10, 1),
    date(2026, 10, 19),
    date(2026, 12, 25),
    date(2026, 12, 26),
}
STUDY_ROOM_FULL_DAY_CLOSED_DATES = {
    date(2026, 1, 1),
    date(2026, 2, 17),
    date(2026, 2, 18),
    date(2026, 2, 19),
    date(2026, 12, 25),
    date(2026, 12, 26),
}
STUDY_ROOM_1700_CLOSE_DATES = {
    date(2026, 2, 16),
    date(2026, 9, 25),
    date(2026, 12, 24),
    date(2026, 12, 31),
}

# Source: DATA.GOV.HK/CSDI "Libraries" dataset, LCSD provider.
# The visible card address can stay short; map fields use official library points.
ROOM_MAP_DETAILS: dict[str, dict[str, str | float]] = {
    "shek-tong-tsui-public-library-study-room": {
        "address": "3-4/F., Shek Tong Tsui Municipal Services Building, 470 Queen's Road West, Hong Kong",
        "address_zh": "香港皇后大道西470號石塘咀市政大廈三至四樓",
        "latitude": 22.28571982,
        "longitude": 114.13605113,
    },
    "lockhart-road-public-library-study-room": {
        "address": "3-5/F., Lockhart Road Municipal Services Building, 225 Hennessy Road, Wanchai, Hong Kong",
        "address_zh": "香港灣仔軒尼詩道225號駱克道市政大廈三至五樓",
        "latitude": 22.27807599,
        "longitude": 114.17541888,
    },
    "chai-wan-public-library-study-room": {
        "address": "4-5/F., Chai Wan Municipal Services Building. 338 Chai Wan Road, Chai Wan, Hong Kong",
        "address_zh": "香港柴灣柴灣道338號柴灣市政大廈四樓至五樓",
        "latitude": 22.26332570,
        "longitude": 114.23997678,
    },
    "quarry-bay-public-library-study-room": {
        "address": "4-5/F., Quarry Bay Municipal Services Building, 38 Quarry Bay Street, Quarry Bay, Hong Kong",
        "address_zh": "香港鰂魚涌街38號鰂魚涌市政大廈四至五樓",
        "latitude": 22.28368928,
        "longitude": 114.21178755,
    },
    "aberdeen-public-library-study-room": {
        "address": "3/F., Aberdeen Municipal Services Building, 203 Aberdeen Main Road, Aberdeen, Hong Kong",
        "address_zh": "香港香港仔大道203號香港仔市政大廈三樓",
        "latitude": 22.24956466,
        "longitude": 114.15435797,
    },
    "pok-fu-lam-public-library-study-room": {
        "address": "Units No. 611-619, Wah Chun House, Wah Fu Estate, Pok Fu Lam, Hong Kong",
        "address_zh": "香港薄扶林華富邨華珍樓611-619室",
        "latitude": 22.25061771,
        "longitude": 114.13614861,
    },
    "lai-chi-kok-public-library-study-room": {
        "address": "G/F - 1/F. 19 Lai Wan Road, Lai Chi Kok, Kowloon",
        "address_zh": "九龍荔枝角荔灣道19號地下至一樓",
        "latitude": 22.34015687,
        "longitude": 114.13848158,
    },
    "po-on-road-public-library-study-room": {
        "address": "1/F., Po On Road Municipal Services Building, 325-329 Po On Road, Sham Shui Po, Kowloon",
        "address_zh": "九龍深水埗保安道325-329號保安道市政大廈二樓",
        "latitude": 22.33849772,
        "longitude": 114.15749085,
    },
    "sham-shui-po-public-library-study-room": {
        "address": "G/F & 1/F, Sham Shui Po Leisure and Cultural Building, 38 Sham Mong Road, Sham Shui Po, Kowloon",
        "address_zh": "九龍深水埗深旺道38號深水埗康樂文化大樓地下及一樓",
        "latitude": 22.33059970,
        "longitude": 114.14908000,
    },
    "fa-yuen-street-public-library-study-room": {
        "address": "4-5/F., Fa Yuen Street Municipal Services Building, 123A Fa Yuen Street, Mong Kok, Kowloon",
        "address_zh": "九龍旺角花園街123A號花園街市政大廈四至五樓",
        "latitude": 22.32078166,
        "longitude": 114.17070130,
    },
    "yau-ma-tei-public-library-study-room": {
        "address": "Block A, G/F & 1-3/F, 251 Shanghai Street, Yau Ma Tei, Kowloon",
        "address_zh": "九龍油麻地上海街251號地下A座及1至3樓",
        "latitude": 22.30936070,
        "longitude": 114.16991000,
    },
    "kowloon-public-library-study-room": {
        "address": "5 Pui Ching Road, Homantin, Kowloon",
        "address_zh": "九龍何文田培正道5號",
        "latitude": 22.31851510,
        "longitude": 114.17605906,
    },
    "to-kwa-wan-public-library-study-room": {
        "address": "5-6/F., To Kwa Wan Market & Government Offices, 165 Ma Tau Wai Road, Kowloon",
        "address_zh": "九龍馬頭圍道165號土瓜灣政府合署五至六樓",
        "latitude": 22.31714206,
        "longitude": 114.18798751,
    },
    "ngau-chi-wan-public-library-study-room": {
        "address": "5-6/F., Ngau Chi Wan Municipal Services Building, 11 Clear Water Bay Road, Kowloon",
        "address_zh": "九龍清水灣道11號牛池灣市政大廈五至六樓",
        "latitude": 22.33449607,
        "longitude": 114.20888809,
    },
    "san-po-kong-public-library-study-room": {
        "address": "3/F., San Po Kong Plaza, 33 Shung Ling Street, San Po Kong, Kowloon",
        "address_zh": "九龍新蒲崗崇齡街33號新蒲崗廣場三樓",
        "latitude": 22.33496950,
        "longitude": 114.19596521,
    },
    "lam-tin-public-library-study-room": {
        "address": "5-6/F, Lam Tin Complex, 1 Hing Tin Street, Lam Tin",
        "address_zh": "藍田慶田街一號藍田綜合大樓五至六樓",
        "latitude": 22.31010533,
        "longitude": 114.23739676,
    },
    "ngau-tau-kok-public-library-study-room": {
        "address": "2-3/F., Ngau Tau Kok Municipal Services Building, 183 Ngau Tau Kok Road, Kowloon",
        "address_zh": "九龍牛頭角道183號牛頭角市政大廈二至三樓",
        "latitude": 22.32105696,
        "longitude": 114.21615488,
    },
    "shui-wo-street-public-library-study-room": {
        "address": "5-6/F., Shui Wo Street Municipal Services Buliding, 9 Shui Wo Street, Kwun Tong, Kowloon",
        "address_zh": "九龍觀塘瑞和街9號瑞和街市政大樓五至六樓",
        "latitude": 22.31566352,
        "longitude": 114.22427705,
    },
    "north-kwai-chung-public-library-study-room": {
        "address": "2/F & 3/F, North Kwai Chung Market & Library, Shek Yam Road, Kwai Chung, N.T.",
        "address_zh": "新界葵涌石蔭路北葵涌街市及圖書館三樓及四樓",
        "latitude": 22.37059889,
        "longitude": 114.13861889,
    },
    "south-kwai-chung-public-library-study-room": {
        "address": "4/F, Kwai Hing Government Offices, 166-174 Hing Fong Road, Kwai Chung, N.T.",
        "address_zh": "新界葵涌興芳路166-174號葵興政府合署四樓",
        "latitude": 22.36312881,
        "longitude": 114.13154307,
    },
    "tsing-yi-public-library-study-room": {
        "address": "1/F, Tsing Yi Municipal Services Building, 38 Tsing Luk Street, Tsing Yi, N.T.",
        "address_zh": "新界青衣青綠街38號青衣市政大廈一樓",
        "latitude": 22.35409834,
        "longitude": 114.10645957,
    },
    "tsuen-wan-public-library-study-room": {
        "address": "38 Sai Lau Kok Road, Tsuen Wan, N.T.",
        "address_zh": "新界荃灣西樓角路38號",
        "latitude": 22.37427627,
        "longitude": 114.11558632,
    },
    "tuen-mun-public-library-study-room": {
        "address": "1 Tuen Hi Road, Tuen Mun, N.T.",
        "address_zh": "新界屯門屯喜路1號",
        "latitude": 22.39102413,
        "longitude": 113.97678093,
    },
    "ping-shan-tin-shui-wai-public-library-study-room": {
        "address": "High Block, Ping Shan Tin Shui Wai Cultural and Leisure Building, 1 Tsui Sing Road, Tin Shui Wai",
        "address_zh": "天水圍聚星路一號屏山天水圍文化康樂大樓高座",
        "latitude": 22.44737923,
        "longitude": 114.00473715,
    },
    "yuen-long-public-library-study-room": {
        "address": "G-1/F, Yuen Long Leisure & Cultural Building, 52 Ma Tin Road, Yuen Long, N.T.",
        "address_zh": "新界元朗馬田路52號元朗文化康樂大樓地下及一樓",
        "latitude": 22.44133008,
        "longitude": 114.02390141,
    },
    "fanling-public-library-study-room": {
        "address": "2/F, 9 Wo Mun Street, Fanling, N.T.",
        "address_zh": "新界粉嶺和滿街9號二樓",
        "latitude": 22.50011770,
        "longitude": 114.14442400,
    },
    "sheung-shui-public-library-study-room": {
        "address": "3/F, Shek Wu Hui Municipal Services Building, 13 Chi Cheong Road, Sheung Shui, N.T.",
        "address_zh": "新界上水智昌路13號石湖墟市政大廈三樓",
        "latitude": 22.50216165,
        "longitude": 114.13074959,
    },
    "tai-po-public-library-study-room": {
        "address": "5/F., Tai Po Complex, 8 Heung Sze Wui Street, Tai Po, N.T.",
        "address_zh": "新界大埔鄉事會街8號大埔綜合大樓五樓",
        "latitude": 22.44612511,
        "longitude": 114.16657675,
    },
    "ma-on-shan-public-library-study-room": {
        "address": "14 On Chun Street, Ma On Shan, Shatin, N.T.",
        "address_zh": "新界沙田馬鞍山鞍駿街14號",
        "latitude": 22.42602380,
        "longitude": 114.23032703,
    },
    "sha-tin-public-library-study-room": {
        "address": "1 Yuen Wo Road, Shatin, N.T.",
        "address_zh": "新界沙田源禾路1號",
        "latitude": 22.38066294,
        "longitude": 114.18924519,
    },
    "yuen-chau-kok-public-library-study-room": {
        "address": "High Block of Yuen Chau Kok Complex, 35 Ngan Shing Street, Sha Tin",
        "address_zh": "沙田銀城街35號圓洲角綜合大樓高座",
        "latitude": 22.37935157,
        "longitude": 114.20482011,
    },
    "sai-kung-public-library-study-room": {
        "address": "5/F, Sai Kung Government Offices, 34 Chan Man Street, Sai Kung, N.T.",
        "address_zh": "新界西貢親民街34號西貢政府合署五樓",
        "latitude": 22.38223364,
        "longitude": 114.27232681,
    },
    "tiu-keng-leng-public-library-study-room": {
        "address": "4 Chui Ling Road, Tseung Kwan O, N.T.",
        "address_zh": "新界將軍澳翠嶺路四號",
        "latitude": 22.30641358,
        "longitude": 114.25444697,
    },
    "tseung-kwan-o-public-library-study-room": {
        "address": "9 Wan Lung Road, Tseung Kwan O, N.T.",
        "address_zh": "新界將軍澳運隆路9號",
        "latitude": 22.31816897,
        "longitude": 114.25941318,
    },
    "cheung-chau-public-library-study-room": {
        "address": "2/F, Cheung Chau Municipal Services Building, 2 Tai Hing Tai Road, Cheung Chau, N.T.",
        "address_zh": "新界長洲大興堤路2號長洲市政大樓二樓",
        "latitude": 22.20681943,
        "longitude": 114.02834637,
    },
    "tung-chung-public-library-study-room": {
        "address": "G/F & 1/F, Tung Chung Municipal Services Building, 39 Man Tung Road, Tung Chung, New Territories",
        "address_zh": "新界大嶼山東涌文東路39號東涌市政大樓地下及1樓",
        "latitude": 22.29062450,
        "longitude": 113.94426070,
    },
}


class StudentCardDetails(BaseModel):
    student_name: str = ""
    school_name: str = ""
    school_verified: bool = False
    school_match: str = ""
    school_verification_source: str = ""


class Verification(BaseModel):
    verification_id: str
    status: VerificationStatus
    confidence: int
    checked_at: str
    message: str
    details: StudentCardDetails | None = None


class ReleaseNotificationSettings(BaseModel):
    enabled: bool = True
    days: list[WeekdayKey] = Field(default_factory=lambda: DEFAULT_NOTIFICATION_DAYS.copy())
    start_time: str = "15:00"
    end_time: str = "22:00"


class User(BaseModel):
    user_id: str
    display_name: str
    student_id: str
    email: str
    photo_url: str | None = None
    trust_score: int = 100
    reports_count: int = 0
    seats_shared: int = 0
    successful_claims: int = 0
    status: UserStatus = "active"
    is_student_verified: bool = False
    student_verification_status: StudentVerificationStatus = "none"
    verified_student_name: str = ""
    verified_school_name: str = ""
    verified_school_source: str = ""
    favorite_room_ids: list[str] = Field(default_factory=list)
    release_notifications: ReleaseNotificationSettings = Field(default_factory=ReleaseNotificationSettings)
    created_at: str = Field(default_factory=lambda: iso(now()))


class SeatSession(BaseModel):
    session_id: str
    room_id: str
    seat_number: int
    user_id: str
    status: SessionStatus = "active"
    registered_at: str
    verification_status: VerificationStatus
    verification: Verification | None = None
    release_id: str | None = None


class QueueEntry(BaseModel):
    queue_id: str
    user_id: str
    status: QueueStatus
    joined_at: str
    claim_expires_at: str | None = None
    arrival_expires_at: str | None = None


class ChatMessage(BaseModel):
    message_id: str
    user_id: str
    body: str
    created_at: str
    status: ChatMessageStatus = "active"


class ReleaseOffer(BaseModel):
    release_id: str
    session_id: str
    room_id: str
    seat_number: int
    occupant_user_id: str
    expected_release_at: str
    priority_until: str
    status: ReleaseStatus = "open"
    created_at: str
    queue: list[QueueEntry] = Field(default_factory=list)
    accepted_user_id: str | None = None
    occupant_confirmed_at: str | None = None
    seeker_confirmed_at: str | None = None
    handover_id: str | None = None
    chat_messages: list[ChatMessage] = Field(default_factory=list)
    chat_closed_at: str | None = None
    chat_sealed: bool = False


class AvailabilityReport(BaseModel):
    report_id: str
    room_id: str
    user_id: str
    level: Literal["low", "medium", "high"]
    submitted_at: str
    note: str = ""


class Notification(BaseModel):
    notification_id: str
    user_id: str
    type: str
    title: str
    body: str
    created_at: str
    read_at: str | None = None
    room_id: str | None = None
    release_id: str | None = None
    handover_id: str | None = None
    dedupe_key: str | None = None


class HandoverRecord(BaseModel):
    handover_id: str
    release_id: str
    room_id: str
    seat_number: int
    from_user_id: str
    to_user_id: str
    status: Literal["pending", "completed", "disputed", "cancelled"]
    expected_handover_at: str | None = None
    report_available_at: str | None = None
    occupant_confirmed_at: str | None = None
    seeker_confirmed_at: str | None = None
    completed_at: str | None = None


class UserReport(BaseModel):
    report_id: str
    handover_id: str
    reporter_user_id: str
    reported_user_id: str
    reason: str
    created_at: str
    score_delta: int = -20
    score_applied: bool = False
    status: AdminCaseStatus = "open"
    evidence_status: ReportEvidenceStatus = "missing"
    evidence_mime_type: str = ""
    evidence_image_base64: str = ""
    ai_verdict: ReportAiVerdict = "manual_review"
    ai_confidence: int = 0
    ai_reason: str = ""
    reviewed_at: str | None = None
    reviewed_by: str | None = None
    admin_note: str = ""


class Appeal(BaseModel):
    appeal_id: str
    user_id: str
    email: str
    reason: str
    status: AdminCaseStatus = "open"
    created_at: str
    reviewed_at: str | None = None
    reviewed_by: str | None = None
    admin_note: str = ""


class StudentVerificationReview(BaseModel):
    review_id: str
    user_id: str
    student_id: str
    status: AdminReviewStatus = "pending"
    submitted_at: str
    verification: Verification
    evidence_image_base64: str = ""
    evidence_mime_type: str = ""
    reviewed_at: str | None = None
    reviewed_by: str | None = None
    admin_note: str = ""


class RegisterRequest(BaseModel):
    display_name: str = Field(min_length=1, max_length=80)
    student_id: str = Field(min_length=3, max_length=40)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    human_verification_token: str | None = Field(default=None, max_length=200)
    email_code_id: str | None = Field(default=None, max_length=80)
    email_code: str | None = Field(default=None, min_length=4, max_length=12)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class HumanChallengeResponse(BaseModel):
    challenge_id: str
    question: str
    expires_at: str


class HumanChallengeVerifyRequest(BaseModel):
    challenge_id: str = Field(min_length=8, max_length=80)
    answer: str = Field(min_length=1, max_length=20)


class HumanChallengeVerifyResponse(BaseModel):
    human_verification_token: str
    expires_at: str


class TurnstileVerifyRequest(BaseModel):
    turnstile_token: str = Field(min_length=8, max_length=4096)


class EmailCodeRequest(BaseModel):
    email: EmailStr
    human_verification_token: str = Field(min_length=12, max_length=200)
    purpose: Literal["register"] = "register"


class EmailCodeResponse(BaseModel):
    email_code_id: str
    expires_at: str
    delivery_mode: Literal["smtp", "sendmail", "demo"]
    demo_code: str | None = None
    message: str


class EmailCodeVerifyRequest(BaseModel):
    email: EmailStr
    email_code_id: str = Field(min_length=8, max_length=80)
    email_code: str = Field(min_length=4, max_length=12)


class EmailCodeVerifyResponse(BaseModel):
    email_verification_token: str
    expires_at: str


class FirebaseLoginRequest(BaseModel):
    id_token: str = Field(min_length=20)
    email_verification_token: str | None = Field(default=None, max_length=200)


class GoogleLoginRequest(FirebaseLoginRequest):
    pass


class AuthResponse(BaseModel):
    user: User
    token: str
    storage_backend: Literal["firestore", "local_json", "mysql"]


class LocalVerificationRequest(BaseModel):
    status: LocalVerificationStatus
    confidence: int = Field(ge=0, le=100)
    engine: str = Field(min_length=1, max_length=80)
    reason: str = Field(default="", max_length=500)
    checked_at: str | None = None
    model: str | None = Field(default=None, max_length=120)


class SeatSessionRequest(BaseModel):
    user_id: str
    room_id: str
    seat_number: int = Field(ge=1, le=170)
    photo_hint: str | None = "study room desk chair seat"
    local_verification: LocalVerificationRequest | None = None
    image_base64: str | None = Field(default=None, max_length=6_000_000)
    image_mime_type: str | None = Field(default=None, max_length=80)
    demo: bool = False


class ReleaseSeatRequest(BaseModel):
    user_id: str
    expected_release_at: str | None = None
    minutes_from_now: int | None = Field(default=10, ge=1, le=MAX_RELEASE_MINUTES)
    demo: bool = False


class ReleaseNotificationSettingsRequest(BaseModel):
    enabled: bool
    days: list[WeekdayKey]
    start_time: str
    end_time: str


class UserActionRequest(BaseModel):
    user_id: str
    demo: bool = False


class ChatMessageRequest(BaseModel):
    user_id: str
    body: str = Field(min_length=1, max_length=500)


class AvailabilityReportRequest(BaseModel):
    user_id: str
    level: Literal["low", "medium", "high"]
    note: str = ""
    demo: bool = False


class StudentVerificationRequest(BaseModel):
    user_id: str
    student_id: str | None = None
    photo_hint: str | None = "student card school id"
    local_verification: LocalVerificationRequest | None = None
    image_base64: str | None = Field(default=None, max_length=6_000_000)
    image_mime_type: str | None = Field(default=None, max_length=80)
    demo: bool = False


class HandoverReportRequest(BaseModel):
    reporter_user_id: str
    reported_user_id: str
    reason: str = Field(min_length=3, max_length=500)
    image_base64: str | None = Field(default=None, max_length=6_000_000)
    image_mime_type: str | None = Field(default=None, max_length=80)
    demo: bool = False


class AppealRequest(BaseModel):
    user_id: str
    email: EmailStr
    reason: str = Field(min_length=5, max_length=1000)


class AdminActionRequest(BaseModel):
    admin_user_id: str
    note: str = Field(default="", max_length=1000)


class AdminCaseDecisionRequest(AdminActionRequest):
    status: AdminCaseStatus
    restore_score: bool = False


class AdminTokenActionRequest(BaseModel):
    note: str = Field(default="", max_length=1000)


class AdminTokenCaseDecisionRequest(AdminTokenActionRequest):
    status: AdminCaseStatus
    restore_score: bool = False


class DemoRobotSettings(BaseModel):
    enabled: bool = False
    intensity: Literal["light", "normal", "busy"] = "normal"
    updated_at: str | None = None
    last_run_at: str | None = None
    last_seeded_at: str | None = None
    last_events: list[str] = Field(default_factory=list)


class DemoRobotRequest(AdminActionRequest):
    enabled: bool
    intensity: Literal["light", "normal", "busy"] = "normal"
    seed_history: bool = True


class DemoRobotTokenRequest(AdminTokenActionRequest):
    enabled: bool
    intensity: Literal["light", "normal", "busy"] = "normal"
    seed_history: bool = True


class ScriptedDemoScenarioRequest(BaseModel):
    user_id: str | None = None
    mode: Literal["missing_seeker", "dishonest_owner", "timeout", "timeout_finish"]


def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120_000)
    return f"{salt}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    if "$" not in stored:
        return False
    salt, _ = stored.split("$", 1)
    return hmac.compare_digest(hash_password(password, salt), stored)


def cleanup_auth_challenges() -> None:
    current = now()
    for bucket in (human_challenges, human_verification_tokens, email_codes, email_verification_tokens):
        for key, value in list(bucket.items()):
            expires_at = value.get("expires_at")
            if isinstance(expires_at, datetime) and expires_at <= current:
                bucket.pop(key, None)


def new_expiry(seconds: int) -> datetime:
    return now() + timedelta(seconds=seconds)


def create_human_question() -> tuple[str, str]:
    left = random.randint(4, 18)
    right = random.randint(2, 11)
    if random.choice([True, False]):
        return f"{left} + {right} = ?", str(left + right)
    if left < right:
        left, right = right, left
    return f"{left} - {right} = ?", str(left - right)


def validate_human_verification_token(token: str | None) -> None:
    cleanup_auth_challenges()
    if not token:
        raise HTTPException(status_code=403, detail="請先完成人機驗證。")
    record = human_verification_tokens.get(token)
    if not record:
        raise HTTPException(status_code=403, detail="人機驗證已過期，請重新驗證。")


def issue_human_verification_token() -> HumanChallengeVerifyResponse:
    cleanup_auth_challenges()
    token = secrets.token_urlsafe(32)
    expires_at = new_expiry(AUTH_HUMAN_TOKEN_TTL_SECONDS)
    human_verification_tokens[token] = {"expires_at": expires_at}
    return HumanChallengeVerifyResponse(human_verification_token=token, expires_at=iso(expires_at))


def forwarded_client_ip(request: Request) -> str:
    for header in ("CF-Connecting-IP", "X-Forwarded-For", "X-Real-IP"):
        value = request.headers.get(header, "")
        if value:
            return value.split(",", 1)[0].strip()
    return request.client.host if request.client else ""


def verify_turnstile_with_aulama(request: Request, turnstile_token: str) -> None:
    if not AULAMA_REGISTER_INTENT_URL:
        raise HTTPException(status_code=503, detail="Cloudflare 人機驗證服務未設定。")

    headers: dict[str, str] = {"Content-Type": "application/json"}
    client_ip = forwarded_client_ip(request)
    if client_ip:
        headers["CF-Connecting-IP"] = client_ip

    try:
        response = httpx.post(
            AULAMA_REGISTER_INTENT_URL,
            json={"turnstileToken": turnstile_token},
            headers=headers,
            timeout=AULAMA_REGISTER_INTENT_TIMEOUT_SECONDS,
            verify=AULAMA_REGISTER_INTENT_VERIFY_TLS,
        )
    except httpx.RequestError as err:
        raise HTTPException(status_code=503, detail="Cloudflare 人機驗證暫時未能連線，請稍後再試。") from err

    if response.status_code >= 400:
        detail = ""
        try:
            body = response.json()
            detail = str(body.get("error") or body.get("detail") or "")
        except ValueError:
            detail = response.text.strip()
        raise HTTPException(status_code=403, detail=detail or "Cloudflare 人機驗證失敗，請重新嘗試。")


def normalize_email_address(email: str) -> str:
    return email.strip().lower()


def send_email_code_message(email: str, code: str) -> tuple[Literal["smtp", "sendmail", "demo"], str | None]:
    subject = "EasyStudy Aulama ID 驗證碼"
    body = (
        "你的 EasyStudy / Aulama ID 驗證碼是：\n\n"
        f"{code}\n\n"
        "驗證碼將於 10 分鐘後失效。如非你本人操作，可以忽略此電郵。"
    )
    message = EmailMessage()
    message["From"] = EMAIL_CODE_FROM
    message["To"] = email
    message["Subject"] = subject
    message.set_content(body)

    if SMTP_HOST:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=12) as smtp:
            if SMTP_USE_TLS:
                smtp.starttls()
            if SMTP_USERNAME or SMTP_PASSWORD:
                smtp.login(SMTP_USERNAME, SMTP_PASSWORD)
            smtp.send_message(message)
        return "smtp", None

    if not EMAIL_CODE_DEMO_MODE and Path(SENDMAIL_PATH).exists():
        process = subprocess.run(
            [SENDMAIL_PATH, "-t", "-oi"],
            input=message.as_string(),
            text=True,
            capture_output=True,
            timeout=12,
            check=False,
        )
        if process.returncode != 0:
            raise RuntimeError(process.stderr.strip() or "sendmail failed")
        return "sendmail", None

    return "demo", code


def issue_email_code(email: str, purpose: Literal["register"]) -> EmailCodeResponse:
    cleanup_auth_challenges()
    normalized_email = normalize_email_address(email)
    if purpose == "register" and find_user_by_email(normalized_email):
        raise HTTPException(status_code=409, detail="此電郵已經註冊，請直接登入。")

    code = f"{secrets.randbelow(1_000_000):06d}"
    email_code_id = f"email_{uuid4().hex[:12]}"
    expires_at = new_expiry(EMAIL_CODE_TTL_SECONDS)
    email_codes[email_code_id] = {
        "email": normalized_email,
        "code_hash": hash_password(code),
        "purpose": purpose,
        "expires_at": expires_at,
        "attempts": 0,
    }
    try:
        delivery_mode, demo_code = send_email_code_message(normalized_email, code)
    except Exception as err:
        email_codes.pop(email_code_id, None)
        raise HTTPException(status_code=503, detail=f"驗證碼暫時未能寄出：{err}") from err

    message = "驗證碼已寄出，請檢查你的電郵。"
    if delivery_mode == "demo":
        message = "Demo 模式已產生驗證碼。正式寄信需設定 SMTP 或 sendmail。"
    return EmailCodeResponse(
        email_code_id=email_code_id,
        expires_at=iso(expires_at),
        delivery_mode=delivery_mode,
        demo_code=demo_code,
        message=message,
    )


def issue_email_verification_token(email: str, email_code_id: str, email_code: str) -> EmailCodeVerifyResponse:
    cleanup_auth_challenges()
    normalized_email = normalize_email_address(email)
    record = email_codes.get(email_code_id)
    if not record or record.get("email") != normalized_email:
        raise HTTPException(status_code=403, detail="驗證碼不正確或已過期。")
    record["attempts"] = int(record.get("attempts") or 0) + 1
    if record["attempts"] > 5:
        email_codes.pop(email_code_id, None)
        raise HTTPException(status_code=403, detail="驗證碼嘗試次數太多，請重新發送。")
    if not verify_password(email_code.strip(), str(record.get("code_hash") or "")):
        raise HTTPException(status_code=403, detail="驗證碼不正確。")

    email_codes.pop(email_code_id, None)
    token = secrets.token_urlsafe(32)
    expires_at = new_expiry(EMAIL_VERIFICATION_TOKEN_TTL_SECONDS)
    email_verification_tokens[token] = {
        "email": normalized_email,
        "purpose": record.get("purpose") or "register",
        "expires_at": expires_at,
    }
    return EmailCodeVerifyResponse(email_verification_token=token, expires_at=iso(expires_at))


def consume_email_verification_token(token: str | None, email: str) -> None:
    cleanup_auth_challenges()
    normalized_email = normalize_email_address(email)
    if not token:
        raise HTTPException(status_code=403, detail="請先完成電郵驗證碼。")
    record = email_verification_tokens.get(token)
    if not record or record.get("email") != normalized_email:
        raise HTTPException(status_code=403, detail="電郵驗證已過期，請重新發送驗證碼。")
    email_verification_tokens.pop(token, None)


def firebase_auth_lookup(id_token: str, required_provider: str | None = None) -> dict[str, Any]:
    if not FIREBASE_WEB_API_KEY:
        raise HTTPException(status_code=503, detail="Firebase Auth API key is not configured")

    payload = json.dumps({"idToken": id_token}).encode()
    url = f"{FIREBASE_AUTH_LOOKUP_URL}?key={urllib.parse.quote(FIREBASE_WEB_API_KEY)}"
    request = urllib.request.Request(
        url,
        data=payload,
        method="POST",
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            data = json.loads(response.read().decode())
    except urllib.error.HTTPError as err:
        detail = "Firebase login token was rejected by Firebase Auth"
        try:
            error_body = json.loads(err.read().decode())
            detail = error_body.get("error", {}).get("message") or detail
        except Exception:
            pass
        raise HTTPException(status_code=401, detail=detail) from err
    except urllib.error.URLError as err:
        raise HTTPException(status_code=503, detail="Unable to contact Firebase Auth") from err

    firebase_users = data.get("users") or []
    if not firebase_users:
        raise HTTPException(status_code=401, detail="Firebase Auth did not return a user")

    firebase_user = firebase_users[0]
    provider_ids = {
        item.get("providerId")
        for item in firebase_user.get("providerUserInfo", [])
        if item.get("providerId")
    }
    if required_provider and required_provider not in provider_ids:
        raise HTTPException(status_code=401, detail=f"Token is not from {required_provider} sign-in")

    email = (firebase_user.get("email") or "").strip().lower()
    if not email:
        raise HTTPException(status_code=401, detail="Firebase account has no email address")
    if "google.com" in provider_ids and not firebase_user.get("emailVerified", False):
        raise HTTPException(status_code=401, detail="Google account email is not verified")

    display_name = (firebase_user.get("displayName") or email.split("@")[0]).strip()
    photo_url = first_text(
        firebase_user.get("photoUrl"),
        firebase_user.get("photoURL"),
        *(
            value
            for provider_profile in firebase_user.get("providerUserInfo", [])
            for value in (provider_profile.get("photoUrl"), provider_profile.get("photoURL"))
        ),
    )
    return {
        "uid": firebase_user.get("localId") or "",
        "email": email,
        "email_verified": bool(firebase_user.get("emailVerified", False)),
        "display_name": display_name or email.split("@")[0],
        "photo_url": photo_url,
        "provider_ids": sorted(provider_ids),
    }


def make_verification(photo_hint: str | None, student_card: bool = False) -> Verification:
    if student_card:
        return Verification(
            verification_id=f"ver_{uuid4().hex[:8]}",
            status="needs_retake",
            confidence=0,
            checked_at=iso(now()),
            message="Student-card verification requires a real image reviewed by AI or trusted on-device verification.",
        )

    hint = (photo_hint or "").lower()
    positive = ["study", "room", "desk", "chair", "seat", "library", "student", "school", "card", "id"]
    score = 50 + sum(7 for word in positive if word in hint)
    if student_card:
        score += 12
    score = max(45, min(score, 96))
    status: VerificationStatus = "verified" if score >= 72 else "needs_retake"
    return Verification(
        verification_id=f"ver_{uuid4().hex[:8]}",
        status=status,
        confidence=score,
        checked_at=iso(now()),
        message="Verification accepted." if status == "verified" else "Please upload a clearer photo.",
    )


def image_data_url(image_base64: str, image_mime_type: str | None) -> str:
    mime_type = (image_mime_type or "image/jpeg").strip().lower()
    if mime_type not in ALLOWED_IMAGE_MIME_TYPES:
        raise HTTPException(status_code=422, detail="Unsupported image type for AI verification")

    compact = "".join(image_base64.split())
    if compact.startswith("data:"):
        try:
            header, compact = compact.split(",", 1)
        except ValueError as err:
            raise HTTPException(status_code=422, detail="Invalid image data URL") from err
        if ";base64" not in header:
            raise HTTPException(status_code=422, detail="Image data URL must be base64 encoded")
        mime_type = header.removeprefix("data:").split(";", 1)[0].lower() or mime_type
        if mime_type not in ALLOWED_IMAGE_MIME_TYPES:
            raise HTTPException(status_code=422, detail="Unsupported image type for AI verification")

    try:
        decoded = base64.b64decode(compact, validate=True)
    except (binascii.Error, ValueError) as err:
        raise HTTPException(status_code=422, detail="Invalid base64 image payload") from err
    if not decoded:
        raise HTTPException(status_code=422, detail="Empty image payload")
    if len(decoded) > AI_IMAGE_MAX_BYTES:
        raise HTTPException(status_code=413, detail="Image is too large for AI verification")

    return f"data:{mime_type};base64,{compact}"


def normalized_image_payload(image_base64: str, image_mime_type: str | None) -> tuple[str, str, str]:
    data_url = image_data_url(image_base64, image_mime_type)
    header, compact = data_url.split(",", 1)
    mime_type = header.removeprefix("data:").split(";", 1)[0]
    return compact, mime_type, data_url


OFFICIAL_HK_SCHOOL_CSV_URL = (
    "http://www.edb.gov.hk/attachment/en/student-parents/sch-info/"
    "sch-search/sch-location-info/SCH_LOC_EDB.csv"
)
OFFICIAL_HK_SCHOOL_SOURCE = "Education Bureau / DATA.GOV.HK School Location and Information CSV"
HK_TERTIARY_SCHOOL_SOURCE = "Education Bureau local higher education institutions list"
VTC_SCHOOL_SOURCE = "Vocational Training Council member institutions list"
HK_SCHOOL_CACHE_SECONDS = int(os.getenv("EASYSTUDY_HK_SCHOOL_CACHE_SECONDS", str(6 * 60 * 60)))
HK_SCHOOL_LOOKUP_TIMEOUT_SECONDS = float(os.getenv("EASYSTUDY_HK_SCHOOL_LOOKUP_TIMEOUT_SECONDS", "4"))
_hk_school_cache: tuple[float, list[tuple[str, str]]] | None = None

CURATED_HK_SCHOOL_RECORDS: tuple[tuple[str, tuple[str, ...], str], ...] = (
    (
        "Hong Kong Institute of Information Technology",
        (
            "HKIIT",
            "VTC HKIIT",
            "Hong Kong Institute of Information Technology",
            "香港資訊科技學院",
        ),
        VTC_SCHOOL_SOURCE,
    ),
    (
        "Vocational Training Council",
        ("VTC", "Vocational Training Council", "職業訓練局"),
        VTC_SCHOOL_SOURCE,
    ),
    (
        "Hong Kong Institute of Vocational Education",
        ("IVE", "Hong Kong Institute of Vocational Education", "香港專業教育學院"),
        VTC_SCHOOL_SOURCE,
    ),
    (
        "Hong Kong Design Institute",
        ("HKDI", "Hong Kong Design Institute", "香港知專設計學院"),
        VTC_SCHOOL_SOURCE,
    ),
    (
        "Technological and Higher Education Institute of Hong Kong",
        ("THEi", "Technological and Higher Education Institute of Hong Kong", "香港高等教育科技學院"),
        VTC_SCHOOL_SOURCE,
    ),
    (
        "School for Higher and Professional Education",
        ("SHAPE", "School for Higher and Professional Education", "才晉高等教育學院"),
        VTC_SCHOOL_SOURCE,
    ),
    (
        "Hotel and Tourism Institute",
        ("HTI", "Hotel and Tourism Institute", "酒店及旅遊學院"),
        VTC_SCHOOL_SOURCE,
    ),
    (
        "Chinese Culinary Institute",
        ("CCI", "Chinese Culinary Institute", "中華廚藝學院"),
        VTC_SCHOOL_SOURCE,
    ),
    (
        "International Culinary Institute",
        ("ICI", "International Culinary Institute", "國際廚藝學院"),
        VTC_SCHOOL_SOURCE,
    ),
    (
        "The University of Hong Kong",
        ("HKU", "University of Hong Kong", "The University of Hong Kong", "香港大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "The Chinese University of Hong Kong",
        ("CUHK", "Chinese University of Hong Kong", "香港中文大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "The Hong Kong University of Science and Technology",
        ("HKUST", "Hong Kong University of Science and Technology", "香港科技大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "The Hong Kong Polytechnic University",
        ("PolyU", "Hong Kong Polytechnic University", "香港理工大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "City University of Hong Kong",
        ("CityU", "City University of Hong Kong", "香港城市大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Hong Kong Baptist University",
        ("HKBU", "Hong Kong Baptist University", "香港浸會大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Lingnan University",
        ("Lingnan University", "嶺南大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "The Education University of Hong Kong",
        ("EdUHK", "Education University of Hong Kong", "香港教育大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Hong Kong Metropolitan University",
        ("HKMU", "Hong Kong Metropolitan University", "The Open University of Hong Kong", "香港都會大學", "香港公開大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Hong Kong Shue Yan University",
        ("HKSYU", "Hong Kong Shue Yan University", "香港樹仁大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "The Hang Seng University of Hong Kong",
        ("HSUHK", "Hang Seng University of Hong Kong", "香港恒生大學"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Saint Francis University",
        ("Saint Francis University", "Caritas Institute of Higher Education", "聖方濟各大學", "明愛專上學院"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Hong Kong Academy for Performing Arts",
        ("HKAPA", "Hong Kong Academy for Performing Arts", "香港演藝學院"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "UOW College Hong Kong",
        ("UOW College Hong Kong", "香港伍倫貢學院"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "HKCT Institute of Higher Education",
        ("HKCT Institute of Higher Education", "港專學院"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Hong Kong College of Technology",
        ("Hong Kong College of Technology", "香港專業進修學校"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Yew Chung College of Early Childhood Education",
        ("YCCECE", "Yew Chung College of Early Childhood Education", "耀中幼教學院"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Gratia Christian College",
        ("Gratia Christian College", "宏恩基督教學院"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
    (
        "Hong Kong Chu Hai College",
        ("Hong Kong Chu Hai College", "Chu Hai College of Higher Education", "香港珠海學院"),
        HK_TERTIARY_SCHOOL_SOURCE,
    ),
)


def normalize_school_name(value: str) -> str:
    text = value.casefold().replace("&", " and ")
    text = re.sub(r"\b(hk|h\.k\.)\b", "hong kong", text)
    return re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", text)


def clean_ai_detail(value: Any, *, max_length: int = 120) -> str:
    if not isinstance(value, str):
        return ""
    cleaned = re.sub(r"\s+", " ", value).strip(" \t\r\n:：-")
    if cleaned.lower() in {"unknown", "not visible", "n/a", "na", "none", "unclear"}:
        return ""
    return cleaned[:max_length]


def curated_hk_school_records() -> list[tuple[str, str]]:
    records: list[tuple[str, str]] = []
    for canonical, aliases, source in CURATED_HK_SCHOOL_RECORDS:
        records.append((canonical, source))
        for alias in aliases:
            records.append((alias, source))
    return records


def official_hk_school_records() -> list[tuple[str, str]]:
    global _hk_school_cache
    timestamp = now().timestamp()
    if _hk_school_cache and timestamp - _hk_school_cache[0] < HK_SCHOOL_CACHE_SECONDS:
        return _hk_school_cache[1]

    records = curated_hk_school_records()
    try:
        with urllib.request.urlopen(OFFICIAL_HK_SCHOOL_CSV_URL, timeout=HK_SCHOOL_LOOKUP_TIMEOUT_SECONDS) as response:
            text = response.read().decode("utf-16")
        reader = csv.DictReader(io.StringIO(text))
        for row in reader:
            for key in ("ENGLISH NAME", "中文名稱"):
                name = clean_ai_detail(row.get(key), max_length=160)
                if name:
                    records.append((name, OFFICIAL_HK_SCHOOL_SOURCE))
    except Exception:
        # Verification remains safe when the official feed is temporarily down:
        # unmatched schools are sent to manual review instead of being approved.
        pass

    deduped: dict[str, tuple[str, str]] = {}
    for name, source in records:
        normalized = normalize_school_name(name)
        if len(normalized) >= 3 and normalized not in deduped:
            deduped[normalized] = (name, source)
    _hk_school_cache = (timestamp, list(deduped.values()))
    return _hk_school_cache[1]


def match_hk_school(school_name: str) -> tuple[bool, str, str]:
    normalized_candidate = normalize_school_name(school_name)
    if len(normalized_candidate) < 3:
        return False, "", ""

    for canonical, aliases, source in CURATED_HK_SCHOOL_RECORDS:
        normalized_values = [normalize_school_name(canonical), *(normalize_school_name(alias) for alias in aliases)]
        if any(normalized_candidate == value for value in normalized_values if value):
            return True, canonical, source
        if len(normalized_candidate) >= 8 and any(
            normalized_candidate in value or value in normalized_candidate
            for value in normalized_values
            if len(value) >= 8
        ):
            return True, canonical, source

    for official_name, source in official_hk_school_records():
        normalized_official = normalize_school_name(official_name)
        if not normalized_official:
            continue
        exact_or_alias = normalized_candidate == normalized_official
        contained_match = (
            len(normalized_candidate) >= 8
            and len(normalized_official) >= 8
            and (normalized_candidate in normalized_official or normalized_official in normalized_candidate)
        )
        if exact_or_alias or contained_match:
            return True, official_name, source
    return False, "", ""


def ai_verification_prompt(student_card: bool) -> str:
    if student_card:
        return (
            "Task: verify an EasyStudy student-card upload. Accept a clear image "
            "or photo of a student ID, school card, university card, or college card when the "
            "image shows an official card layout and at least three evidence "
            "categories are visibly present: (1) institution name/logo area; "
            "(2) portrait/photo area or person-photo placeholder area; (3) student "
            "number, student ID, card-number, barcode, QR-code, or equivalent "
            "ID-field area; and (4) physical card boundaries, plastic card edges, "
            "lanyard badge holder, or another official card presentation. For this "
            "coursework demo, do not reject solely because the image looks like a "
            "clean scan, template, or mock card if it clearly represents a student "
            "card and the evidence categories are present. Judge "
            "only whether the categories are visibly present. Read and return only "
            "the visible student_name and school_name. Never return student ID "
            "numbers, card numbers, QR/barcode content, addresses, dates of birth, "
            "or contact details. Reject "
            "blank images, unrelated photos, generic business cards, bank cards, "
            "screenshots that do not show a card, screen photos that do not show a card, drawings, and non-card "
            "images. If the upload looks like a real student card but one evidence "
            "category is unclear, return needs_retake with confidence 45-69 so a "
            "human admin can review it. Return verified only for clear real student "
            "cards or clear demo student-card images where the student name and "
            "school name are readable. The confidence value must mean likelihood that this is an "
            "acceptable student card image, not confidence in your rejection: "
            "use 0-15 for blank or unrelated images, 0-25 for business/bank/member "
            "cards or obvious non-student cards, 20-40 for screenshots or drawings "
            "that do not clearly show a card, 45-69 for plausible but unclear student "
            "cards, and 70-100 only for acceptable clear student cards. Return only "
            "valid JSON with keys status, confidence, reason, student_name, school_name."
        )
    return (
        "Task: verify an EasyStudy study-room seat upload. Accept only when the "
        "image clearly shows a real library or study-room desk, chair, seat, table, "
        "or study area where a student could sit. Reject selfies, unrelated objects, "
        "screenshots, screen photos, blank images, drawings, generated images, unsafe "
        "images, or photos that are too blurred or cropped to confirm a seat. If "
        "uncertain, choose needs_retake."
    )


def parse_ai_verdict_with_details(content: str) -> tuple[VerificationStatus, int, str, dict[str, str]]:
    cleaned = content.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?", "", cleaned, flags=re.IGNORECASE).strip()
        cleaned = re.sub(r"```$", "", cleaned).strip()
    match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
    if match:
        cleaned = match.group(0)
    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError as err:
        raise RuntimeError("AI verifier returned non-JSON content") from err

    raw_status = str(data.get("status", "")).strip().lower()
    status: VerificationStatus = "verified" if raw_status == "verified" else "needs_retake"
    raw_confidence = data.get("confidence", 0)
    try:
        confidence = int(raw_confidence)
    except (TypeError, ValueError):
        confidence = 0
    confidence = max(0, min(confidence, 100))
    reason = str(data.get("reason") or "No reason provided by AI verifier.").strip()
    details = {
        "student_name": clean_ai_detail(data.get("student_name")),
        "school_name": clean_ai_detail(data.get("school_name")),
    }
    return status, confidence, reason[:500], details


def parse_ai_verdict(content: str) -> tuple[VerificationStatus, int, str]:
    status, confidence, reason, _details = parse_ai_verdict_with_details(content)
    return status, confidence, reason


def parse_report_ai_verdict(content: str) -> tuple[ReportAiVerdict, int, str]:
    cleaned = content.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?", "", cleaned, flags=re.IGNORECASE).strip()
        cleaned = re.sub(r"```$", "", cleaned).strip()
    match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
    if match:
        cleaned = match.group(0)
    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError as err:
        raise RuntimeError("AI report reviewer returned non-JSON content") from err

    raw_verdict = str(data.get("verdict", "")).strip().lower()
    verdict: ReportAiVerdict
    if raw_verdict == "reasonable":
        verdict = "reasonable"
    elif raw_verdict == "unreasonable":
        verdict = "unreasonable"
    else:
        verdict = "manual_review"
    try:
        confidence = int(data.get("confidence", 0))
    except (TypeError, ValueError):
        confidence = 0
    confidence = max(0, min(confidence, 100))
    reason = str(data.get("reason") or "AI review did not provide a reason.").strip()
    return verdict, confidence, reason[:500]


def student_card_details_from_ai(raw_details: dict[str, str]) -> StudentCardDetails:
    student_name = clean_ai_detail(raw_details.get("student_name"))
    school_name = clean_ai_detail(raw_details.get("school_name"))
    school_verified, school_match, source = match_hk_school(school_name)
    return StudentCardDetails(
        student_name=student_name,
        school_name=school_name,
        school_verified=school_verified,
        school_match=school_match,
        school_verification_source=source,
    )


def failed_verification(message: str, confidence: int = 0) -> Verification:
    return Verification(
        verification_id=f"ver_{uuid4().hex[:8]}",
        status="needs_retake",
        confidence=max(0, min(confidence, 100)),
        checked_at=iso(now()),
        message=message,
    )


def pending_manual_review(message: str, confidence: int = 0) -> Verification:
    return Verification(
        verification_id=f"ver_{uuid4().hex[:8]}",
        status="pending",
        confidence=max(0, min(confidence, 100)),
        checked_at=iso(now()),
        message=message,
    )


def harden_student_card_ai_verdict(
    status: VerificationStatus,
    confidence: int,
    reason: str,
    details: StudentCardDetails,
) -> tuple[VerificationStatus, int, str]:
    if status != "verified":
        obvious_rejection_terms = (
            "blank",
            "unrelated",
            "business card",
            "member card",
            "membership",
            "bank card",
            "coffee",
            "not a student",
            "non-student",
            "non-card",
            "generated",
            "mockup",
            "drawing",
            "abstract",
            "pattern",
            "screenshot",
            "screen photo",
            "photo of a screen",
            "does not show a student card",
        )
        normalized_reason = reason.lower()
        if 45 <= confidence < STUDENT_CARD_AI_MIN_CONFIDENCE and not any(
            term in normalized_reason for term in obvious_rejection_terms
        ):
            return (
                "pending",
                confidence,
                "AI could not approve automatically, so this student card has been sent for manual review.",
            )
        return status, confidence, reason
    if confidence < STUDENT_CARD_AI_MIN_CONFIDENCE:
        return (
            "pending",
            confidence,
            "Student-card evidence needs manual review before approval.",
        )
    if not details.student_name or not details.school_name:
        return (
            "pending",
            confidence,
            "Student name or school name could not be read clearly, so this upload has been sent for manual review.",
        )
    if not details.school_verified:
        return (
            "pending",
            confidence,
            "School name could not be matched against official Hong Kong school records, so this upload has been sent for manual review.",
        )
    return status, confidence, reason


def is_coding_plan_key(api_key: str | None = None) -> bool:
    return (api_key if api_key is not None else DASHSCOPE_API_KEY).strip().startswith("sk-sp-")


def redact_secret_text(text: str) -> str:
    return re.sub(r"sk-[A-Za-z0-9_-]+", "[redacted]", text)


def validate_dashscope_runtime_config() -> None:
    if not DASHSCOPE_API_KEY:
        raise RuntimeError("DashScope API key is not configured")
    if not is_coding_plan_key():
        return
    if not DASHSCOPE_ALLOW_CODING_PLAN:
        raise RuntimeError(
            "Configured DashScope key is a Coding Plan sk-sp key. Alibaba Cloud documents "
            "Coding Plan keys for interactive coding tools, not production application "
            "backends. Use a Model Studio workspace/pay-as-you-go API key for EasyStudy AI verification."
        )
    if DASHSCOPE_BASE_URL.rstrip("/") != CODING_PLAN_COMPAT_BASE_URL:
        raise RuntimeError(
            "Coding Plan sk-sp keys must use "
            f"{CODING_PLAN_COMPAT_BASE_URL}; current DASHSCOPE_BASE_URL is {DASHSCOPE_BASE_URL}."
        )
    if DASHSCOPE_VISION_MODEL not in CODING_PLAN_VISION_MODELS:
        supported = ", ".join(sorted(CODING_PLAN_VISION_MODELS))
        raise RuntimeError(
            f"Coding Plan requires an exact supported vision model name. "
            f"Set DASHSCOPE_VISION_MODEL to one of: {supported}."
        )


def verify_image_with_dashscope(
    image_base64: str,
    image_mime_type: str | None,
    *,
    student_card: bool = False,
) -> Verification:
    validate_dashscope_runtime_config()

    endpoint = f"{DASHSCOPE_BASE_URL}/chat/completions"
    payload = {
        "model": DASHSCOPE_VISION_MODEL,
        "messages": [
            {
                "role": "system",
                "content": AI_VERIFIER_SYSTEM_PROMPT,
            },
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": ai_verification_prompt(student_card)},
                    {"type": "image_url", "image_url": {"url": image_data_url(image_base64, image_mime_type)}},
                ],
            }
        ],
        "temperature": 0.01,
        "max_tokens": 260,
    }
    try:
        response = httpx.post(
            endpoint,
            headers={
                "Authorization": f"Bearer {DASHSCOPE_API_KEY}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=DASHSCOPE_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
    except httpx.HTTPStatusError as err:
        body = redact_secret_text(err.response.text[:600])
        raise RuntimeError(
            f"DashScope AI verification request failed with HTTP {err.response.status_code}: {body}"
        ) from err
    except httpx.HTTPError as err:
        raise RuntimeError(f"DashScope AI verification request failed: {err}") from err

    data = response.json()
    content = first_text(
        data.get("choices", [{}])[0].get("message", {}).get("content")
        if data.get("choices")
        else None
    )
    if not content:
        raise RuntimeError("DashScope AI verification returned no content")
    status, confidence, reason, raw_details = parse_ai_verdict_with_details(content)
    details: StudentCardDetails | None = None
    if student_card:
        details = student_card_details_from_ai(raw_details)
        status, confidence, reason = harden_student_card_ai_verdict(status, confidence, reason, details)
    return Verification(
        verification_id=f"ver_{uuid4().hex[:8]}",
        status=status,
        confidence=confidence,
        checked_at=iso(now()),
        message=f"AI verification via {DASHSCOPE_VISION_MODEL}: {reason}",
        details=details,
    )


def handover_report_prompt(reason: str, handover: HandoverRecord) -> str:
    return (
        "Task: review an EasyStudy seat-handover report with image evidence. "
        "The reporter claims: "
        f"{reason.strip()[:500]}\n"
        "Context: this is a study-room seat handover. The evidence should plausibly "
        f"show the onsite situation for seat {handover.seat_number}, such as the seat "
        "number, desk/seat area, no-show situation, blocked handover, wrong occupant, "
        "or other visible scene supporting the text claim. Do not identify faces, "
        "do not infer private identity, and do not extract personal data. Return "
        "reasonable only when the image and text together reasonably support the "
        "claim. Return manual_review when the image is plausible but unclear or "
        "missing a seat number. Return unreasonable for blank, unrelated, fake, "
        "unsafe, or clearly irrelevant images. Return only valid JSON with exactly "
        "these keys: verdict, confidence, reason. verdict must be reasonable, "
        "unreasonable, or manual_review; confidence must be an integer 0-100; "
        "reason must be one short safe sentence."
    )


def verify_report_with_dashscope(
    image_base64: str,
    image_mime_type: str | None,
    *,
    reason: str,
    handover: HandoverRecord,
) -> tuple[ReportAiVerdict, int, str]:
    validate_dashscope_runtime_config()
    endpoint = f"{DASHSCOPE_BASE_URL}/chat/completions"
    payload = {
        "model": DASHSCOPE_VISION_MODEL,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are EasyStudy's complaint evidence reviewer. Review only "
                    "whether the report evidence plausibly supports the handover "
                    "complaint. Be conservative with penalties and prefer "
                    "manual_review when evidence is unclear."
                ),
            },
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": handover_report_prompt(reason, handover)},
                    {"type": "image_url", "image_url": {"url": image_data_url(image_base64, image_mime_type)}},
                ],
            },
        ],
        "temperature": 0.01,
        "max_tokens": 220,
    }
    try:
        response = httpx.post(
            endpoint,
            headers={
                "Authorization": f"Bearer {DASHSCOPE_API_KEY}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=DASHSCOPE_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
    except httpx.HTTPStatusError as err:
        body = redact_secret_text(err.response.text[:600])
        raise RuntimeError(
            f"DashScope AI report review failed with HTTP {err.response.status_code}: {body}"
        ) from err
    except httpx.HTTPError as err:
        raise RuntimeError(f"DashScope AI report review failed: {err}") from err

    data = response.json()
    content = first_text(
        data.get("choices", [{}])[0].get("message", {}).get("content")
        if data.get("choices")
        else None
    )
    if not content:
        raise RuntimeError("DashScope AI report review returned no content")
    return parse_report_ai_verdict(content)


def review_handover_report_evidence(
    request: HandoverReportRequest,
    handover: HandoverRecord,
) -> tuple[ReportAiVerdict, int, str, ReportEvidenceStatus, str, str, int, bool, AdminCaseStatus]:
    if not request.image_base64:
        raise HTTPException(status_code=422, detail="Report requires image evidence")

    evidence_base64, evidence_mime_type, _data_url = normalized_image_payload(
        request.image_base64,
        request.image_mime_type,
    )
    if (
        request.demo
        and {request.reporter_user_id, request.reported_user_id} == SCRIPTED_DEMO_USER_IDS
    ):
        if request.reporter_user_id == SCRIPTED_DEMO_OWNER_ID and request.reported_user_id == SCRIPTED_DEMO_STUDENT_ID:
            return (
                "reasonable",
                92,
                "Demo AI: 原用戶已提供現場座位證據，接位用戶在約定時間後仍未到場，舉報成立。",
                "accepted",
                evidence_base64,
                evidence_mime_type,
                -20,
                True,
                "open",
            )
        return (
            "unreasonable",
            34,
            "Demo AI: 說明或圖片與座位交接證據關聯不足，舉報不成立。",
            "rejected",
            evidence_base64,
            evidence_mime_type,
            0,
            False,
            "rejected",
        )
    verdict: ReportAiVerdict = "manual_review"
    confidence = 0
    reason = "AI report review is not configured. The report has been sent for manual review."
    if DASHSCOPE_API_KEY:
        try:
            verdict, confidence, reason = verify_report_with_dashscope(
                evidence_base64,
                evidence_mime_type,
                reason=request.reason,
                handover=handover,
            )
        except Exception as err:
            verdict = "manual_review"
            confidence = 0
            reason = f"AI report review is temporarily unavailable: {err}"

    if verdict == "reasonable" and confidence >= 80:
        return verdict, confidence, reason, "accepted", evidence_base64, evidence_mime_type, -20, True, "open"
    if verdict == "reasonable" and confidence >= 50:
        return verdict, confidence, reason, "manual_review", evidence_base64, evidence_mime_type, 0, False, "reviewing"
    if verdict == "unreasonable" or confidence < 50:
        return verdict, confidence, reason, "rejected", evidence_base64, evidence_mime_type, 0, False, "rejected"
    return verdict, confidence, reason, "manual_review", evidence_base64, evidence_mime_type, 0, False, "reviewing"


def trusted_local_student_card_verification(local_verification: LocalVerificationRequest) -> Verification:
    reason = local_verification.reason.strip() or "No reason provided."
    engine = local_verification.engine.strip().lower()
    if (
        local_verification.status == "verified"
        and engine == "android-aicore"
        and local_verification.confidence >= STUDENT_CARD_LOCAL_MIN_CONFIDENCE
    ):
        return Verification(
            verification_id=f"ver_{uuid4().hex[:8]}",
            status="verified",
            confidence=local_verification.confidence,
            checked_at=local_verification.checked_at or iso(now()),
            message=f"On-device student-card verification via {local_verification.engine}: {reason}",
        )
    return failed_verification(
        "Student-card verification requires a clear full card photo with school, portrait, and student ID evidence.",
        confidence=local_verification.confidence,
    )


def verification_from_request(
    local_verification: LocalVerificationRequest | None,
    photo_hint: str | None,
    student_card: bool = False,
    image_base64: str | None = None,
    image_mime_type: str | None = None,
) -> Verification:
    if student_card:
        if not image_base64:
            return failed_verification("Student-card verification requires an uploaded image.")
        image_data_url(image_base64, image_mime_type)

        if image_base64 and DASHSCOPE_API_KEY:
            try:
                return verify_image_with_dashscope(image_base64, image_mime_type, student_card=True)
            except HTTPException:
                raise
            except Exception as err:
                return pending_manual_review(
                    "AI student-card verification is temporarily unavailable. The upload has been sent for manual review.",
                )

        if ALLOW_LOCAL_STUDENT_CARD_VERIFICATION and local_verification and local_verification.status != "unsupported":
            return trusted_local_student_card_verification(local_verification)

        return pending_manual_review(
            "Backend AI student-card verification is not configured. The upload has been sent for manual review.",
        )

    if DASHSCOPE_REQUIRE_AI and not image_base64:
        return Verification(
            verification_id=f"ver_{uuid4().hex[:8]}",
            status="needs_retake",
            confidence=0,
            checked_at=iso(now()),
            message="AI verification requires an image payload.",
        )

    if image_base64 and DASHSCOPE_API_KEY:
        try:
            return verify_image_with_dashscope(image_base64, image_mime_type, student_card=student_card)
        except HTTPException:
            raise
        except Exception as err:
            if DASHSCOPE_REQUIRE_AI:
                return Verification(
                    verification_id=f"ver_{uuid4().hex[:8]}",
                    status="needs_retake",
                    confidence=0,
                    checked_at=iso(now()),
                    message=f"AI verification unavailable: {err}",
                )

    if not local_verification or local_verification.status == "unsupported":
        return make_verification(photo_hint, student_card=student_card)

    status: VerificationStatus = "verified" if local_verification.status == "verified" else "needs_retake"
    reason = local_verification.reason.strip() or "No reason provided."
    return Verification(
        verification_id=f"ver_{uuid4().hex[:8]}",
        status=status,
        confidence=local_verification.confidence,
        checked_at=local_verification.checked_at or iso(now()),
        message=f"On-device verification via {local_verification.engine}: {reason}",
    )


def encode_firestore_value(value: Any) -> dict[str, Any]:
    if value is None:
        return {"nullValue": None}
    if isinstance(value, bool):
        return {"booleanValue": value}
    if isinstance(value, int) and not isinstance(value, bool):
        return {"integerValue": str(value)}
    if isinstance(value, float):
        return {"doubleValue": value}
    if isinstance(value, list):
        return {"arrayValue": {"values": [encode_firestore_value(item) for item in value]}}
    if isinstance(value, dict):
        return {"mapValue": {"fields": {key: encode_firestore_value(item) for key, item in value.items()}}}
    return {"stringValue": str(value)}


def decode_firestore_value(value: dict[str, Any]) -> Any:
    if "nullValue" in value:
        return None
    if "booleanValue" in value:
        return value["booleanValue"]
    if "integerValue" in value:
        return int(value["integerValue"])
    if "doubleValue" in value:
        return float(value["doubleValue"])
    if "stringValue" in value:
        return value["stringValue"]
    if "timestampValue" in value:
        return value["timestampValue"]
    if "arrayValue" in value:
        return [decode_firestore_value(item) for item in value.get("arrayValue", {}).get("values", [])]
    if "mapValue" in value:
        return {
            key: decode_firestore_value(item)
            for key, item in value.get("mapValue", {}).get("fields", {}).items()
        }
    return None


class RestFirestoreDocument:
    def __init__(
        self,
        project_id: str,
        collection_name: str,
        document_name: str,
        refresh_token: str,
    ) -> None:
        self._refresh_token = refresh_token
        self._access_token: str | None = None
        self._base_url = (
            "https://firestore.googleapis.com/v1/projects/"
            f"{urllib.parse.quote(project_id, safe='')}/databases/(default)/documents/"
            f"{urllib.parse.quote(collection_name, safe='')}/{urllib.parse.quote(document_name, safe='')}"
        )

    def _request(self, method: str, url: str, body: dict[str, Any] | None = None) -> dict[str, Any] | None:
        self._ensure_token()
        payload = json.dumps(body).encode() if body is not None else None
        request = urllib.request.Request(
            url,
            data=payload,
            method=method,
            headers={
                "Authorization": f"Bearer {self._access_token}",
                "Content-Type": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                response_body = response.read().decode()
                return json.loads(response_body) if response_body else None
        except urllib.error.HTTPError as err:
            if err.code == 404 and method == "GET":
                return None
            detail = err.read().decode()
            raise RuntimeError(f"Firestore REST {method} failed: {err.code} {detail}") from err

    def _ensure_token(self) -> None:
        if self._access_token:
            return
        if not FIREBASE_CLI_CLIENT_ID or not FIREBASE_CLI_CLIENT_SECRET:
            raise RuntimeError("FIREBASE_CLIENT_ID and FIREBASE_CLIENT_SECRET are required for Firebase CLI storage mode")
        payload = urllib.parse.urlencode(
            {
                "refresh_token": self._refresh_token,
                "client_id": FIREBASE_CLI_CLIENT_ID,
                "client_secret": FIREBASE_CLI_CLIENT_SECRET,
                "grant_type": "refresh_token",
                "scope": " ".join(FIRESTORE_SCOPES),
            }
        ).encode()
        request = urllib.request.Request(
            GOOGLE_TOKEN_URL,
            data=payload,
            method="POST",
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        with urllib.request.urlopen(request, timeout=30) as response:
            token_data = json.loads(response.read().decode())
        self._access_token = token_data["access_token"]

    def get(self) -> dict[str, Any] | None:
        document = self._request("GET", self._base_url)
        if not document:
            return None
        return {
            key: decode_firestore_value(item)
            for key, item in document.get("fields", {}).items()
        }

    def set(self, data: dict[str, Any]) -> None:
        fields = {key: encode_firestore_value(item) for key, item in data.items()}
        self._request("PATCH", self._base_url, {"fields": fields})

    def delete(self) -> None:
        try:
            self._request("DELETE", self._base_url)
        except RuntimeError as err:
            if " 404 " not in str(err):
                raise


def safe_mysql_identifier(value: str, *, fallback: str) -> str:
    candidate = (value or fallback).strip()
    if not re.fullmatch(r"[A-Za-z0-9_]+", candidate):
        raise ValueError(f"Invalid MySQL identifier: {candidate!r}")
    return candidate


def mysql_config_from_env() -> dict[str, Any] | None:
    if MYSQL_DATABASE_URL:
        parsed = urllib.parse.urlparse(MYSQL_DATABASE_URL)
        if parsed.scheme in {"mysql", "mysql+pymysql"}:
            return {
                "host": parsed.hostname or MYSQL_HOST,
                "port": parsed.port or MYSQL_PORT,
                "user": urllib.parse.unquote(parsed.username or MYSQL_USER),
                "password": urllib.parse.unquote(parsed.password or MYSQL_PASSWORD),
                "database": (parsed.path or f"/{MYSQL_DATABASE}").lstrip("/") or MYSQL_DATABASE,
            }
        if STORAGE_BACKEND != "mysql":
            return None
    if STORAGE_BACKEND != "mysql":
        return None
    return {
        "host": MYSQL_HOST,
        "port": MYSQL_PORT,
        "user": MYSQL_USER,
        "password": MYSQL_PASSWORD,
        "database": MYSQL_DATABASE,
    }


class MySQLStateDocument:
    def __init__(self, config: dict[str, Any], table_name: str, document_name: str) -> None:
        self._config = config
        self._table = safe_mysql_identifier(table_name, fallback="easystudy_state_documents")
        self._document_name = document_name or "state"
        self._ensure_table()

    def _connect(self) -> Any:
        try:
            import pymysql
            import pymysql.cursors
        except ImportError as err:
            raise RuntimeError("PyMySQL is required for EASYSTUDY_STORAGE_BACKEND=mysql") from err

        return pymysql.connect(
            host=self._config["host"],
            port=int(self._config["port"]),
            user=self._config["user"],
            password=self._config["password"],
            database=self._config["database"],
            charset="utf8mb4",
            autocommit=True,
            connect_timeout=MYSQL_CONNECT_TIMEOUT_SECONDS,
            cursorclass=pymysql.cursors.DictCursor,
        )

    def _ensure_table(self) -> None:
        sql = f"""
        CREATE TABLE IF NOT EXISTS `{self._table}` (
          document_name VARCHAR(128) NOT NULL PRIMARY KEY,
          payload JSON NOT NULL,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """
        with self._connect() as connection:
            with connection.cursor() as cursor:
                cursor.execute(sql)

    def get(self) -> dict[str, Any] | None:
        with self._connect() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    f"SELECT payload FROM `{self._table}` WHERE document_name = %s",
                    (self._document_name,),
                )
                row = cursor.fetchone()
        if not row:
            return None
        payload = row.get("payload")
        if isinstance(payload, (bytes, bytearray)):
            payload = payload.decode("utf-8")
        if isinstance(payload, str):
            return json.loads(payload)
        if isinstance(payload, dict):
            return payload
        return None

    def set(self, data: dict[str, Any]) -> None:
        payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        with self._connect() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    f"""
                    INSERT INTO `{self._table}` (document_name, payload)
                    VALUES (%s, %s)
                    ON DUPLICATE KEY UPDATE
                      payload = VALUES(payload),
                      updated_at = CURRENT_TIMESTAMP
                    """,
                    (self._document_name, payload),
                )

    def delete(self) -> None:
        with self._connect() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    f"DELETE FROM `{self._table}` WHERE document_name = %s",
                    (self._document_name,),
                )


class StateStore:
    def __init__(self) -> None:
        self.backend: Literal["firestore", "local_json", "mysql"] = "local_json"
        self._doc = None
        mysql_config = mysql_config_from_env()
        if STORAGE_BACKEND == "mysql" or mysql_config:
            self._doc = self._mysql_doc(mysql_config)
            if self._doc:
                self.backend = "mysql"
                return

        credential_path = os.getenv("FIREBASE_CREDENTIALS") or os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
        project_id = os.getenv("FIREBASE_PROJECT_ID")
        collection_name = os.getenv("FIREBASE_STATE_COLLECTION", "easystudy_demo")
        document_name = os.getenv("FIREBASE_STATE_DOCUMENT", "state")
        if credential_path and Path(credential_path).exists():
            self._doc = self._credential_file_firestore_doc(
                credential_path,
                project_id,
                collection_name,
                document_name,
            )
            if self._doc:
                self.backend = "firestore"
                return

        if os.getenv("FIREBASE_AUTH_MODE") == "cli" and project_id:
            self._doc = self._cli_firestore_doc(project_id, collection_name, document_name)
            if self._doc:
                self.backend = "firestore"

    def _mysql_doc(self, config: dict[str, Any] | None) -> MySQLStateDocument | None:
        if not config:
            return None
        try:
            return MySQLStateDocument(config, MYSQL_STATE_TABLE, MYSQL_STATE_DOCUMENT)
        except Exception as err:
            print(f"EasyStudy MySQL storage unavailable, falling back to local_json: {err}", file=sys.stderr)
            return None

    def _cli_firestore_doc(self, project_id: str, collection_name: str, document_name: str) -> Any | None:
        try:
            completed = subprocess.run(
                ["firebase", "login:list", "--json"],
                capture_output=True,
                check=True,
                text=True,
                timeout=30,
            )
            raw = completed.stdout.strip()
            raw = raw[raw.find("{") :] if "{" in raw else raw
            accounts = json.loads(raw).get("result", [])
            if not FIREBASE_CLI_CLIENT_ID or not FIREBASE_CLI_CLIENT_SECRET:
                return None
            refresh_token = next(
                (
                    account.get("tokens", {}).get("refresh_token")
                    for account in accounts
                    if account.get("tokens", {}).get("refresh_token")
                ),
                None,
            )
            if not refresh_token:
                return None
            return RestFirestoreDocument(project_id, collection_name, document_name, refresh_token)
        except Exception:
            return None

    def _credential_file_firestore_doc(
        self,
        credential_path: str,
        project_id: str | None,
        collection_name: str,
        document_name: str,
    ) -> Any | None:
        path = Path(credential_path)
        try:
            credential_data = json.loads(path.read_text())
        except Exception:
            return None

        if credential_data.get("type") == "service_account":
            try:
                import firebase_admin
                from firebase_admin import credentials, firestore

                if not firebase_admin._apps:
                    cred = credentials.Certificate(str(path))
                    firebase_admin.initialize_app(cred, {"projectId": project_id} if project_id else None)
                return firestore.client().collection(collection_name).document(document_name)
            except Exception:
                return None

        if credential_data.get("type") == "authorized_user" and project_id:
            try:
                from google.cloud import firestore as cloud_firestore
                from google.oauth2.credentials import Credentials as OAuthCredentials

                user_credentials = OAuthCredentials.from_authorized_user_info(credential_data, FIRESTORE_SCOPES)
                client = cloud_firestore.Client(project=project_id, credentials=user_credentials)
                return client.collection(collection_name).document(document_name)
            except Exception:
                return None

        return None

    def load(self) -> dict[str, Any] | None:
        if self._doc:
            try:
                if isinstance(self._doc, RestFirestoreDocument):
                    return self._doc.get()
                if isinstance(self._doc, MySQLStateDocument):
                    return self._doc.get()
                snap = self._doc.get()
                return snap.to_dict() if snap.exists else None
            except Exception:
                self._doc = None
                self.backend = "local_json"
        if DATA_FILE.exists():
            return json.loads(DATA_FILE.read_text())
        return None

    def save(self, data: dict[str, Any]) -> None:
        if self._doc:
            try:
                self._doc.set(data)
                return
            except Exception:
                self._doc = None
                self.backend = "local_json"
        DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
        DATA_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2))

    def clear(self) -> None:
        if self._doc:
            self._doc.delete()
            return
        if DATA_FILE.exists():
            DATA_FILE.unlink()


store = StateStore()
tokens: dict[str, str] = {}
human_challenges: dict[str, dict[str, Any]] = {}
human_verification_tokens: dict[str, dict[str, Any]] = {}
email_codes: dict[str, dict[str, Any]] = {}
email_verification_tokens: dict[str, dict[str, Any]] = {}
users: dict[str, User] = {}
password_hashes: dict[str, str] = {}
seat_sessions: dict[str, SeatSession] = {}
release_offers: dict[str, ReleaseOffer] = {}
availability_reports: list[AvailabilityReport] = []
notifications: list[Notification] = []
handover_records: dict[str, HandoverRecord] = {}
user_reports: list[UserReport] = []
appeals: list[Appeal] = []
student_verification_reviews: list[StudentVerificationReview] = []
demo_robot = DemoRobotSettings()


def load_state() -> None:
    global users, password_hashes, seat_sessions, release_offers
    global availability_reports, notifications, handover_records, user_reports, appeals, student_verification_reviews
    global demo_robot
    raw = store.load()
    if not raw or raw.get("schema_version") != SCHEMA_VERSION:
        users = {}
        password_hashes = {}
        seat_sessions = {}
        release_offers = {}
        availability_reports = []
        notifications = []
        handover_records = {}
        user_reports = []
        appeals = []
        student_verification_reviews = []
        demo_robot = DemoRobotSettings()
        return
    users = {key: User(**value) for key, value in raw.get("users", {}).items()}
    password_hashes = dict(raw.get("password_hashes", {}))
    seat_sessions = {key: SeatSession(**value) for key, value in raw.get("seat_sessions", {}).items()}
    release_offers = {key: ReleaseOffer(**value) for key, value in raw.get("release_offers", {}).items()}
    availability_reports = [AvailabilityReport(**value) for value in raw.get("availability_reports", [])]
    notifications = [Notification(**value) for value in raw.get("notifications", [])]
    handover_records = {key: HandoverRecord(**value) for key, value in raw.get("handover_records", {}).items()}
    user_reports = [UserReport(**value) for value in raw.get("user_reports", [])]
    appeals = [Appeal(**value) for value in raw.get("appeals", [])]
    student_verification_reviews = [
        StudentVerificationReview(**value) for value in raw.get("student_verification_reviews", [])
    ]
    demo_robot = DemoRobotSettings(**raw.get("demo_robot", {}))


def save_state() -> None:
    store.save(
        {
            "schema_version": SCHEMA_VERSION,
            "users": {key: value.model_dump() for key, value in users.items()},
            "password_hashes": password_hashes,
            "seat_sessions": {key: value.model_dump() for key, value in seat_sessions.items()},
            "release_offers": {key: value.model_dump() for key, value in release_offers.items()},
            "availability_reports": [item.model_dump() for item in availability_reports],
            "notifications": [item.model_dump() for item in notifications],
            "handover_records": {key: value.model_dump() for key, value in handover_records.items()},
            "user_reports": [item.model_dump() for item in user_reports],
            "appeals": [item.model_dump() for item in appeals],
            "student_verification_reviews": [item.model_dump() for item in student_verification_reviews],
            "demo_robot": demo_robot.model_dump(),
            "updated_at": iso(now()),
        }
    )


def require_room(room_id: str) -> RoomCatalogItem:
    room_item = ROOM_BY_ID.get(room_id)
    if not room_item:
        raise HTTPException(status_code=404, detail="Room not found")
    return room_item


def require_user(user_id: str, allow_blocked: bool = False) -> User:
    user = users.get(user_id)
    if not user:
        raise HTTPException(status_code=401, detail="Please register or log in first")
    if user.status == "blocked" and not allow_blocked:
        raise HTTPException(status_code=403, detail="Account is blocked. Please submit an appeal.")
    return user


def hk_local_datetime(local_date: date, hour: int, minute: int = 0) -> datetime:
    return datetime.combine(local_date, time(hour, minute), tzinfo=HK_TZ)


def is_2026_hk_public_holiday(local_date: date) -> bool:
    return local_date in HK_GENERAL_HOLIDAYS_2026


def is_sunday_or_public_holiday(local_date: date) -> bool:
    return local_date.weekday() == 6 or is_2026_hk_public_holiday(local_date)


def study_room_opening_period(local_date: date) -> OpeningPeriod:
    if date(local_date.year, 3, 1) <= local_date <= date(local_date.year, 5, 7):
        return "exam_priority"
    if date(local_date.year, 5, 8) <= local_date <= date(local_date.year, 5, 31):
        return "exam_fcfs"
    return "normal"


def apply_study_room_early_close(local_date: date, intervals: list[tuple[datetime, datetime]]) -> list[tuple[datetime, datetime]]:
    if local_date not in STUDY_ROOM_1700_CLOSE_DATES:
        return intervals
    close_at = hk_local_datetime(local_date, 17, 0)
    return [(start, min(end, close_at)) for start, end in intervals if start < min(end, close_at)]


def study_room_intervals_for_date(room_id: str, local_date: date) -> list[tuple[datetime, datetime]]:
    if local_date in STUDY_ROOM_FULL_DAY_CLOSED_DATES:
        return []

    period = study_room_opening_period(local_date)
    public_or_sunday = is_sunday_or_public_holiday(local_date)
    weekday = local_date.weekday()

    if period == "exam_priority":
        evening_close = (21, 30) if public_or_sunday or weekday == 5 else (22, 0)
        return apply_study_room_early_close(
            local_date,
            [
                (hk_local_datetime(local_date, 8, 0), hk_local_datetime(local_date, 12, 30)),
                (hk_local_datetime(local_date, 12, 45), hk_local_datetime(local_date, 17, 15)),
                (hk_local_datetime(local_date, 17, 30), hk_local_datetime(local_date, *evening_close)),
            ],
        )

    if period == "exam_fcfs":
        close_time = (21, 30) if public_or_sunday or weekday == 5 else (22, 0)
        return apply_study_room_early_close(
            local_date,
            [(hk_local_datetime(local_date, 8, 0), hk_local_datetime(local_date, *close_time))],
        )

    if room_id in SMALL_LIBRARY_STUDY_ROOM_IDS:
        if weekday == 3:
            return []
        if public_or_sunday or weekday == 5:
            intervals = [(hk_local_datetime(local_date, 10, 0), hk_local_datetime(local_date, 17, 0))]
        else:
            intervals = [(hk_local_datetime(local_date, 10, 0), hk_local_datetime(local_date, 22, 0))]
        return apply_study_room_early_close(local_date, intervals)

    if public_or_sunday:
        intervals = [(hk_local_datetime(local_date, 9, 0), hk_local_datetime(local_date, 17, 0))]
    elif weekday == 5:
        intervals = [(hk_local_datetime(local_date, 9, 0), hk_local_datetime(local_date, 20, 0))]
    elif room_id in MONDAY_LATE_STUDY_ROOM_IDS and weekday == 0:
        intervals = [(hk_local_datetime(local_date, 12, 0), hk_local_datetime(local_date, 22, 0))]
    elif room_id in THURSDAY_LATE_STUDY_ROOM_IDS and weekday == 3:
        intervals = [(hk_local_datetime(local_date, 12, 0), hk_local_datetime(local_date, 22, 0))]
    else:
        intervals = [(hk_local_datetime(local_date, 9, 0), hk_local_datetime(local_date, 22, 0))]
    return apply_study_room_early_close(local_date, intervals)


def opening_interval_payload(interval: tuple[datetime, datetime]) -> dict[str, str]:
    start, end = interval
    return {"start": start.strftime("%H:%M"), "end": end.strftime("%H:%M")}


def format_hk_opening_at(value: datetime | None) -> str:
    if not value:
        return ""
    local = value.astimezone(HK_TZ)
    return local.strftime("%m月%d日 %H:%M")


def study_room_open_status(room_id: str, current: datetime | None = None) -> dict[str, Any]:
    require_room(room_id)
    current_hk = (current or now()).astimezone(HK_TZ)
    today = current_hk.date()
    intervals = study_room_intervals_for_date(room_id, today)
    active_interval = next((item for item in intervals if item[0] <= current_hk < item[1]), None)
    next_open: datetime | None = None
    for offset in range(0, 370):
        candidate_date = today + timedelta(days=offset)
        for start, _end in study_room_intervals_for_date(room_id, candidate_date):
            if start > current_hk:
                next_open = start
                break
        if next_open:
            break

    if active_interval:
        status: OpeningStatus = "open"
        message = f"自修室現正開放至 {active_interval[1].strftime('%H:%M')}。"
    elif next_open and next_open.date() == today and intervals and current_hk > intervals[0][0]:
        status = "between_sessions"
        message = f"自修室暫停操作，請於 {next_open.strftime('%H:%M')} 後再登記、釋出或交接座位。"
    elif next_open:
        status = "closed"
        message = f"自修室現時未開放，請於 {format_hk_opening_at(next_open)} 後再登記、釋出或交接座位。"
    else:
        status = "closed"
        message = "自修室現時未開放，請留意香港公共圖書館最新公布。"

    return {
        "is_open": bool(active_interval),
        "status": status,
        "period": study_room_opening_period(today),
        "timezone": "Asia/Hong_Kong",
        "current_time": current_hk.replace(microsecond=0).isoformat(),
        "today_intervals": [opening_interval_payload(item) for item in intervals],
        "closes_at": active_interval[1].replace(microsecond=0).isoformat() if active_interval else None,
        "next_open_at": next_open.replace(microsecond=0).isoformat() if next_open else None,
        "message": message,
    }


def study_room_opening_hours_label(opening_status: dict[str, Any]) -> str:
    intervals = opening_status.get("today_intervals") or []
    if not intervals:
        return "今日休息"
    return "今日 " + "、".join(f"{item['start']}-{item['end']}" for item in intervals)


def require_room_open(room_id: str, action_label: str) -> dict[str, Any]:
    status = study_room_open_status(room_id)
    if DISABLE_OPENING_HOURS_FOR_TESTING:
        return status
    if not status["is_open"]:
        raise HTTPException(status_code=409, detail=f"{action_label}暫停：{status['message']}")
    return status


def release_time_allows_handover(room_id: str, expected_release_at: datetime) -> bool:
    if DISABLE_OPENING_HOURS_FOR_TESTING:
        return True
    expected_hk = expected_release_at.astimezone(HK_TZ)
    latest_handover_hk = (expected_release_at + timedelta(minutes=RELEASE_CLOSE_BUFFER_MINUTES)).astimezone(HK_TZ)
    if expected_hk.date() != latest_handover_hk.date():
        return False
    return any(
        start <= expected_hk and latest_handover_hk <= end
        for start, end in study_room_intervals_for_date(room_id, expected_hk.date())
    )


def current_open_release_deadline(room_id: str, current: datetime) -> datetime | None:
    """Return the latest release time while keeping 30 minutes before closing."""
    current_hk = current.astimezone(HK_TZ)
    for start, end in study_room_intervals_for_date(room_id, current_hk.date()):
        if start <= current_hk <= end:
            return (end - timedelta(minutes=RELEASE_CLOSE_BUFFER_MINUTES)).astimezone(timezone.utc)
    return None


def user_is_admin(user: User) -> bool:
    return user.user_id in ADMIN_USER_IDS or user.email.lower() in ADMIN_EMAILS


def require_admin_user(admin_user_id: str) -> User:
    user = require_user(admin_user_id, allow_blocked=True)
    if not user_is_admin(user):
        raise HTTPException(status_code=403, detail="Admin permission is required")
    return user


def find_user_by_email(email: str) -> User | None:
    normalized = email.strip().lower()
    return next((item for item in users.values() if item.email.lower() == normalized), None)


def is_scripted_demo_user_id(user_id: str | None) -> bool:
    return bool(user_id and user_id in SCRIPTED_DEMO_USER_IDS)


def is_scripted_demo_user(user: User | None) -> bool:
    return bool(user and user.user_id in SCRIPTED_DEMO_USER_IDS)


def demo_mode_allowed(user: User | None, demo: bool) -> bool:
    return bool(demo and is_scripted_demo_user(user))


def scripted_demo_room() -> RoomCatalogItem:
    return require_room(SCRIPTED_DEMO_ROOM_ID)


def clear_scripted_demo_flow() -> None:
    global availability_reports, notifications, user_reports, appeals, student_verification_reviews

    scripted_release_ids = {
        release_id
        for release_id, release in release_offers.items()
        if release_id.startswith("scripted_demo_")
        or release.occupant_user_id in SCRIPTED_DEMO_USER_IDS
        or (release.accepted_user_id in SCRIPTED_DEMO_USER_IDS if release.accepted_user_id else False)
    }
    scripted_session_ids = {
        session_id
        for session_id, session in seat_sessions.items()
        if session_id.startswith("scripted_demo_") or session.user_id in SCRIPTED_DEMO_USER_IDS
    }
    scripted_handover_ids = {
        handover_id
        for handover_id, handover in handover_records.items()
        if handover_id.startswith("scripted_demo_")
        or handover.release_id in scripted_release_ids
        or handover.from_user_id in SCRIPTED_DEMO_USER_IDS
        or handover.to_user_id in SCRIPTED_DEMO_USER_IDS
    }

    for session_id in scripted_session_ids:
        seat_sessions.pop(session_id, None)
    for release_id in scripted_release_ids:
        release_offers.pop(release_id, None)
    for handover_id in scripted_handover_ids:
        handover_records.pop(handover_id, None)

    notifications = [item for item in notifications if item.user_id not in SCRIPTED_DEMO_USER_IDS]
    availability_reports = [item for item in availability_reports if item.user_id not in SCRIPTED_DEMO_USER_IDS]
    user_reports = [
        item
        for item in user_reports
        if item.reporter_user_id not in SCRIPTED_DEMO_USER_IDS and item.reported_user_id not in SCRIPTED_DEMO_USER_IDS
    ]
    appeals = [item for item in appeals if item.user_id not in SCRIPTED_DEMO_USER_IDS]
    student_verification_reviews = [item for item in student_verification_reviews if item.user_id not in SCRIPTED_DEMO_USER_IDS]


def ensure_scripted_demo_accounts(reset_flow: bool = False) -> tuple[User, User]:
    if reset_flow:
        clear_scripted_demo_flow()
        for token, token_user_id in list(tokens.items()):
            if token_user_id in SCRIPTED_DEMO_USER_IDS:
                tokens.pop(token, None)

    for user_id, email in (
        (SCRIPTED_DEMO_OWNER_ID, SCRIPTED_DEMO_OWNER_EMAIL),
        (SCRIPTED_DEMO_STUDENT_ID, SCRIPTED_DEMO_STUDENT_EMAIL),
    ):
        for existing_id, existing_user in list(users.items()):
            if existing_user.email.lower() == email and existing_id != user_id:
                users.pop(existing_id, None)
                password_hashes.pop(existing_id, None)

    owner = users.get(SCRIPTED_DEMO_OWNER_ID)
    owner_created = owner is None
    if not owner:
        owner = User(
            user_id=SCRIPTED_DEMO_OWNER_ID,
            display_name="Demo 登記者",
            student_id="DEMO-OWNER",
            email=SCRIPTED_DEMO_OWNER_EMAIL,
            created_at=iso(now() - timedelta(days=1)),
        )
        users[owner.user_id] = owner
    owner.display_name = "Demo 登記者"
    owner.email = SCRIPTED_DEMO_OWNER_EMAIL
    owner.student_id = "DEMO-OWNER"
    if reset_flow or owner_created:
        owner.trust_score = 100
        owner.reports_count = 0
        owner.seats_shared = 0
        owner.successful_claims = 0
        owner.status = "active"
        owner.is_student_verified = False
        owner.student_verification_status = "none"
        owner.verified_student_name = ""
        owner.verified_school_name = ""
        owner.verified_school_source = ""
        owner.favorite_room_ids = []

    student = users.get(SCRIPTED_DEMO_STUDENT_ID)
    student_created = student is None
    if not student:
        student = User(
            user_id=SCRIPTED_DEMO_STUDENT_ID,
            display_name="Demo 接位學生",
            student_id="DEMO-STUDENT",
            email=SCRIPTED_DEMO_STUDENT_EMAIL,
            created_at=iso(now() - timedelta(days=1)),
        )
        users[student.user_id] = student
    student.display_name = "Demo 接位學生"
    student.email = SCRIPTED_DEMO_STUDENT_EMAIL
    student.student_id = "DEMO-STUDENT"
    if reset_flow or student_created:
        student.trust_score = 100
        student.reports_count = 0
        student.seats_shared = 0
        student.successful_claims = 0
        student.status = "active"
        student.is_student_verified = True
        student.student_verification_status = "verified"
        student.verified_student_name = "Demo Student"
        student.verified_school_name = "Hong Kong Institute of Vocational Education"
        student.verified_school_source = "Demo preset"
        student.favorite_room_ids = []

    password_hashes[owner.user_id] = hash_password(SCRIPTED_DEMO_PASSWORD, salt="scripted-demo-owner-v1")
    password_hashes[student.user_id] = hash_password(SCRIPTED_DEMO_PASSWORD, salt="scripted-demo-student-v1")
    return owner, student


def reset_scripted_demo_student_verification(user_id: str) -> User:
    owner, student = ensure_scripted_demo_accounts(reset_flow=False)
    user = owner if user_id == owner.user_id else student if user_id == student.user_id else None
    if not user:
        raise HTTPException(status_code=404, detail="Demo user not found")
    if user.user_id == SCRIPTED_DEMO_OWNER_ID:
        user.is_student_verified = False
        user.student_verification_status = "none"
        user.verified_student_name = ""
        user.verified_school_name = ""
        user.verified_school_source = ""
    else:
        user.is_student_verified = True
        user.student_verification_status = "verified"
        user.verified_student_name = "Demo Student"
        user.verified_school_name = "Hong Kong Institute of Vocational Education"
        user.verified_school_source = "Demo preset"
    student_verification_reviews[:] = [item for item in student_verification_reviews if item.user_id != user.user_id]
    return user


def create_scripted_demo_handover(mode: Literal["missing_seeker", "dishonest_owner", "timeout"]) -> dict[str, Any]:
    owner, student = ensure_scripted_demo_accounts(reset_flow=True)
    current = now()
    expected = current - timedelta(minutes=3)
    arrival_expires_at = current + timedelta(minutes=5)
    if mode == "timeout":
        expected = current - timedelta(minutes=10)
        arrival_expires_at = current + timedelta(seconds=10)

    owner.favorite_room_ids = [SCRIPTED_DEMO_ROOM_ID]
    student.favorite_room_ids = [SCRIPTED_DEMO_ROOM_ID]
    room_item = scripted_demo_room()
    session = SeatSession(
        session_id=SCRIPTED_DEMO_SESSION_ID,
        room_id=room_item.room_id,
        seat_number=SCRIPTED_DEMO_SEAT,
        user_id=owner.user_id,
        status="handover_pending",
        registered_at=iso(current - timedelta(hours=1)),
        verification_status="verified",
        release_id=SCRIPTED_DEMO_RELEASE_ID,
    )
    entry = QueueEntry(
        queue_id=SCRIPTED_DEMO_QUEUE_ID,
        user_id=student.user_id,
        status="accepted",
        joined_at=iso(current - timedelta(minutes=2)),
        arrival_expires_at=iso(arrival_expires_at),
    )
    release = ReleaseOffer(
        release_id=SCRIPTED_DEMO_RELEASE_ID,
        session_id=session.session_id,
        room_id=room_item.room_id,
        seat_number=session.seat_number,
        occupant_user_id=owner.user_id,
        expected_release_at=iso(expected),
        priority_until=iso(current - timedelta(minutes=2)),
        status="claimed",
        created_at=iso(current - timedelta(minutes=4)),
        queue=[entry],
        accepted_user_id=student.user_id,
        handover_id=SCRIPTED_DEMO_HANDOVER_ID,
    )
    handover = HandoverRecord(
        handover_id=SCRIPTED_DEMO_HANDOVER_ID,
        release_id=release.release_id,
        room_id=release.room_id,
        seat_number=release.seat_number,
        from_user_id=owner.user_id,
        to_user_id=student.user_id,
        status="pending",
        expected_handover_at=release.expected_release_at,
        report_available_at=iso(parse_dt(release.expected_release_at) + timedelta(minutes=2)),
    )
    seat_sessions[session.session_id] = session
    release_offers[release.release_id] = release
    handover_records[handover.handover_id] = handover
    add_notification(
        owner.user_id,
        "demo_scenario",
        "Demo 情境已準備",
        "已建立沙田公共圖書館 60 號位的交接情境，可立即示範確認、舉報或逾時。",
        room_id=room_item.room_id,
        release_id=release.release_id,
        handover_id=handover.handover_id,
        dedupe_key=f"scripted-demo:{mode}:owner:{current.isoformat()}",
    )
    add_notification(
        student.user_id,
        "demo_scenario",
        "Demo 情境已準備",
        "你已接到沙田公共圖書館 60 號位，可示範聊天室、確認交接或舉報。",
        room_id=room_item.room_id,
        release_id=release.release_id,
        handover_id=handover.handover_id,
        dedupe_key=f"scripted-demo:{mode}:student:{current.isoformat()}",
    )
    return {
        "mode": mode,
        "room": room_summary(room_item, user_id=student.user_id),
        "owner": owner.model_dump(),
        "student": student.model_dump(),
        "session": session.model_dump(),
        "release": release_payload(release, user_id=student.user_id),
        "handover": handover.model_dump(),
    }


def user_from_firebase_account(account: dict[str, Any]) -> User:
    email = account["email"].strip().lower()
    photo_url = first_text(account.get("photo_url"))
    user = find_user_by_email(email)

    if not user:
        user_id = f"user_{uuid4().hex[:10]}"
        firebase_uid = str(account.get("uid") or user_id)
        user = User(
            user_id=user_id,
            display_name=account["display_name"],
            student_id=f"firebase-{firebase_uid[-8:]}",
            email=email,
            photo_url=photo_url,
        )
        users[user_id] = user
    elif user.display_name == user.email.split("@")[0] and account["display_name"]:
        user.display_name = account["display_name"]
    if photo_url and user.photo_url != photo_url:
        user.photo_url = photo_url
    return user


def aulama_session(cookie_header: str | None) -> dict[str, Any] | None:
    if not cookie_header:
        return None
    try:
        response = httpx.get(
            AULAMA_AUTH_ME_URL,
            headers={"Cookie": cookie_header},
            timeout=5,
            verify=AULAMA_AUTH_VERIFY_TLS,
        )
    except httpx.HTTPError:
        return None
    if response.status_code != 200:
        return None
    try:
        session = response.json()
    except ValueError:
        return None
    session_email = str(session.get("email") or "").strip().lower()
    if not session_email:
        return None
    session["email"] = session_email
    return session


def aulama_admin_session(cookie_header: str | None) -> dict[str, Any] | None:
    session = aulama_session(cookie_header)
    if not session or not session.get("is_admin"):
        return None
    return session


def aulama_session_is_admin(cookie_header: str | None, expected_email: str) -> bool:
    session = aulama_admin_session(cookie_header)
    return bool(session and session["email"] == expected_email.strip().lower())


def user_from_aulama_session(session: dict[str, Any]) -> User:
    email = str(session.get("email") or "").strip().lower()
    if not email:
        raise HTTPException(status_code=401, detail="Aulama session has no email")

    user = find_user_by_email(email)
    display_name = first_text(
        session.get("display_name"),
        session.get("name"),
        session.get("username"),
        email.split("@", 1)[0],
    ) or email.split("@", 1)[0]
    photo_url = first_text(session.get("photo_url"), session.get("avatar_url"), session.get("picture"))

    if not user:
        user = User(
            user_id=f"user_{uuid4().hex[:10]}",
            display_name=display_name,
            student_id=f"aulama-{hashlib.sha1(email.encode()).hexdigest()[:8]}",
            email=email,
            photo_url=photo_url,
        )
        users[user.user_id] = user
    else:
        if display_name and user.display_name in {"", user.email.split("@", 1)[0]}:
            user.display_name = display_name
        if photo_url and user.photo_url != photo_url:
            user.photo_url = photo_url
    return user


def sync_aulama_student_role(user: User) -> None:
    if not user.email or not AULAMA_USER_SYNC_URL or not AULAMA_INTEGRATION_TOKEN:
        return
    target_role = "student" if user.is_student_verified else "free"
    payload = {
        "email": user.email.strip().lower(),
        "display_name": user.display_name,
        "photo_url": user.photo_url,
        "role": target_role,
        "daily_limit": AULAMA_STUDENT_DAILY_LIMIT if target_role == "student" else AULAMA_FREE_DAILY_LIMIT,
        "source": "easystudy",
        "student_verified": user.is_student_verified,
        "student_verification_status": user.student_verification_status,
    }
    try:
        response = httpx.post(
            AULAMA_USER_SYNC_URL,
            headers={"X-Aulama-Integration-Token": AULAMA_INTEGRATION_TOKEN},
            json=payload,
            timeout=5,
            verify=AULAMA_USER_SYNC_VERIFY_TLS,
        )
        response.raise_for_status()
    except httpx.HTTPError:
        # EasyStudy remains usable if Aulama Chat role sync is temporarily down.
        return


def admin_user_from_bearer(authorization: str | None, cookie_header: str | None = None) -> User:
    if not authorization:
        session = aulama_admin_session(cookie_header)
        if not session:
            raise HTTPException(status_code=401, detail="Aulama admin session is required")
        user = user_from_aulama_session(session)
        save_state()
        return user
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        raise HTTPException(status_code=401, detail="Authorization header must be Bearer <Firebase ID token>")
    account = firebase_auth_lookup(token.strip())
    user = user_from_firebase_account(account)
    if not user_is_admin(user) and not aulama_session_is_admin(cookie_header, user.email):
        raise HTTPException(status_code=403, detail="Admin permission is required")
    save_state()
    return user


def active_sessions_for_room(room_id: str) -> list[SeatSession]:
    return [
        session
        for session in seat_sessions.values()
        if session.room_id == room_id and session.status in {"active", "releasing", "handover_pending"}
    ]


def active_session_for_user(user_id: str) -> SeatSession | None:
    return next(
        (
            session
            for session in seat_sessions.values()
            if session.user_id == user_id and session.status in {"active", "releasing", "handover_pending"}
        ),
        None,
    )


def seat_is_occupied(room_id: str, seat_number: int) -> bool:
    return any(session.seat_number == seat_number for session in active_sessions_for_room(room_id))


def occupancy_level(count: int, capacity: int) -> Literal["low", "medium", "high"]:
    ratio = count / max(capacity, 1)
    if ratio < 0.35:
        return "low"
    if ratio < 0.75:
        return "medium"
    return "high"


def latest_report_for_room(room_id: str) -> AvailabilityReport | None:
    return next((item for item in reversed(availability_reports) if item.room_id == room_id), None)


def aggregated_report_for_room(room_id: str) -> tuple[OccupancyLevel, str | None, AvailabilityReport | None]:
    latest = latest_report_for_room(room_id)
    cutoff = now() - timedelta(hours=6)
    latest_by_user: dict[str, AvailabilityReport] = {}
    for report in reversed(availability_reports):
        if report.room_id != room_id:
            continue
        try:
            if parse_dt(report.submitted_at) < cutoff:
                continue
        except ValueError:
            continue
        if report.user_id not in latest_by_user:
            latest_by_user[report.user_id] = report
        if len(latest_by_user) >= 30:
            break
    if not latest_by_user:
        return "no_data", latest.submitted_at if latest else None, latest
    values = {"low": 0, "medium": 1, "high": 2}
    reverse_values = {0: "low", 1: "medium", 2: "high"}
    average = sum(values[item.level] for item in latest_by_user.values()) / max(len(latest_by_user), 1)
    level = reverse_values[int(round(average))]
    latest_at = max((item.submitted_at for item in latest_by_user.values()), default=None)
    return level, latest_at, latest


def open_releases_for_room(room_id: str) -> list[ReleaseOffer]:
    return [
        release
        for release in release_offers.values()
        if release.room_id == room_id and release.status in {"open", "claimed"}
    ]


def room_summary(room_item: RoomCatalogItem, user_id: str | None = None) -> dict[str, Any]:
    app_count = len(active_sessions_for_room(room_item.room_id))
    reported_level, latest_reported_at, latest = aggregated_report_for_room(room_item.room_id)
    user = users.get(user_id) if user_id else None
    map_details = ROOM_MAP_DETAILS.get(room_item.room_id, {})
    opening_status = study_room_open_status(room_item.room_id)
    return room_item.model_dump() | {
        "opening_hours": study_room_opening_hours_label(opening_status),
        "opening_status": opening_status,
        "is_favorite": bool(user and room_item.room_id in user.favorite_room_ids),
        "study_room": "Students' Study Room",
        "location": room_item.address,
        "map_address": map_details.get("address", room_item.address),
        "map_address_zh": map_details.get("address_zh", room_item.address),
        "map_latitude": map_details.get("latitude"),
        "map_longitude": map_details.get("longitude"),
        "zone": "All zones",
        "seats": [],
        "latest_report": latest.model_dump() if latest else None,
        "summary": {
            "capacity": room_item.capacity,
            "app_occupied_count": app_count,
            "app_occupancy_level": occupancy_level(app_count, room_item.capacity),
            "reported_occupancy_level": reported_level,
            "latest_reported_at": latest_reported_at,
            "release_count": len(open_releases_for_room(room_item.room_id)),
            "last_updated": iso(now()),
            "taken": app_count,
            "known_seats": app_count,
            "has_live_data": bool(app_count or latest),
            "availability_level": "no_data",
        },
    }


def add_notification(
    user_id: str,
    type_: str,
    title: str,
    body: str,
    room_id: str | None = None,
    release_id: str | None = None,
    handover_id: str | None = None,
    dedupe_key: str | None = None,
) -> None:
    if dedupe_key and any(item.user_id == user_id and item.dedupe_key == dedupe_key for item in notifications):
        return
    notifications.append(
        Notification(
            notification_id=f"noti_{uuid4().hex[:10]}",
            user_id=user_id,
            type=type_,
            title=title,
            body=body,
            created_at=iso(now()),
            room_id=room_id,
            release_id=release_id,
            handover_id=handover_id,
            dedupe_key=dedupe_key,
        )
    )


def notify_handover_chat_message(release: ReleaseOffer, message: ChatMessage, sender: User) -> None:
    recipient_id = next((user_id for user_id in release_participants(release) if user_id != sender.user_id), None)
    if not recipient_id:
        return
    room_item = require_room(release.room_id)
    sender_name = sender.display_name or sender.email
    preview = message.body.replace("\n", " ").strip()
    if len(preview) > 80:
        preview = f"{preview[:77]}..."
    add_notification(
        recipient_id,
        "handover_chat_message",
        "交接聊天室有新訊息",
        f"{sender_name}：{preview}",
        room_id=release.room_id,
        release_id=release.release_id,
        handover_id=release.handover_id,
        dedupe_key=f"chat:{message.message_id}:{recipient_id}",
    )


def user_admin_summary(user: User) -> dict[str, Any]:
    active = active_session_for_user(user.user_id)
    return user.model_dump() | {
        "active_session": active.model_dump() if active else None,
        "pending_reports_against": sum(
            1 for item in user_reports if item.reported_user_id == user.user_id and item.status in {"open", "reviewing"}
        ),
        "appeal_count": sum(1 for item in appeals if item.user_id == user.user_id),
    }


def student_review_payload(review: StudentVerificationReview) -> dict[str, Any]:
    user = users.get(review.user_id)
    payload = review.model_dump(exclude={"evidence_image_base64"})
    if review.evidence_image_base64:
        payload["evidence_image_url"] = f"data:{review.evidence_mime_type or 'image/jpeg'};base64,{review.evidence_image_base64}"
    return payload | {
        "user": user_admin_summary(user) if user else None,
    }


def public_report_payload(report: UserReport) -> dict[str, Any]:
    return report.model_dump(exclude={"evidence_image_base64"})


def report_payload(report: UserReport) -> dict[str, Any]:
    reporter = users.get(report.reporter_user_id)
    reported = users.get(report.reported_user_id)
    handover = handover_records.get(report.handover_id)
    release = release_offers.get(handover.release_id) if handover else None
    payload = public_report_payload(report)
    if report.evidence_image_base64:
        payload["evidence_image_url"] = f"data:{report.evidence_mime_type or 'image/jpeg'};base64,{report.evidence_image_base64}"
    if release and release.chat_messages and release.chat_sealed:
        payload["chat_messages"] = [message.model_dump() for message in release.chat_messages]
    return payload | {
        "reporter": user_admin_summary(reporter) if reporter else None,
        "reported_user": user_admin_summary(reported) if reported else None,
        "handover": handover.model_dump() if handover else None,
    }


def appeal_payload(appeal: Appeal) -> dict[str, Any]:
    user = users.get(appeal.user_id)
    return appeal.model_dump() | {
        "user": user_admin_summary(user) if user else None,
    }


def level_to_score(level: str) -> int:
    if level == "high":
        return 90
    if level == "medium":
        return 60
    if level == "low":
        return 25
    return 0


def occupancy_trends(days: int = 7) -> list[dict[str, Any]]:
    safe_days = min(max(days, 1), 30)
    today = now().date()
    start_day = today - timedelta(days=safe_days - 1)
    day_keys = [(start_day + timedelta(days=index)).isoformat() for index in range(safe_days)]
    room_ids = {
        item.room_id for item in availability_reports if parse_dt(item.submitted_at).date() >= start_day
    } | {
        session.room_id for session in seat_sessions.values() if session.status in {"active", "releasing", "handover_pending"}
    } | {
        release.room_id for release in release_offers.values() if release.status in {"open", "claimed"}
    }
    if not room_ids:
        room_ids = {item.room_id for item in ROOM_CATALOG[:5]}

    trends: list[dict[str, Any]] = []
    for room_id in sorted(room_ids):
        room_item = ROOM_BY_ID.get(room_id)
        if not room_item:
            continue
        per_day = {key: {"date": key, "score": 0, "app_count": 0, "report_count": 0} for key in day_keys}
        for report in availability_reports:
            if report.room_id != room_id:
                continue
            report_day = parse_dt(report.submitted_at).date()
            if report_day < start_day or report_day > today:
                continue
            key = report_day.isoformat()
            per_day[key]["score"] = max(per_day[key]["score"], level_to_score(report.level))
            per_day[key]["report_count"] += 1

        current_count = len(active_sessions_for_room(room_id))
        if current_count:
            today_key = today.isoformat()
            app_score = min(100, round((current_count / max(room_item.capacity, 1)) * 100))
            per_day[today_key]["score"] = max(per_day[today_key]["score"], app_score)
            per_day[today_key]["app_count"] = current_count

        points = [per_day[key] for key in day_keys]
        average_score = round(sum(point["score"] for point in points) / len(points), 1)
        trends.append(
            {
                "room_id": room_id,
                "room_name": room_item.name,
                "room_name_zh": room_item.name_zh,
                "average_score": average_score,
                "points": points,
            }
        )

    trends.sort(key=lambda item: item["average_score"], reverse=True)
    return trends[:8]


DEMO_BOT_NAMES = [
    "Chris Wong",
    "Jamie Chan",
    "Ryan Lee",
    "Kelly Ho",
    "Marcus Lam",
    "Yuki Cheung",
    "Jason Ng",
    "Tiffany Lau",
    "Oscar Tang",
    "Ivy Yu",
    "Andy Fong",
    "Mavis Kwok",
    "Ethan Tsang",
    "Cherry Leung",
    "Brian Chow",
    "Grace So",
]
DEMO_SCHOOLS = [
    "Hong Kong Institute of Information Technology",
    "Hong Kong Design Institute",
    "IVE Haking Wong",
    "IVE Sha Tin",
    "Hong Kong Metropolitan University",
    "City University of Hong Kong",
]
DEMO_POPULAR_ROOM_WEIGHTS = {
    "shek-tong-tsui-public-library-study-room": 1.35,
    "lockhart-road-public-library-study-room": 1.28,
    "kowloon-public-library-study-room": 1.32,
    "fa-yuen-street-public-library-study-room": 1.25,
    "sham-shui-po-public-library-study-room": 1.18,
    "sha-tin-public-library-study-room": 1.24,
    "tseung-kwan-o-public-library-study-room": 1.18,
    "tuen-mun-public-library-study-room": 1.12,
    "yuen-long-public-library-study-room": 1.1,
}


def is_demo_id(value: str | None) -> bool:
    return bool(value and value.startswith(DEMO_BOT_PREFIX))


def hk_datetime() -> datetime:
    return now().astimezone(HK_TZ)


def demo_robot_peak_factor(current_hk: datetime, intensity: str) -> tuple[float, str]:
    hour = current_hk.hour + current_hk.minute / 60
    weekday = current_hk.weekday()
    if weekday < 5:
        if 8 <= hour < 15:
            base, label = 0.38, "平日上課時段，使用量較低"
        elif 15 <= hour < 20:
            base, label = 1.32, "放學後高峰，使用量最高"
        elif 20 <= hour < 23:
            base, label = 0.82, "晚間溫習時段，中等偏高"
        elif 7 <= hour < 8:
            base, label = 0.28, "早上開館前後，使用量較低"
        else:
            base, label = 0.16, "深夜/清晨，使用量很低"
    else:
        if 10 <= hour < 18:
            base, label = 1.08, "週末日間，使用量偏高"
        elif 18 <= hour < 22:
            base, label = 0.78, "週末晚間，中等使用量"
        else:
            base, label = 0.22, "週末非繁忙時段，使用量較低"

    intensity_factor = {"light": 0.62, "normal": 1.0, "busy": 1.48}.get(intensity, 1.0)
    return max(0.05, base * intensity_factor), label


def demo_level_from_score(score: int) -> Literal["low", "medium", "high"]:
    if score >= 70:
        return "high"
    if score >= 38:
        return "medium"
    return "low"


def demo_room_weight(room_id: str) -> float:
    return DEMO_POPULAR_ROOM_WEIGHTS.get(room_id, 1.0)


def clear_demo_robot_data() -> None:
    demo_user_ids = {user_id for user_id in users if is_demo_id(user_id)}
    for user_id in demo_user_ids:
        users.pop(user_id, None)
        password_hashes.pop(user_id, None)

    for session_id, session in list(seat_sessions.items()):
        if is_demo_id(session_id) or session.user_id in demo_user_ids:
            seat_sessions.pop(session_id, None)

    for release_id, release in list(release_offers.items()):
        if is_demo_id(release_id) or release.occupant_user_id in demo_user_ids or (release.accepted_user_id in demo_user_ids):
            release_offers.pop(release_id, None)

    for handover_id, handover in list(handover_records.items()):
        if is_demo_id(handover_id) or handover.from_user_id in demo_user_ids or handover.to_user_id in demo_user_ids:
            handover_records.pop(handover_id, None)

    availability_reports[:] = [
        item for item in availability_reports if not is_demo_id(item.report_id) and item.user_id not in demo_user_ids
    ]
    notifications[:] = [
        item
        for item in notifications
        if not is_demo_id(item.notification_id)
        and item.user_id not in demo_user_ids
        and not (item.dedupe_key or "").startswith(DEMO_BOT_PREFIX)
    ]
    user_reports[:] = [
        item
        for item in user_reports
        if not is_demo_id(item.report_id)
        and item.reporter_user_id not in demo_user_ids
        and item.reported_user_id not in demo_user_ids
    ]
    appeals[:] = [item for item in appeals if not is_demo_id(item.appeal_id) and item.user_id not in demo_user_ids]
    student_verification_reviews[:] = [
        item for item in student_verification_reviews if not is_demo_id(item.review_id) and item.user_id not in demo_user_ids
    ]


def ensure_demo_robot_users(rng: random.Random, count: int, current: datetime) -> list[User]:
    existing = [user for user in users.values() if is_demo_id(user.user_id)]
    for index in range(len(existing), count):
        user_id = f"{DEMO_BOT_PREFIX}user_{index + 1:03d}"
        name = f"{DEMO_BOT_NAMES[index % len(DEMO_BOT_NAMES)]} {index + 1:02d}"
        verified = rng.random() < 0.72
        favorites = rng.sample([item.room_id for item in ROOM_CATALOG], k=rng.randint(2, 5))
        school = rng.choice(DEMO_SCHOOLS)
        user = User(
            user_id=user_id,
            display_name=name,
            student_id=f"ES-DEMO-{index + 1:04d}",
            email=f"demo.bot{index + 1:03d}@stu.vtc.edu.hk",
            trust_score=max(45, 100 - rng.choice([0, 0, 0, 10, 20, 30])),
            reports_count=0,
            seats_shared=rng.randint(0, 5),
            successful_claims=rng.randint(0, 4),
            is_student_verified=verified,
            student_verification_status="verified" if verified else rng.choice(["none", "pending"]),
            verified_student_name=name if verified else "",
            verified_school_name=school if verified else "",
            verified_school_source="Demo robot verified school list" if verified else "",
            favorite_room_ids=favorites,
            created_at=iso(current - timedelta(days=rng.randint(1, 35), minutes=rng.randint(0, 1400))),
        )
        users[user_id] = user
        password_hashes[user_id] = hash_password("DemoStudent123!", salt=f"{DEMO_BOT_PREFIX}salt_{index + 1:03d}")
    return [user for user in users.values() if is_demo_id(user.user_id)]


def random_demo_user(rng: random.Random, pool: list[User], exclude: set[str] | None = None) -> User:
    candidates = [user for user in pool if user.user_id not in (exclude or set())]
    if not candidates:
        raise RuntimeError("Demo robot user pool is empty")
    return rng.choice(candidates)


def random_past_hk_datetime(rng: random.Random, current_hk: datetime, days: int = 7) -> datetime:
    day = current_hk.date() - timedelta(days=rng.randint(0, days - 1))
    hour = rng.choices([10, 12, 15, 16, 17, 18, 19, 20, 21], weights=[4, 5, 7, 10, 12, 12, 10, 7, 4])[0]
    return datetime(day.year, day.month, day.day, hour, rng.randint(0, 59), tzinfo=HK_TZ).astimezone(timezone.utc)


def seed_demo_robot_history(current: datetime, rng: random.Random) -> list[str]:
    clear_demo_robot_data()
    current_hk = current.astimezone(HK_TZ)
    peak_factor, peak_label = demo_robot_peak_factor(current_hk, demo_robot.intensity)
    user_count = {"light": 72, "normal": 156, "busy": 248}.get(demo_robot.intensity, 156)
    demo_users = ensure_demo_robot_users(rng, user_count, current)
    active_user_ids = {
        session.user_id
        for session in seat_sessions.values()
        if session.status in {"active", "releasing", "handover_pending"}
    }
    available_users = [user for user in demo_users if user.user_id not in active_user_ids]
    rng.shuffle(available_users)
    used_seats_by_room: dict[str, set[int]] = {
        room.room_id: {session.seat_number for session in active_sessions_for_room(room.room_id)}
        for room in ROOM_CATALOG
    }

    active_created = 0
    for room_item in ROOM_CATALOG:
        room_peak = peak_factor * demo_room_weight(room_item.room_id)
        target = max(0, min(34, round((1.2 + 10.8 * room_peak) * rng.uniform(0.58, 1.22))))
        if current_hk.weekday() < 5 and 8 <= current_hk.hour < 15:
            target = max(0, round(target * rng.uniform(0.35, 0.7)))
        for _ in range(target):
            if not available_users:
                break
            occupied = used_seats_by_room[room_item.room_id]
            choices = [seat for seat in range(1, room_item.capacity + 1) if seat not in occupied]
            if not choices:
                break
            user = available_users.pop()
            seat_number = rng.choice(choices)
            occupied.add(seat_number)
            session_id = f"{DEMO_BOT_PREFIX}session_{room_item.room_id[:16]}_{active_created:04d}"
            seat_sessions[session_id] = SeatSession(
                session_id=session_id,
                room_id=room_item.room_id,
                seat_number=seat_number,
                user_id=user.user_id,
                status="active",
                registered_at=iso(current - timedelta(minutes=rng.randint(12, 240))),
                verification_status="waived" if user.is_student_verified else "verified",
            )
            active_created += 1

    active_demo_sessions = [
        session
        for session in seat_sessions.values()
        if is_demo_id(session.session_id) and session.status == "active"
    ]
    rng.shuffle(active_demo_sessions)
    release_target = min(len(active_demo_sessions), max(4, round(active_created * (0.05 + peak_factor * 0.05))))
    release_created = 0
    for session in active_demo_sessions[:release_target]:
        owner = users[session.user_id]
        queue_entries: list[QueueEntry] = []
        accepted_user_id: str | None = None
        release_status: ReleaseStatus = "open"
        release_id = f"{DEMO_BOT_PREFIX}release_live_{release_created:04d}"
        expected_release_at = current + timedelta(minutes=rng.randint(10, 95))
        if rng.random() < 0.32:
            seeker = random_demo_user(rng, demo_users, exclude={owner.user_id})
            accepted_user_id = seeker.user_id
            release_status = "claimed"
            queue_entries.append(
                QueueEntry(
                    queue_id=f"{DEMO_BOT_PREFIX}queue_{release_created:04d}_0",
                    user_id=seeker.user_id,
                    status="accepted",
                    joined_at=iso(current - timedelta(minutes=rng.randint(1, 22))),
                    arrival_expires_at=iso(expected_release_at + timedelta(minutes=10)),
                )
            )
        release = ReleaseOffer(
            release_id=release_id,
            session_id=session.session_id,
            room_id=session.room_id,
            seat_number=session.seat_number,
            occupant_user_id=owner.user_id,
            expected_release_at=iso(expected_release_at),
            priority_until=iso(current - timedelta(minutes=rng.randint(0, 4))),
            status=release_status,
            created_at=iso(current - timedelta(minutes=rng.randint(2, 35))),
            queue=queue_entries,
            accepted_user_id=accepted_user_id,
        )
        session.status = "handover_pending" if accepted_user_id else "releasing"
        session.release_id = release_id
        release_offers[release_id] = release
        owner.seats_shared += 1
        if accepted_user_id:
            handover = get_or_create_handover(release)
            if rng.random() < 0.45:
                release.occupant_confirmed_at = iso(current - timedelta(minutes=rng.randint(0, 4)))
                handover.occupant_confirmed_at = release.occupant_confirmed_at
        release_created += 1

    report_created = 0
    for day_index in range(7):
        for room_item in ROOM_CATALOG:
            reports_today = rng.choices([1, 2, 3], weights=[5, 4, 1])[0]
            for _ in range(reports_today):
                submitted = random_past_hk_datetime(rng, current_hk - timedelta(days=day_index), days=1)
                hour_factor, _ = demo_robot_peak_factor(submitted.astimezone(HK_TZ), demo_robot.intensity)
                score = round(22 + 42 * hour_factor * demo_room_weight(room_item.room_id) * rng.uniform(0.65, 1.18))
                level = demo_level_from_score(min(100, score))
                reporter = random_demo_user(rng, demo_users)
                availability_reports.append(
                    AvailabilityReport(
                        report_id=f"{DEMO_BOT_PREFIX}availability_{report_created:05d}",
                        room_id=room_item.room_id,
                        user_id=reporter.user_id,
                        level=level,
                        submitted_at=iso(submitted),
                        note=f"Demo robot: {peak_label}",
                    )
                )
                report_created += 1

    handover_target = {"light": 36, "normal": 96, "busy": 168}.get(demo_robot.intensity, 96)
    completed_handovers: list[HandoverRecord] = []
    for index in range(handover_target):
        room_item = rng.choice(ROOM_CATALOG)
        from_user = random_demo_user(rng, demo_users)
        to_user = random_demo_user(rng, demo_users, exclude={from_user.user_id})
        completed_at = random_past_hk_datetime(rng, current_hk, days=7)
        started_at = completed_at - timedelta(minutes=rng.randint(18, 160))
        seat_number = rng.randint(1, room_item.capacity)
        session_id = f"{DEMO_BOT_PREFIX}session_done_{index:04d}"
        release_id = f"{DEMO_BOT_PREFIX}release_done_{index:04d}"
        handover_id = f"{DEMO_BOT_PREFIX}handover_done_{index:04d}"
        seat_sessions[session_id] = SeatSession(
            session_id=session_id,
            room_id=room_item.room_id,
            seat_number=seat_number,
            user_id=from_user.user_id,
            status="completed",
            registered_at=iso(started_at - timedelta(minutes=rng.randint(30, 220))),
            verification_status="waived" if from_user.is_student_verified else "verified",
            release_id=release_id,
        )
        release_offers[release_id] = ReleaseOffer(
            release_id=release_id,
            session_id=session_id,
            room_id=room_item.room_id,
            seat_number=seat_number,
            occupant_user_id=from_user.user_id,
            expected_release_at=iso(completed_at),
            priority_until=iso(started_at + timedelta(minutes=1)),
            status="completed",
            created_at=iso(started_at),
            queue=[
                QueueEntry(
                    queue_id=f"{DEMO_BOT_PREFIX}queue_done_{index:04d}",
                    user_id=to_user.user_id,
                    status="completed",
                    joined_at=iso(started_at + timedelta(minutes=rng.randint(2, 20))),
                    arrival_expires_at=iso(completed_at + timedelta(minutes=2)),
                )
            ],
            accepted_user_id=to_user.user_id,
            occupant_confirmed_at=iso(completed_at - timedelta(minutes=rng.randint(0, 2))),
            seeker_confirmed_at=iso(completed_at),
            handover_id=handover_id,
        )
        handover = HandoverRecord(
            handover_id=handover_id,
            release_id=release_id,
            room_id=room_item.room_id,
            seat_number=seat_number,
            from_user_id=from_user.user_id,
            to_user_id=to_user.user_id,
            status="completed",
            occupant_confirmed_at=iso(completed_at - timedelta(minutes=rng.randint(0, 2))),
            seeker_confirmed_at=iso(completed_at),
            completed_at=iso(completed_at),
        )
        handover_records[handover_id] = handover
        completed_handovers.append(handover)
        from_user.seats_shared += 1
        to_user.successful_claims += 1

    for index, handover in enumerate(rng.sample(completed_handovers, k=min(len(completed_handovers), {"light": 3, "normal": 7, "busy": 12}.get(demo_robot.intensity, 7)))):
        reporter_is_seeker = rng.random() < 0.65
        reporter_id = handover.to_user_id if reporter_is_seeker else handover.from_user_id
        reported_id = handover.from_user_id if reporter_is_seeker else handover.to_user_id
        reasonable = rng.random() < 0.58
        reported = users[reported_id]
        if reasonable:
            reported.trust_score = max(0, reported.trust_score - 20)
            reported.reports_count += 1
        user_reports.append(
            UserReport(
                report_id=f"{DEMO_BOT_PREFIX}user_report_{index:03d}",
                handover_id=handover.handover_id,
                reporter_user_id=reporter_id,
                reported_user_id=reported_id,
                reason=rng.choice(
                    [
                        "Demo: 對方遲到，座位交接需要人工跟進。",
                        "Demo: 現場座位號碼與交接紀錄不一致。",
                        "Demo: 到場後未能完成交接，提交作課堂示範。",
                    ]
                ),
                created_at=iso(parse_dt(handover.completed_at or iso(current)) + timedelta(minutes=rng.randint(1, 30))),
                score_delta=-20 if reasonable else 0,
                score_applied=reasonable,
                status=rng.choice(["open", "reviewing", "resolved"]),
                evidence_status="accepted" if reasonable else "manual_review",
                ai_verdict="reasonable" if reasonable else "manual_review",
                ai_confidence=rng.randint(62, 92) if reasonable else rng.randint(38, 67),
                ai_reason="Demo AI: 圖片與描述大致吻合，建議管理員抽查。" if reasonable else "Demo AI: 證據不足，建議人工審核。",
            )
        )

    for index in range({"light": 1, "normal": 3, "busy": 5}.get(demo_robot.intensity, 3)):
        user = random_demo_user(rng, demo_users)
        appeals.append(
            Appeal(
                appeal_id=f"{DEMO_BOT_PREFIX}appeal_{index:03d}",
                user_id=user.user_id,
                email=user.email,
                reason="Demo: 用戶對投訴扣分提出申訴，等待管理員處理。",
                status=rng.choice(["open", "reviewing"]),
                created_at=iso(current - timedelta(hours=rng.randint(2, 54))),
            )
        )

    pending_users = [user for user in demo_users if not user.is_student_verified][: {"light": 2, "normal": 5, "busy": 8}.get(demo_robot.intensity, 5)]
    for index, user in enumerate(pending_users):
        school = rng.choice(DEMO_SCHOOLS)
        student_verification_reviews.append(
            StudentVerificationReview(
                review_id=f"{DEMO_BOT_PREFIX}student_review_{index:03d}",
                user_id=user.user_id,
                student_id=user.student_id,
                status="pending",
                submitted_at=iso(current - timedelta(hours=rng.randint(1, 36))),
                verification=Verification(
                    verification_id=f"{DEMO_BOT_PREFIX}verify_{index:03d}",
                    status="pending",
                    confidence=rng.randint(48, 76),
                    checked_at=iso(current - timedelta(hours=rng.randint(1, 36))),
                    message="Demo AI: 學生證資料需要人工核對。",
                    details=StudentCardDetails(
                        student_name=user.display_name,
                        school_name=school,
                        school_verified=True,
                        school_match=school,
                        school_verification_source="Demo official school list",
                    ),
                ),
            )
        )

    for index, user in enumerate(rng.sample(demo_users, k=min(len(demo_users), 18))):
        notifications.append(
            Notification(
                notification_id=f"{DEMO_BOT_PREFIX}noti_{index:03d}",
                user_id=user.user_id,
                type="demo_activity",
                title="Demo 模式活動更新",
                body="系統正在模擬自修室使用、釋出與交接狀態。",
                created_at=iso(current - timedelta(minutes=rng.randint(1, 90))),
                dedupe_key=f"{DEMO_BOT_PREFIX}noti:{user.user_id}",
            )
        )

    return [
        f"按 {peak_label} 生成 {active_created} 個使用中座位",
        f"建立 {release_created} 個釋出/交接中座位",
        f"加入 {report_created} 個現場佔用率回報",
        f"補齊 {handover_target} 個過去交接紀錄",
    ]


def advance_demo_robot_increment(current: datetime, rng: random.Random) -> list[str]:
    current_hk = current.astimezone(HK_TZ)
    peak_factor, peak_label = demo_robot_peak_factor(current_hk, demo_robot.intensity)
    demo_users = [user for user in users.values() if is_demo_id(user.user_id)]
    if len(demo_users) < 20:
        return seed_demo_robot_history(current, rng)

    open_room_items = ROOM_CATALOG if DISABLE_OPENING_HOURS_FOR_TESTING else [
        room for room in ROOM_CATALOG if study_room_open_status(room.room_id, current)["is_open"]
    ]
    open_room_ids = {room.room_id for room in open_room_items}
    if not open_room_items:
        return ["全部自修室已關閉，Demo robot 暫停新增即時座位操作"]

    events: list[str] = []
    report_count = max(2, min(16, round(3 + peak_factor * 5)))
    for index in range(report_count):
        room_item = rng.choice(open_room_items)
        reporter = random_demo_user(rng, demo_users)
        score = round(20 + 48 * peak_factor * demo_room_weight(room_item.room_id) * rng.uniform(0.7, 1.18))
        availability_reports.append(
            AvailabilityReport(
                report_id=f"{DEMO_BOT_PREFIX}availability_tick_{int(current.timestamp())}_{index}",
                room_id=room_item.room_id,
                user_id=reporter.user_id,
                level=demo_level_from_score(min(100, score)),
                submitted_at=iso(current - timedelta(minutes=rng.randint(0, 7))),
                note=f"Demo robot live tick: {peak_label}",
            )
        )
    events.append(f"新增 {report_count} 個即時佔用率回報")

    candidate_sessions = [
        session
        for session in seat_sessions.values()
        if is_demo_id(session.session_id) and session.status == "active" and not session.release_id and session.room_id in open_room_ids
    ]
    rng.shuffle(candidate_sessions)
    new_releases = min(len(candidate_sessions), max(1, round(peak_factor * 3)))
    created_releases = 0
    for index, session in enumerate(candidate_sessions[:new_releases]):
        owner = users.get(session.user_id)
        if not owner:
            continue
        release_id = f"{DEMO_BOT_PREFIX}release_tick_{int(current.timestamp())}_{index}"
        seeker = random_demo_user(rng, demo_users, exclude={owner.user_id})
        expected_release_at = current + timedelta(minutes=rng.randint(12, 70))
        if not release_time_allows_handover(session.room_id, expected_release_at):
            continue
        claimed_now = rng.random() < 0.4
        handover_id = f"{DEMO_BOT_PREFIX}handover_tick_{int(current.timestamp())}_{index}" if claimed_now else None
        queue_entries = [
            QueueEntry(
                queue_id=f"{DEMO_BOT_PREFIX}queue_tick_{int(current.timestamp())}_{index}",
                user_id=seeker.user_id,
                status="accepted",
                joined_at=iso(current - timedelta(minutes=rng.randint(0, 3))),
                arrival_expires_at=iso(expected_release_at + timedelta(minutes=10)),
            )
        ] if claimed_now else []
        release = ReleaseOffer(
            release_id=release_id,
            session_id=session.session_id,
            room_id=session.room_id,
            seat_number=session.seat_number,
            occupant_user_id=owner.user_id,
            expected_release_at=iso(expected_release_at),
            priority_until=iso(current - timedelta(minutes=1)),
            status="claimed" if claimed_now else "open",
            created_at=iso(current),
            queue=queue_entries,
            accepted_user_id=seeker.user_id if claimed_now else None,
            handover_id=handover_id,
        )
        session.status = "handover_pending" if claimed_now else "releasing"
        session.release_id = release_id
        release_offers[release_id] = release
        if claimed_now and handover_id:
            handover_records[handover_id] = HandoverRecord(
                handover_id=handover_id,
                release_id=release_id,
                room_id=session.room_id,
                seat_number=session.seat_number,
                from_user_id=owner.user_id,
                to_user_id=seeker.user_id,
                status="pending",
            )
        owner.seats_shared += 1
        created_releases += 1
    if created_releases:
        events.append(f"新增 {created_releases} 個即將釋出座位")

    claimed = [
        release
        for release in release_offers.values()
        if is_demo_id(release.release_id)
        and release.status == "claimed"
        and release.accepted_user_id
        and release.room_id in open_room_ids
    ]
    rng.shuffle(claimed)
    completed = 0
    for release in claimed[: max(0, round(peak_factor))]:
        handover = get_or_create_handover(release)
        stamp = iso(current)
        release.occupant_confirmed_at = release.occupant_confirmed_at or stamp
        release.seeker_confirmed_at = release.seeker_confirmed_at or stamp
        release.status = "completed"
        handover.occupant_confirmed_at = handover.occupant_confirmed_at or stamp
        handover.seeker_confirmed_at = handover.seeker_confirmed_at or stamp
        handover.completed_at = handover.completed_at or stamp
        handover.status = "completed"
        old_session = seat_sessions.get(release.session_id)
        if old_session:
            old_session.status = "completed"
        if release.accepted_user_id and release.accepted_user_id in users:
            users[release.accepted_user_id].successful_claims += 1
        completed += 1
    if completed:
        events.append(f"完成 {completed} 個交接")

    return events


def demo_robot_status_payload() -> dict[str, Any]:
    demo_user_ids = {user.user_id for user in users.values() if is_demo_id(user.user_id)}
    demo_sessions = [item for item in seat_sessions.values() if is_demo_id(item.session_id) or item.user_id in demo_user_ids]
    demo_releases = [
        item
        for item in release_offers.values()
        if is_demo_id(item.release_id) or item.occupant_user_id in demo_user_ids or item.accepted_user_id in demo_user_ids
    ]
    current_hk = hk_datetime()
    _, peak_label = demo_robot_peak_factor(current_hk, demo_robot.intensity)
    return {
        "enabled": demo_robot.enabled,
        "intensity": demo_robot.intensity,
        "updated_at": demo_robot.updated_at,
        "last_run_at": demo_robot.last_run_at,
        "last_seeded_at": demo_robot.last_seeded_at,
        "peak_label": peak_label,
        "generated_users": len(demo_user_ids),
        "active_sessions": sum(1 for item in demo_sessions if item.status in {"active", "releasing", "handover_pending"}),
        "open_releases": sum(1 for item in demo_releases if item.status in {"open", "claimed"}),
        "completed_handovers": sum(1 for item in handover_records.values() if is_demo_id(item.handover_id)),
        "availability_reports": sum(1 for item in availability_reports if is_demo_id(item.report_id) or item.user_id in demo_user_ids),
        "reports": sum(1 for item in user_reports if is_demo_id(item.report_id)),
        "appeals": sum(1 for item in appeals if is_demo_id(item.appeal_id)),
        "last_events": demo_robot.last_events[-6:],
    }


def run_demo_robot(seed_history: bool = False, force: bool = False) -> bool:
    global demo_robot
    if not demo_robot.enabled:
        return False
    current = now()
    if not force and demo_robot.last_run_at:
        try:
            if parse_dt(demo_robot.last_run_at) + timedelta(minutes=4) > current:
                return False
        except ValueError:
            pass
    rng = random.Random(f"{current.date().isoformat()}:{current.hour}:{current.minute // 4}:{demo_robot.intensity}:{len(users)}")
    events = seed_demo_robot_history(current, rng) if seed_history else advance_demo_robot_increment(current, rng)
    demo_robot.last_run_at = iso(current)
    if seed_history:
        demo_robot.last_seeded_at = iso(current)
    demo_robot.last_events = (demo_robot.last_events + events)[-12:]
    return bool(events)


def maybe_run_demo_robot() -> None:
    if run_demo_robot(seed_history=False, force=False):
        save_state()


def update_demo_robot_for_admin(admin: User, enabled: bool, intensity: str, seed_history: bool = True) -> dict[str, Any]:
    global demo_robot
    ensure_demo_admin_allowed()
    current = now()
    safe_intensity = intensity if intensity in {"light", "normal", "busy"} else "normal"
    demo_robot.enabled = enabled
    demo_robot.intensity = safe_intensity  # type: ignore[assignment]
    demo_robot.updated_at = iso(current)
    demo_robot.last_events = [
        f"{admin.display_name or admin.email} {'開啟' if enabled else '關閉'} Demo 模式",
    ]
    if enabled:
        run_demo_robot(seed_history=seed_history, force=True)
    save_state()
    return admin_dashboard_payload(admin.user_id)


def admin_dashboard_payload(admin_user_id: str, days: int = 7) -> dict[str, Any]:
    pending_reviews = [item for item in student_verification_reviews if item.status == "pending"]
    open_reports = [item for item in user_reports if item.status in {"open", "reviewing"}]
    open_appeals = [item for item in appeals if item.status in {"open", "reviewing"}]
    active_session_count = sum(
        1 for item in seat_sessions.values() if item.status in {"active", "releasing", "handover_pending"}
    )
    return {
        "generated_at": iso(now()),
        "admin_user_id": admin_user_id,
        "summary": {
            "total_users": len(users),
            "active_users": sum(1 for item in users.values() if item.status == "active"),
            "blocked_users": sum(1 for item in users.values() if item.status == "blocked"),
            "student_verified_users": sum(1 for item in users.values() if item.is_student_verified),
            "pending_student_reviews": len(pending_reviews),
            "open_reports": len(open_reports),
            "open_appeals": len(open_appeals),
            "active_sessions": active_session_count,
            "open_releases": sum(1 for item in release_offers.values() if item.status in {"open", "claimed"}),
        },
        "users": [
            user_admin_summary(item)
            for item in sorted(users.values(), key=lambda user: user.created_at, reverse=True)
        ],
        "student_reviews": [
            student_review_payload(item)
            for item in sorted(student_verification_reviews, key=lambda review: review.submitted_at, reverse=True)
        ],
        "user_reports": [
            report_payload(item)
            for item in sorted(user_reports, key=lambda report: report.created_at, reverse=True)
        ],
        "appeals": [
            appeal_payload(item)
            for item in sorted(appeals, key=lambda appeal: appeal.created_at, reverse=True)
        ],
        "occupancy_trends": occupancy_trends(days),
        "demo_robot": demo_robot_status_payload(),
    }


def upsert_student_verification_review(
    user: User,
    verification: Verification,
    image_base64: str | None = None,
    image_mime_type: str | None = None,
) -> StudentVerificationReview:
    evidence_image_base64 = ""
    evidence_mime_type = ""
    if image_base64:
        evidence_image_base64, evidence_mime_type, _ = normalized_image_payload(image_base64, image_mime_type)

    existing = next(
        (
            item
            for item in student_verification_reviews
            if item.user_id == user.user_id and item.status == "pending"
        ),
        None,
    )
    if existing:
        existing.student_id = user.student_id
        existing.verification = verification
        existing.submitted_at = verification.checked_at
        existing.admin_note = ""
        if evidence_image_base64:
            existing.evidence_image_base64 = evidence_image_base64
            existing.evidence_mime_type = evidence_mime_type
        return existing

    review = StudentVerificationReview(
        review_id=f"student_review_{uuid4().hex[:10]}",
        user_id=user.user_id,
        student_id=user.student_id,
        status="pending",
        submitted_at=verification.checked_at,
        verification=verification,
        evidence_image_base64=evidence_image_base64,
        evidence_mime_type=evidence_mime_type,
    )
    student_verification_reviews.append(review)
    return review


def user_can_see_release(user: User | None, release: ReleaseOffer) -> bool:
    if release.status not in {"open", "claimed"}:
        return False
    if not user:
        return release.status == "open" and now() >= parse_dt(release.priority_until)
    if release.occupant_user_id == user.user_id:
        return True
    if any(entry.user_id == user.user_id for entry in release.queue):
        return True
    if release.status == "claimed":
        return False
    if user.is_student_verified:
        return True
    return now() >= parse_dt(release.priority_until)


def ensure_release_notifications(release: ReleaseOffer) -> None:
    if release.status != "open":
        return
    general_window_open = now() >= parse_dt(release.priority_until)
    room_item = require_room(release.room_id)
    for user in users.values():
        if release.room_id not in user.favorite_room_ids:
            continue
        if user.user_id == release.occupant_user_id:
            continue
        if not release_notification_allowed(user):
            continue
        if not user.is_student_verified and not general_window_open:
            continue
        add_notification(
            user.user_id,
            "release",
            "收藏自修室有座位準備釋出",
            f"{room_item.name_zh} 有座位約 {release.expected_release_at} 釋出。",
            room_id=release.room_id,
            release_id=release.release_id,
            dedupe_key=f"release:{release.release_id}:{user.user_id}",
        )


def queue_entries_for_payload(release: ReleaseOffer, user_id: str | None = None) -> list[dict[str, Any]]:
    live = [entry for entry in release.queue if entry.status in {"waiting", "active_claim", "accepted"}]
    result: list[dict[str, Any]] = []
    for index, entry in enumerate(sorted(live, key=lambda item: item.joined_at)):
        is_current_user = bool(user_id and entry.user_id == user_id)
        result.append(
            {
                "queue_id": entry.queue_id if is_current_user else None,
                "status": entry.status,
                "joined_at": entry.joined_at,
                "position": index + 1,
                "claim_expires_at": entry.claim_expires_at if is_current_user else None,
                "arrival_expires_at": entry.arrival_expires_at if is_current_user else None,
                "is_current_user": is_current_user,
            }
        )
    return result


def release_payload(release: ReleaseOffer, user_id: str | None = None) -> dict[str, Any]:
    room_item = require_room(release.room_id)
    opening_status = study_room_open_status(release.room_id)
    entries = queue_entries_for_payload(release, user_id=user_id)
    my_entry = next(
        (
            entry
            for entry in release.queue
            if user_id and entry.user_id == user_id and entry.status in {"waiting", "active_claim", "accepted"}
        ),
        None,
    )
    viewer_is_occupant = bool(user_id and release.occupant_user_id == user_id)
    viewer_is_accepted = bool(user_id and release.accepted_user_id == user_id)
    can_see_exact_seat = viewer_is_occupant or viewer_is_accepted
    return release.model_dump(exclude={"queue", "seat_number", "occupant_user_id", "accepted_user_id"}) | {
        "seat_number": release.seat_number if can_see_exact_seat else None,
        "seat_label": f"{release.seat_number} 號座位" if can_see_exact_seat else "座位資料於接受後顯示",
        "occupant_user_id": release.occupant_user_id if viewer_is_occupant else None,
        "accepted_user_id": release.accepted_user_id if viewer_is_accepted or viewer_is_occupant else None,
        "is_mine": viewer_is_occupant,
        "is_accepted_by_me": viewer_is_accepted,
        "room_name": room_item.name,
        "room_name_zh": room_item.name_zh,
        "district": room_item.district,
        "district_zh": room_item.district_zh,
        "room_open_status": opening_status,
        "queue": entries,
        "queue_count": len(entries),
        "my_queue_status": my_entry.status if my_entry else None,
        "my_queue_position": next((entry["position"] for entry in entries if entry["is_current_user"]), None),
        "can_accept": bool(
            (opening_status["is_open"] or DISABLE_OPENING_HOURS_FOR_TESTING)
            and my_entry
            and my_entry.status == "active_claim"
        ),
        "can_confirm_handover": bool(
            (opening_status["is_open"] or DISABLE_OPENING_HOURS_FOR_TESTING)
            and (release.accepted_user_id == user_id or release.occupant_user_id == user_id)
            and release.status == "claimed"
            and parse_dt(release.expected_release_at) <= now()
        ),
    }


def promote_next_waiting(release: ReleaseOffer) -> None:
    if any(entry.status in {"active_claim", "accepted"} for entry in release.queue):
        return
    waiting = next((entry for entry in sorted(release.queue, key=lambda item: item.joined_at) if entry.status == "waiting"), None)
    if not waiting:
        release.status = "open"
        release.accepted_user_id = None
        return
    waiting.status = "active_claim"
    waiting.claim_expires_at = iso(now() + timedelta(minutes=3))
    add_notification(
        waiting.user_id,
        "queue_promoted",
        "輪候已輪到你",
        "前一位已取消或未確認，請盡快接受座位。",
        room_id=release.room_id,
        release_id=release.release_id,
        dedupe_key=f"promoted:{release.release_id}:{waiting.user_id}:{waiting.queue_id}",
    )


def release_participants(release: ReleaseOffer) -> set[str]:
    participants = {release.occupant_user_id}
    if release.accepted_user_id:
        participants.add(release.accepted_user_id)
    return participants


def close_release_chat(release: ReleaseOffer, *, sealed: bool = False) -> None:
    release.chat_closed_at = release.chat_closed_at or iso(now())
    release.chat_sealed = release.chat_sealed or sealed
    for message in release.chat_messages:
        if message.status == "active":
            message.status = "sealed" if sealed else "deleted"


def chat_messages_payload(release: ReleaseOffer, user_id: str) -> dict[str, Any]:
    if user_id not in release_participants(release):
        raise HTTPException(status_code=403, detail="Only handover participants can access this chat")
    visible_messages = [
        message.model_dump()
        for message in release.chat_messages
        if message.status == "active" or release.chat_sealed
    ]
    return {
        "release_id": release.release_id,
        "handover_id": release.handover_id,
        "closed": bool(release.chat_closed_at or release.status in {"completed", "cancelled", "expired"}),
        "sealed": release.chat_sealed,
        "messages": visible_messages,
    }


def cancel_releasing_session(release: ReleaseOffer) -> None:
    old_session = seat_sessions.get(release.session_id)
    if old_session and old_session.status in {"active", "releasing", "handover_pending"}:
        old_session.status = "cancelled"
        old_session.release_id = None


def cancel_release_handover(release: ReleaseOffer, handover_status: Literal["cancelled", "disputed"] = "cancelled") -> None:
    release.status = "cancelled"
    release.accepted_user_id = None
    release.occupant_confirmed_at = None
    release.seeker_confirmed_at = None
    for entry in release.queue:
        if entry.status in {"waiting", "active_claim", "accepted"}:
            entry.status = "cancelled"
    cancel_releasing_session(release)
    close_release_chat(release, sealed=handover_status == "disputed")
    if release.handover_id and release.handover_id in handover_records:
        handover_records[release.handover_id].status = handover_status


def cancel_claim_keep_owner_until_expected(release: ReleaseOffer) -> None:
    release.status = "cancelled"
    release.accepted_user_id = None
    release.occupant_confirmed_at = None
    release.seeker_confirmed_at = None
    for entry in release.queue:
        if entry.status in {"waiting", "active_claim", "accepted"}:
            entry.status = "cancelled"
    if release.handover_id and release.handover_id in handover_records:
        handover_records[release.handover_id].status = "cancelled"
    close_release_chat(release, sealed=False)
    old_session = seat_sessions.get(release.session_id)
    if old_session and old_session.status in {"active", "handover_pending"}:
        old_session.status = "releasing"
        old_session.release_id = release.release_id


def expire_open_release_if_stale(release: ReleaseOffer, current: datetime) -> bool:
    live_entries = [entry for entry in release.queue if entry.status in {"waiting", "active_claim", "accepted"}]
    if release.status != "open" or live_entries:
        return False
    if parse_dt(release.expected_release_at) > current:
        return False
    release.status = "expired"
    release.accepted_user_id = None
    release.occupant_confirmed_at = None
    release.seeker_confirmed_at = None
    cancel_releasing_session(release)
    add_notification(
        release.occupant_user_id,
        "release_expired",
        "座位釋出已逾時",
        "預定釋出時間前未有人接位，系統已取消此座位登記。",
        room_id=release.room_id,
        release_id=release.release_id,
        dedupe_key=f"release-expired:{release.release_id}",
    )
    return True


def expire_cancelled_release_if_due(release: ReleaseOffer, current: datetime) -> bool:
    if release.status != "cancelled":
        return False
    old_session = seat_sessions.get(release.session_id)
    if not old_session or old_session.release_id != release.release_id or old_session.status != "releasing":
        return False
    if parse_dt(release.expected_release_at) > current:
        return False
    cancel_releasing_session(release)
    add_notification(
        release.occupant_user_id,
        "release_cancelled_due",
        "座位登記已結束",
        "接位已取消且預計離開時間已到，系統已結束你的座位登記。",
        room_id=release.room_id,
        release_id=release.release_id,
        dedupe_key=f"release-cancelled-due:{release.release_id}",
    )
    return True


def expire_stale_claims() -> None:
    current = now()
    changed = False
    for release in release_offers.values():
        if release.status == "expired":
            old_session = seat_sessions.get(release.session_id)
            if old_session and old_session.status in {"active", "releasing", "handover_pending"}:
                cancel_releasing_session(release)
                changed = True
        if expire_cancelled_release_if_due(release, current):
            changed = True
        if release.chat_closed_at and not release.chat_sealed:
            try:
                if parse_dt(release.chat_closed_at) + timedelta(hours=24) < current and release.chat_messages:
                    release.chat_messages = []
                    changed = True
            except ValueError:
                pass
        if release.status not in {"open", "claimed"}:
            continue

        expired_active = [
            entry
            for entry in release.queue
            if entry.status == "active_claim"
            and entry.claim_expires_at
            and parse_dt(entry.claim_expires_at) < current
        ]
        for entry in expired_active:
            entry.status = "expired"
            changed = True
            add_notification(
                entry.user_id,
                "claim_expired",
                "座位預訂已逾時",
                "你未在限時內接位，系統已取消此次接位。",
                room_id=release.room_id,
                release_id=release.release_id,
                dedupe_key=f"claim-expired:{release.release_id}:{entry.queue_id}",
            )

        accepted_entry = next(
            (
                entry
                for entry in release.queue
                if entry.status == "accepted"
                and entry.arrival_expires_at
                and parse_dt(entry.arrival_expires_at) < current
            ),
            None,
        )
        if accepted_entry:
            accepted_entry.status = "expired"
            expired_handover_id = release.handover_id
            cancel_release_handover(release, handover_status="cancelled")
            changed = True
            add_notification(
                accepted_entry.user_id,
                "arrival_expired",
                "交接已自動取消",
                "預定時間後 10 分鐘內未完成雙方確認，系統已取消此次交接，未扣信用分。",
                room_id=release.room_id,
                release_id=release.release_id,
                handover_id=expired_handover_id,
                dedupe_key=f"arrival-expired:{release.release_id}:{accepted_entry.queue_id}",
            )
            add_notification(
                release.occupant_user_id,
                "handover_auto_cancelled",
                "交接已自動取消",
                "預定時間後 10 分鐘內未完成雙方確認，系統已取消你的座位登記，未扣任何信用分。",
                room_id=release.room_id,
                release_id=release.release_id,
                handover_id=expired_handover_id,
                dedupe_key=f"seeker-no-show:{release.release_id}:{accepted_entry.queue_id}",
            )

        if expired_active and not accepted_entry:
            promote_next_waiting(release)
        if expire_open_release_if_stale(release, current):
            changed = True

    if changed:
        save_state()


def get_or_create_handover(release: ReleaseOffer) -> HandoverRecord:
    if release.handover_id and release.handover_id in handover_records:
        return handover_records[release.handover_id]
    if not release.accepted_user_id:
        raise HTTPException(status_code=409, detail="No accepted seeker for this release")
    handover = HandoverRecord(
        handover_id=f"handover_{uuid4().hex[:10]}",
        release_id=release.release_id,
        room_id=release.room_id,
        seat_number=release.seat_number,
        from_user_id=release.occupant_user_id,
        to_user_id=release.accepted_user_id,
        status="pending",
        expected_handover_at=release.expected_release_at,
        report_available_at=iso(parse_dt(release.expected_release_at) + timedelta(minutes=2)),
    )
    release.handover_id = handover.handover_id
    handover_records[handover.handover_id] = handover
    return handover


def env_flag(name: str) -> bool:
    return os.getenv(name, "").strip().lower() in TRUTHY_ENV_VALUES


load_state()

app = FastAPI(title="EasyStudy API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": "EasyStudy API",
        "storage": store.backend,
        "rooms": len(ROOM_CATALOG),
    }


@app.post("/api/auth/human-challenge")
def create_human_challenge() -> HumanChallengeResponse:
    cleanup_auth_challenges()
    question, answer = create_human_question()
    challenge_id = f"human_{uuid4().hex[:12]}"
    expires_at = new_expiry(AUTH_HUMAN_CHALLENGE_TTL_SECONDS)
    human_challenges[challenge_id] = {
        "answer_hash": hash_password(answer),
        "expires_at": expires_at,
        "attempts": 0,
    }
    return HumanChallengeResponse(challenge_id=challenge_id, question=question, expires_at=iso(expires_at))


@app.post("/api/auth/human-challenge/verify")
def verify_human_challenge(request: HumanChallengeVerifyRequest) -> HumanChallengeVerifyResponse:
    cleanup_auth_challenges()
    record = human_challenges.get(request.challenge_id)
    if not record:
        raise HTTPException(status_code=403, detail="人機驗證已過期，請重新載入。")
    record["attempts"] = int(record.get("attempts") or 0) + 1
    if record["attempts"] > 5:
        human_challenges.pop(request.challenge_id, None)
        raise HTTPException(status_code=403, detail="人機驗證嘗試次數太多，請換一題。")
    if not verify_password(request.answer.strip(), str(record.get("answer_hash") or "")):
        raise HTTPException(status_code=403, detail="答案不正確，請再試一次。")

    human_challenges.pop(request.challenge_id, None)
    return issue_human_verification_token()


@app.post("/api/auth/turnstile/verify")
def verify_turnstile_challenge(request: Request, payload: TurnstileVerifyRequest) -> HumanChallengeVerifyResponse:
    verify_turnstile_with_aulama(request, payload.turnstile_token)
    return issue_human_verification_token()


@app.post("/api/auth/email-code")
def send_email_code(request: EmailCodeRequest) -> EmailCodeResponse:
    validate_human_verification_token(request.human_verification_token)
    return issue_email_code(str(request.email), request.purpose)


@app.post("/api/auth/email-code/verify")
def verify_email_code(request: EmailCodeVerifyRequest) -> EmailCodeVerifyResponse:
    return issue_email_verification_token(str(request.email), request.email_code_id, request.email_code)


@app.post("/api/auth/register")
def register(request: RegisterRequest) -> AuthResponse:
    email = request.email.lower()
    if any(user.email.lower() == email for user in users.values()):
        raise HTTPException(status_code=409, detail="Email is already registered")
    validate_human_verification_token(request.human_verification_token)
    verification = issue_email_verification_token(
        email,
        request.email_code_id or "",
        request.email_code or "",
    )
    consume_email_verification_token(verification.email_verification_token, email)
    user_id = f"user_{uuid4().hex[:10]}"
    user = User(
        user_id=user_id,
        display_name=request.display_name.strip(),
        student_id=request.student_id.strip(),
        email=email,
    )
    users[user_id] = user
    password_hashes[user_id] = hash_password(request.password)
    token = secrets.token_urlsafe(32)
    tokens[token] = user_id
    save_state()
    return AuthResponse(user=user, token=token, storage_backend=store.backend)


@app.post("/api/auth/login")
def login(request: LoginRequest) -> AuthResponse:
    email = request.email.lower()
    if email in {SCRIPTED_DEMO_OWNER_EMAIL, SCRIPTED_DEMO_STUDENT_EMAIL}:
        ensure_scripted_demo_accounts(reset_flow=False)
    user = next((item for item in users.values() if item.email.lower() == email), None)
    if not user or not verify_password(request.password, password_hashes.get(user.user_id, "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = secrets.token_urlsafe(32)
    tokens[token] = user.user_id
    if user.is_student_verified:
        sync_aulama_student_role(user)
    return AuthResponse(user=user, token=token, storage_backend=store.backend)


def auth_response_from_firebase_account(
    account: dict[str, Any],
    email_verification_token: str | None = None,
) -> AuthResponse:
    email = normalize_email_address(str(account.get("email") or ""))
    existing_user = find_user_by_email(email)
    provider_ids = set(account.get("provider_ids") or [])
    is_password_account = "password" in provider_ids
    if not existing_user and is_password_account and not account.get("email_verified", False):
        consume_email_verification_token(email_verification_token, email)
    user = user_from_firebase_account(account)
    token = secrets.token_urlsafe(32)
    tokens[token] = user.user_id
    if user.is_student_verified:
        sync_aulama_student_role(user)
    save_state()
    return AuthResponse(user=user, token=token, storage_backend=store.backend)


@app.post("/api/auth/firebase")
def login_with_firebase(request: FirebaseLoginRequest) -> AuthResponse:
    account = firebase_auth_lookup(request.id_token)
    return auth_response_from_firebase_account(account, request.email_verification_token)


@app.post("/api/auth/google")
def login_with_google(request: GoogleLoginRequest) -> AuthResponse:
    account = firebase_auth_lookup(request.id_token, required_provider="google.com")
    return auth_response_from_firebase_account(account)


@app.post("/api/auth/aulama-token")
def login_with_aulama_token(request: FirebaseLoginRequest) -> AuthResponse:
    account = firebase_auth_lookup(request.id_token)
    return auth_response_from_firebase_account(account, request.email_verification_token)


@app.post("/api/auth/aulama-session")
def login_with_aulama_session(cookie: str | None = Header(default=None)) -> AuthResponse:
    session = aulama_session(cookie)
    if not session:
        raise HTTPException(status_code=401, detail="Aulama ID session is required")
    user = user_from_aulama_session(session)
    token = secrets.token_urlsafe(32)
    tokens[token] = user.user_id
    if user.is_student_verified:
        sync_aulama_student_role(user)
    save_state()
    return AuthResponse(user=user, token=token, storage_backend=store.backend)


@app.get("/api/rooms")
def list_rooms(
    search: str = "",
    user_id: str | None = None,
) -> list[dict[str, Any]]:
    maybe_run_demo_robot()
    expire_stale_claims()
    query = search.strip().lower()
    if user_id:
        require_user(user_id, allow_blocked=True)
    rooms = ROOM_CATALOG
    if query:
        rooms = [
            item
            for item in rooms
            if query in " ".join([item.name, item.name_zh, item.district, item.district_zh, item.region, item.address]).lower()
        ]
    return [room_summary(item, user_id=user_id) for item in rooms]


@app.get("/api/rooms/{room_id}")
def get_room(room_id: str, user_id: str | None = None) -> dict[str, Any]:
    maybe_run_demo_robot()
    expire_stale_claims()
    room_item = require_room(room_id)
    if user_id:
        require_user(user_id, allow_blocked=True)
    active = active_session_for_user(user_id) if user_id else None
    return room_summary(room_item, user_id=user_id) | {
        "my_active_session": active.model_dump() if active and active.room_id == room_id else None,
    }


@app.get("/api/rooms/{room_id}/seat-map")
def get_seat_map(room_id: str, user_id: str) -> dict[str, Any]:
    require_room(room_id)
    require_user(user_id)
    active = active_session_for_user(user_id)
    seats = []
    for number in range(1, 171):
        status = "current_user" if active and active.room_id == room_id and active.seat_number == number else "private"
        seats.append({"seat_number": number, "status": status, "label": str(number)})
    return {"room_id": room_id, "seats": seats}


@app.post("/api/seat-sessions")
def create_seat_session(request: SeatSessionRequest) -> dict[str, Any]:
    require_room(request.room_id)
    user = require_user(request.user_id)
    demo_mode = demo_mode_allowed(user, request.demo)
    if not demo_mode:
        require_room_open(request.room_id, "登記座位")
    if active_session_for_user(user.user_id):
        raise HTTPException(status_code=409, detail="You already have an active seat session")
    if seat_is_occupied(request.room_id, request.seat_number):
        raise HTTPException(status_code=409, detail="This seat has already been registered by another app user")
    verification: Verification | None = None
    verification_status: VerificationStatus = "waived" if user.is_student_verified else "pending"
    if user.is_student_verified:
        verification_status = "waived"
    else:
        verification = verification_from_request(
            request.local_verification,
            request.photo_hint,
            image_base64=request.image_base64,
            image_mime_type=request.image_mime_type,
        )
        if verification.status != "verified":
            raise HTTPException(status_code=409, detail="Photo verification requires a clearer seat photo")
        verification_status = verification.status
    session = SeatSession(
        session_id=f"session_{uuid4().hex[:10]}",
        room_id=request.room_id,
        seat_number=request.seat_number,
        user_id=user.user_id,
        status="active",
        registered_at=iso(now()),
        verification_status=verification_status,
        verification=verification,
    )
    seat_sessions[session.session_id] = session
    user.seats_shared += 1
    save_state()
    return {"session": session.model_dump(), "room": get_room(request.room_id, user_id=user.user_id)}


@app.post("/api/seat-sessions/{session_id}/release")
def release_seat(session_id: str, request: ReleaseSeatRequest) -> dict[str, Any]:
    user = require_user(request.user_id)
    session = seat_sessions.get(session_id)
    if not session or session.user_id != user.user_id or session.status not in {"active", "releasing"}:
        raise HTTPException(status_code=404, detail="Active seat session not found")
    demo_mode = demo_mode_allowed(user, request.demo)
    if not demo_mode:
        require_room_open(session.room_id, "設定釋出座位")
    current = now()
    expected = parse_dt(request.expected_release_at) if request.expected_release_at else current + timedelta(minutes=request.minutes_from_now or 10)
    if expected > current + timedelta(minutes=MAX_RELEASE_MINUTES):
        raise HTTPException(status_code=409, detail="釋出時間最多只可設定 360 分鐘（6 小時）後。")
    if not demo_mode and expected < current + timedelta(minutes=10):
        raise HTTPException(status_code=409, detail="Release time must be at least 10 minutes from now")
    close_deadline = current_open_release_deadline(session.room_id, current)
    if not demo_mode and close_deadline and expected > close_deadline:
        raise HTTPException(status_code=409, detail="釋出時間最多只可設定到自修室關門前 30 分鐘。")
    if not demo_mode and not release_time_allows_handover(session.room_id, expected):
        raise HTTPException(status_code=409, detail="釋出時間需要在自修室開放時間內，並預留至少 30 分鐘完成交接。")
    if session.release_id and session.release_id in release_offers:
        release = release_offers[session.release_id]
        release.expected_release_at = iso(expected)
        release.priority_until = iso(current + timedelta(minutes=1))
        release.status = "open"
        release.accepted_user_id = None
        release.occupant_confirmed_at = None
        release.seeker_confirmed_at = None
        release.chat_messages = []
        release.chat_closed_at = None
        release.chat_sealed = False
        if release.handover_id and release.handover_id in handover_records:
            handover_records[release.handover_id].status = "cancelled"
        release.handover_id = None
        for entry in release.queue:
            if entry.status in {"waiting", "active_claim", "accepted"}:
                entry.status = "cancelled"
                entry.claim_expires_at = None
                entry.arrival_expires_at = None
    else:
        release = ReleaseOffer(
            release_id=f"release_{uuid4().hex[:10]}",
            session_id=session.session_id,
            room_id=session.room_id,
            seat_number=session.seat_number,
            occupant_user_id=user.user_id,
            expected_release_at=iso(expected),
            priority_until=iso(current + timedelta(minutes=1)),
            created_at=iso(current),
        )
        release_offers[release.release_id] = release
        session.release_id = release.release_id
    session.status = "releasing"
    ensure_release_notifications(release)
    save_state()
    return {"release": release_payload(release, user_id=user.user_id), "session": session.model_dump()}


@app.get("/api/releases")
def list_releases(room_id: str | None = None, user_id: str | None = None) -> list[dict[str, Any]]:
    maybe_run_demo_robot()
    expire_stale_claims()
    user = require_user(user_id, allow_blocked=True) if user_id else None
    result: list[dict[str, Any]] = []
    for release in sorted(release_offers.values(), key=lambda item: item.expected_release_at):
        if room_id and release.room_id != room_id:
            continue
        ensure_release_notifications(release)
        if user_can_see_release(user, release):
            result.append(release_payload(release, user_id=user.user_id if user else None))
    save_state()
    return result


@app.post("/api/releases/{release_id}/queue")
def join_release_queue(release_id: str, request: UserActionRequest) -> dict[str, Any]:
    expire_stale_claims()
    user = require_user(request.user_id)
    with release_claim_lock:
        release = release_offers.get(release_id)
        if not release or release.status != "open":
            raise HTTPException(status_code=404, detail="Release offer is not open")
        demo_mode = demo_mode_allowed(user, request.demo)
        if not demo_mode:
            require_room_open(release.room_id, "接位")
        if release.occupant_user_id == user.user_id:
            raise HTTPException(status_code=409, detail="You cannot claim your own seat")
        if not user_can_see_release(user, release):
            raise HTTPException(status_code=403, detail="This release is still in the student priority window")
        current = now()
        if parse_dt(release.expected_release_at) <= current:
            expire_open_release_if_stale(release, current)
            save_state()
            raise HTTPException(status_code=409, detail="This release offer has expired")
        if release.accepted_user_id:
            raise HTTPException(status_code=409, detail="This seat has already been claimed")
        existing = next((entry for entry in release.queue if entry.user_id == user.user_id and entry.status in {"waiting", "active_claim", "accepted"}), None)
        if existing:
            return release_payload(release, user_id=user.user_id)
        for entry in release.queue:
            if entry.status in {"waiting", "active_claim", "accepted"}:
                entry.status = "cancelled"
        entry = QueueEntry(
            queue_id=f"queue_{uuid4().hex[:10]}",
            user_id=user.user_id,
            status="accepted",
            joined_at=iso(current),
            arrival_expires_at=iso(parse_dt(release.expected_release_at) + (timedelta(seconds=30) if demo_mode else timedelta(minutes=10))),
        )
        release.queue.append(entry)
        release.accepted_user_id = user.user_id
        release.status = "claimed"
        release.chat_messages = []
        release.chat_closed_at = None
        release.chat_sealed = False
        handover = get_or_create_handover(release)
        session = seat_sessions.get(release.session_id)
        if session:
            session.status = "handover_pending"
        add_notification(
            release.occupant_user_id,
            "reserved",
            "你準備釋出的座位已有人接手",
            f"{user.display_name} 已搶到此座位，請按時到場完成交接。",
            room_id=release.room_id,
            release_id=release.release_id,
            handover_id=handover.handover_id,
            dedupe_key=f"reserved:{release.release_id}:{user.user_id}",
        )
        add_notification(
            user.user_id,
            "claim_accepted",
            "你已成功搶到座位",
            "請準時到場，並與原用戶完成雙方確認。",
            room_id=release.room_id,
            release_id=release.release_id,
            handover_id=handover.handover_id,
            dedupe_key=f"claimed:{release.release_id}:{user.user_id}",
        )
        save_state()
        return release_payload(release, user_id=user.user_id)


@app.post("/api/releases/{release_id}/cancel")
def cancel_release_queue(release_id: str, request: UserActionRequest) -> dict[str, Any]:
    expire_stale_claims()
    user = require_user(request.user_id)
    release = release_offers.get(release_id)
    if not release:
        raise HTTPException(status_code=404, detail="Release offer not found")
    demo_mode = demo_mode_allowed(user, request.demo)
    current = now()
    if user.user_id == release.occupant_user_id:
        if release.status != "open" or release.accepted_user_id:
            raise HTTPException(status_code=409, detail="This release already has a claimant and cannot be cancelled normally")
        if parse_dt(release.expected_release_at) <= current:
            expire_open_release_if_stale(release, current)
            save_state()
            raise HTTPException(status_code=409, detail="This release is already due")
        release.status = "cancelled"
        old_session = seat_sessions.get(release.session_id)
        if old_session and old_session.user_id == user.user_id:
            old_session.status = "active"
            old_session.release_id = None
        add_notification(
            user.user_id,
            "release_cancelled",
            "座位釋出已取消",
            "你仍然保留目前座位；如稍後離開，請重新設定釋出時間。",
            room_id=release.room_id,
            release_id=release.release_id,
            dedupe_key=f"release-cancelled:{release.release_id}:{current.isoformat()}",
        )
        save_state()
        return release_payload(release, user_id=user.user_id)
    entry = next((item for item in release.queue if item.user_id == user.user_id and item.status in {"waiting", "active_claim", "accepted"}), None)
    if not entry:
        raise HTTPException(status_code=409, detail="No active queue entry")
    previous_entry_status = entry.status
    entry.status = "cancelled"
    if release.accepted_user_id == user.user_id:
        remaining = parse_dt(release.expected_release_at) - current
        reopen_threshold = timedelta(seconds=30) if demo_mode else timedelta(minutes=3)
        if remaining > reopen_threshold:
            release.accepted_user_id = None
            release.status = "open"
            if release.handover_id and release.handover_id in handover_records:
                handover_records[release.handover_id].status = "cancelled"
            release.handover_id = None
            release.occupant_confirmed_at = None
            release.seeker_confirmed_at = None
            release.chat_messages = []
            release.chat_closed_at = None
            release.chat_sealed = False
            old_session = seat_sessions.get(release.session_id)
            if old_session:
                old_session.status = "releasing"
            add_notification(
                release.occupant_user_id,
                "claim_cancelled_reopen",
                "接位用戶已取消",
                "距離預計交接時間仍超過 3 分鐘，座位已重新公開給其他用戶接位。",
                room_id=release.room_id,
                release_id=release.release_id,
                dedupe_key=f"claim-cancel-reopen:{release.release_id}:{entry.queue_id}",
            )
        else:
            cancel_claim_keep_owner_until_expected(release)
            add_notification(
                release.occupant_user_id,
                "claim_cancelled_late",
                "接位用戶已取消",
                "距離預計交接時間不足 3 分鐘，系統已取消此次交接；預計時間到達後會結束你的座位登記。",
                room_id=release.room_id,
                release_id=release.release_id,
                dedupe_key=f"claim-cancel-late:{release.release_id}:{entry.queue_id}",
            )
    elif previous_entry_status == "active_claim":
        promote_next_waiting(release)
    save_state()
    return release_payload(release, user_id=user.user_id)


@app.post("/api/releases/{release_id}/accept")
def accept_release_claim(release_id: str, request: UserActionRequest) -> dict[str, Any]:
    expire_stale_claims()
    user = require_user(request.user_id)
    release = release_offers.get(release_id)
    if not release:
        raise HTTPException(status_code=404, detail="Release offer not found")
    demo_mode = demo_mode_allowed(user, request.demo)
    if not demo_mode:
        require_room_open(release.room_id, "接受座位")
    if release.status == "claimed" and release.accepted_user_id == user.user_id:
        handover = get_or_create_handover(release)
        save_state()
        return release_payload(release, user_id=user.user_id)
    if parse_dt(release.expected_release_at) < now():
        expire_open_release_if_stale(release, now())
        save_state()
        raise HTTPException(status_code=409, detail="This release offer has expired")
    entry = next((item for item in release.queue if item.user_id == user.user_id and item.status == "active_claim"), None)
    if not entry:
        raise HTTPException(status_code=409, detail="No active claim for this user")
    entry.status = "accepted"
    entry.arrival_expires_at = iso(parse_dt(release.expected_release_at) + (timedelta(seconds=30) if demo_mode else timedelta(minutes=2)))
    release.accepted_user_id = user.user_id
    release.status = "claimed"
    handover = get_or_create_handover(release)
    add_notification(
        release.occupant_user_id,
        "claim_accepted",
        "座位預訂已確認",
        f"{user.display_name} 已確認會到場，請按時交接。",
        room_id=release.room_id,
        release_id=release.release_id,
        handover_id=handover.handover_id,
        dedupe_key=f"accepted:{release.release_id}:{user.user_id}",
    )
    save_state()
    return release_payload(release, user_id=user.user_id)


@app.post("/api/handovers/{release_id}/confirm")
def confirm_handover(release_id: str, request: UserActionRequest) -> dict[str, Any]:
    expire_stale_claims()
    user = require_user(request.user_id)
    release = release_offers.get(release_id)
    if not release or release.status != "claimed" or not release.accepted_user_id:
        raise HTTPException(status_code=404, detail="Claimed release not found")
    demo_mode = demo_mode_allowed(user, request.demo)
    if not demo_mode:
        require_room_open(release.room_id, "確認交接")
    if not demo_mode and parse_dt(release.expected_release_at) > now():
        raise HTTPException(status_code=409, detail="Handover can be confirmed at the expected release time")
    handover = get_or_create_handover(release)
    stamp = iso(now())
    if user.user_id == release.occupant_user_id:
        release.occupant_confirmed_at = stamp
        handover.occupant_confirmed_at = stamp
    elif user.user_id == release.accepted_user_id:
        release.seeker_confirmed_at = stamp
        handover.seeker_confirmed_at = stamp
    else:
        raise HTTPException(status_code=403, detail="Only handover participants can confirm")
    if release.occupant_confirmed_at and release.seeker_confirmed_at:
        release.status = "completed"
        close_release_chat(release, sealed=False)
        handover.status = "completed"
        handover.completed_at = stamp
        old_session = seat_sessions.get(release.session_id)
        if old_session:
            old_session.status = "completed"
        new_session = SeatSession(
            session_id=f"session_{uuid4().hex[:10]}",
            room_id=release.room_id,
            seat_number=release.seat_number,
            user_id=release.accepted_user_id,
            status="active",
            registered_at=stamp,
            verification_status="not_required",
        )
        seat_sessions[new_session.session_id] = new_session
        users[release.accepted_user_id].successful_claims += 1
        for entry in release.queue:
            if entry.user_id == release.accepted_user_id:
                entry.status = "completed"
        add_notification(
            release.accepted_user_id,
            "handover_completed",
            "交接已完成",
            "座位已登記至你的帳號，你目前是正在使用座位的用戶。",
            room_id=release.room_id,
            release_id=release.release_id,
            handover_id=handover.handover_id,
            dedupe_key=f"completed:{handover.handover_id}:{release.accepted_user_id}",
        )
    save_state()
    return {"release": release_payload(release, user_id=user.user_id), "handover": handover.model_dump()}


@app.get("/api/releases/{release_id}/chat")
def get_release_chat(release_id: str, user_id: str) -> dict[str, Any]:
    expire_stale_claims()
    require_user(user_id, allow_blocked=True)
    release = release_offers.get(release_id)
    if not release or release.status not in {"claimed", "completed", "cancelled"}:
        raise HTTPException(status_code=404, detail="Handover chat not found")
    return chat_messages_payload(release, user_id)


@app.post("/api/releases/{release_id}/chat")
def send_release_chat_message(release_id: str, request: ChatMessageRequest) -> dict[str, Any]:
    expire_stale_claims()
    user = require_user(request.user_id)
    release = release_offers.get(release_id)
    if not release or release.status != "claimed" or not release.handover_id:
        raise HTTPException(status_code=404, detail="Active handover chat not found")
    if user.user_id not in release_participants(release):
        raise HTTPException(status_code=403, detail="Only handover participants can send chat messages")
    if release.chat_closed_at:
        raise HTTPException(status_code=409, detail="This handover chat is closed")
    body = request.body.strip()
    if not body:
        raise HTTPException(status_code=422, detail="Message cannot be empty")
    message = ChatMessage(
        message_id=f"chat_{uuid4().hex[:10]}",
        user_id=user.user_id,
        body=body,
        created_at=iso(now()),
    )
    release.chat_messages.append(message)
    notify_handover_chat_message(release, message, user)
    save_state()
    return chat_messages_payload(release, user.user_id)


@app.post("/api/rooms/{room_id}/availability-reports")
def report_availability(room_id: str, request: AvailabilityReportRequest) -> dict[str, Any]:
    require_room(room_id)
    user = require_user(request.user_id)
    if not demo_mode_allowed(user, request.demo):
        require_room_open(room_id, "回報現場佔用率")
    report_item = AvailabilityReport(
        report_id=f"availability_{uuid4().hex[:10]}",
        room_id=room_id,
        user_id=user.user_id,
        level=request.level,
        submitted_at=iso(now()),
        note=request.note,
    )
    availability_reports.append(report_item)
    user.reports_count += 1
    save_state()
    return {"report": report_item.model_dump(), "room": get_room(room_id, user_id=user.user_id)}


@app.post("/api/users/{user_id}/student-verification")
def verify_student(user_id: str, request: StudentVerificationRequest) -> dict[str, Any]:
    user = require_user(user_id, allow_blocked=True)
    if request.user_id != user_id:
        raise HTTPException(status_code=403, detail="User mismatch")
    verification = verification_from_request(
        request.local_verification,
        request.photo_hint,
        student_card=True,
        image_base64=request.image_base64,
        image_mime_type=request.image_mime_type,
    )
    if request.student_id:
        user.student_id = request.student_id
    user.student_verification_status = "verified" if verification.status == "verified" else "pending"
    user.is_student_verified = verification.status == "verified"
    review: StudentVerificationReview | None = None
    if verification.status == "verified":
        if verification.details:
            user.verified_student_name = verification.details.student_name
            user.verified_school_name = verification.details.school_match or verification.details.school_name
            user.verified_school_source = verification.details.school_verification_source
        for item in student_verification_reviews:
            if item.user_id == user.user_id and item.status == "pending":
                item.status = "approved"
                item.reviewed_at = verification.checked_at
                item.reviewed_by = "ai"
                item.admin_note = "AI verification passed."
    elif verification.status == "pending" or request.image_base64:
        user.student_verification_status = "pending"
        user.is_student_verified = False
        review = upsert_student_verification_review(user, verification, request.image_base64, request.image_mime_type)
        add_notification(
            user.user_id,
            "student_verification_manual_review",
            "學生身份已提交人工審核",
            "AI 未能自動通過學生證，管理員會在後台人工審核，通常需時約一個工作天。",
            dedupe_key=f"student-review-pending:{review.review_id}:{review.submitted_at}",
        )
    else:
        user.student_verification_status = "none"
        user.verified_student_name = ""
        user.verified_school_name = ""
        user.verified_school_source = ""
    sync_aulama_student_role(user)
    save_state()
    return {
        "user": user.model_dump(),
        "verification": verification.model_dump(),
        "manual_review": student_review_payload(review) if review else None,
    }


@app.post("/api/users/{user_id}/favorites/{room_id}")
def add_favorite(user_id: str, room_id: str) -> dict[str, Any]:
    user = require_user(user_id)
    require_room(room_id)
    if room_id not in user.favorite_room_ids:
        user.favorite_room_ids.append(room_id)
    save_state()
    return {"user": user.model_dump()}


@app.delete("/api/users/{user_id}/favorites/{room_id}")
def remove_favorite(user_id: str, room_id: str) -> dict[str, Any]:
    user = require_user(user_id)
    user.favorite_room_ids = [item for item in user.favorite_room_ids if item != room_id]
    save_state()
    return {"user": user.model_dump()}


@app.get("/api/users/{user_id}/notification-settings")
def get_notification_settings(user_id: str) -> dict[str, Any]:
    user = require_user(user_id, allow_blocked=True)
    user.release_notifications = normalize_release_notification_settings(user.release_notifications)
    save_state()
    return {"release_notifications": user.release_notifications.model_dump()}


@app.put("/api/users/{user_id}/notification-settings")
def update_notification_settings(user_id: str, request: ReleaseNotificationSettingsRequest) -> dict[str, Any]:
    user = require_user(user_id, allow_blocked=True)
    if not request.days:
        raise HTTPException(status_code=422, detail="At least one notification day is required")
    if not parse_hhmm(request.start_time) or not parse_hhmm(request.end_time):
        raise HTTPException(status_code=422, detail="Notification time must use HH:MM")
    settings = normalize_release_notification_settings(
        ReleaseNotificationSettings(
            enabled=request.enabled,
            days=list(dict.fromkeys(request.days)),
            start_time=request.start_time,
            end_time=request.end_time,
        )
    )
    user.release_notifications = settings
    save_state()
    return {"user": user.model_dump(), "release_notifications": settings.model_dump()}


@app.get("/api/users/{user_id}/notifications")
def list_notifications(user_id: str) -> dict[str, Any]:
    require_user(user_id, allow_blocked=True)
    expire_stale_claims()
    for release in release_offers.values():
        ensure_release_notifications(release)
    user_notifications = [item for item in notifications if item.user_id == user_id]
    user_notifications.sort(key=lambda item: item.created_at, reverse=True)
    save_state()
    return {
        "unread_count": sum(1 for item in user_notifications if not item.read_at),
        "items": [item.model_dump() for item in user_notifications[:50]],
    }


@app.post("/api/users/{user_id}/notifications/read")
def read_notifications(user_id: str) -> dict[str, Any]:
    require_user(user_id, allow_blocked=True)
    stamp = iso(now())
    for item in notifications:
        if item.user_id == user_id and not item.read_at:
            item.read_at = stamp
    save_state()
    return list_notifications(user_id)


@app.get("/api/users/{user_id}/profile")
def get_profile(user_id: str) -> dict[str, Any]:
    expire_stale_claims()
    user = require_user(user_id, allow_blocked=True)
    active = active_session_for_user(user_id)
    active_release = release_offers.get(active.release_id) if active and active.release_id else None
    records = [
        record.model_dump()
        for record in handover_records.values()
        if record.from_user_id == user_id or record.to_user_id == user_id
    ]
    records.sort(key=lambda item: item.get("completed_at") or "", reverse=True)
    return {
        "user": user.model_dump(),
        "active_session": active.model_dump() if active else None,
        "active_release": release_payload(active_release, user_id=user_id) if active_release else None,
        "handover_records": records,
        "reports_against_me": [public_report_payload(item) for item in user_reports if item.reported_user_id == user_id],
        "reports_made_by_me": [public_report_payload(item) for item in user_reports if item.reporter_user_id == user_id],
        "appeals": [item.model_dump() for item in appeals if item.user_id == user_id],
    }


@app.post("/api/handovers/{handover_id}/reports")
def report_handover(handover_id: str, request: HandoverReportRequest) -> dict[str, Any]:
    reporter = require_user(request.reporter_user_id)
    reported = require_user(request.reported_user_id, allow_blocked=True)
    handover = handover_records.get(handover_id)
    if not handover:
        raise HTTPException(status_code=404, detail="Handover record not found")
    reported_release = release_offers.get(handover.release_id)
    demo_mode = demo_mode_allowed(reporter, request.demo) and is_scripted_demo_user(reported)
    if reported_release and not demo_mode and parse_dt(reported_release.expected_release_at) + timedelta(minutes=2) > now():
        raise HTTPException(status_code=409, detail="Handover reports open 2 minutes after the expected handover time")
    participants = {handover.from_user_id, handover.to_user_id}
    if reporter.user_id not in participants or reported.user_id not in participants or reporter.user_id == reported.user_id:
        raise HTTPException(status_code=403, detail="Only participants can report each other")
    existing = next(
        (
            item
            for item in user_reports
            if item.handover_id == handover_id and item.reporter_user_id == reporter.user_id
        ),
        None,
    )
    if existing:
        raise HTTPException(status_code=409, detail="You have already submitted a report for this handover")

    (
        ai_verdict,
        ai_confidence,
        ai_reason,
        evidence_status,
        evidence_image_base64,
        evidence_mime_type,
        score_delta,
        score_applied,
        report_status,
    ) = review_handover_report_evidence(request, handover)
    report_item = UserReport(
        report_id=f"user_report_{uuid4().hex[:10]}",
        handover_id=handover_id,
        reporter_user_id=reporter.user_id,
        reported_user_id=reported.user_id,
        reason=request.reason,
        created_at=iso(now()),
        score_delta=score_delta,
        score_applied=score_applied,
        status=report_status,
        evidence_status=evidence_status,
        evidence_mime_type=evidence_mime_type,
        evidence_image_base64=evidence_image_base64,
        ai_verdict=ai_verdict,
        ai_confidence=ai_confidence,
        ai_reason=ai_reason,
    )
    user_reports.append(report_item)
    handover.status = "disputed"
    if reported_release and reported_release.status in {"open", "claimed"}:
        cancel_release_handover(reported_release, handover_status="disputed")
    elif reported_release:
        close_release_chat(reported_release, sealed=True)
    if score_applied:
        reported.trust_score = max(0, reported.trust_score + score_delta)
        reported.reports_count += 1
        if reported.trust_score <= 0:
            reported.status = "blocked"
        add_notification(
            reported.user_id,
            "handover_report_accepted",
            "交接舉報已成立",
            "AI 初步確認交接舉報合理，系統已扣除 20 分信用分；如有異議可提交申訴。",
            handover_id=handover_id,
            dedupe_key=f"report-accepted:{report_item.report_id}",
        )
    elif report_status == "reviewing":
        add_notification(
            reporter.user_id,
            "handover_report_reviewing",
            "舉報已轉人工審核",
            "AI 未能自動確認此舉報，管理員會檢視文字及圖片證據。",
            handover_id=handover_id,
            dedupe_key=f"report-reviewing:{report_item.report_id}",
        )
    else:
        add_notification(
            reporter.user_id,
            "handover_report_rejected",
            "舉報未成立",
            "AI 初步判斷證據不足，未有扣除對方信用分；如有需要可聯絡管理員。",
            handover_id=handover_id,
            dedupe_key=f"report-rejected:{report_item.report_id}",
        )
    save_state()
    return {"report": public_report_payload(report_item), "reported_user": reported.model_dump()}


@app.post("/api/appeals")
def create_appeal(request: AppealRequest) -> dict[str, Any]:
    require_user(request.user_id, allow_blocked=True)
    appeal = Appeal(
        appeal_id=f"appeal_{uuid4().hex[:10]}",
        user_id=request.user_id,
        email=request.email.lower(),
        reason=request.reason,
        created_at=iso(now()),
    )
    appeals.append(appeal)
    save_state()
    return {"appeal": appeal.model_dump()}


@app.get("/api/activity")
def activity() -> dict[str, Any]:
    maybe_run_demo_robot()
    return {
        "availability_reports": [item.model_dump() for item in availability_reports[-10:]],
        "handovers": [item.model_dump() for item in list(handover_records.values())[-10:]],
        "user_reports": [item.model_dump() for item in user_reports[-10:]],
    }


def approve_student_verification_for_admin(admin: User, review_id: str, note: str = "") -> dict[str, Any]:
    review = next((item for item in student_verification_reviews if item.review_id == review_id), None)
    if not review:
        raise HTTPException(status_code=404, detail="Student verification review not found")
    target = require_user(review.user_id, allow_blocked=True)
    stamp = iso(now())
    review.status = "approved"
    review.reviewed_at = stamp
    review.reviewed_by = admin.user_id
    review.admin_note = note
    target.is_student_verified = True
    target.student_verification_status = "verified"
    target.student_id = review.student_id
    if review.verification.details:
        target.verified_student_name = review.verification.details.student_name
        target.verified_school_name = review.verification.details.school_match or review.verification.details.school_name
        target.verified_school_source = review.verification.details.school_verification_source or "Manual admin review"
    else:
        target.verified_student_name = ""
        target.verified_school_name = ""
        target.verified_school_source = "Manual admin review"
    add_notification(
        target.user_id,
        "student_verification_approved",
        "學生身份已通過人工審核",
        "你的學生身份已由管理員確認，之後可享有學生驗證權限。",
        dedupe_key=f"student-approve:{review.review_id}",
    )
    sync_aulama_student_role(target)
    save_state()
    return admin_dashboard_payload(admin.user_id)


def reject_student_verification_for_admin(admin: User, review_id: str, note: str = "") -> dict[str, Any]:
    review = next((item for item in student_verification_reviews if item.review_id == review_id), None)
    if not review:
        raise HTTPException(status_code=404, detail="Student verification review not found")
    target = require_user(review.user_id, allow_blocked=True)
    stamp = iso(now())
    review.status = "rejected"
    review.reviewed_at = stamp
    review.reviewed_by = admin.user_id
    review.admin_note = note
    target.is_student_verified = False
    target.student_verification_status = "rejected"
    target.verified_student_name = ""
    target.verified_school_name = ""
    target.verified_school_source = ""
    add_notification(
        target.user_id,
        "student_verification_rejected",
        "學生身份審核未通過",
        "請重新上傳更清晰並包含學校名稱、相片及學生編號的學生證。",
        dedupe_key=f"student-reject:{review.review_id}",
    )
    sync_aulama_student_role(target)
    save_state()
    return admin_dashboard_payload(admin.user_id)


def remove_student_verification_for_admin(admin: User, target_user_id: str, note: str = "") -> dict[str, Any]:
    target = require_user(target_user_id, allow_blocked=True)
    stamp = iso(now())
    target.is_student_verified = False
    target.student_verification_status = "none"
    target.verified_student_name = ""
    target.verified_school_name = ""
    target.verified_school_source = ""
    for review in student_verification_reviews:
        if review.user_id == target.user_id and review.status in {"pending", "approved"}:
            review.status = "rejected"
            review.reviewed_at = stamp
            review.reviewed_by = admin.user_id
            review.admin_note = note or "Student verification removed by admin."
    add_notification(
        target.user_id,
        "student_verification_removed",
        "學生身份已被移除",
        "管理員已移除你的學生身份驗證。如有疑問，請提交申訴。",
        dedupe_key=f"student-remove:{target.user_id}:{stamp}",
    )
    sync_aulama_student_role(target)
    save_state()
    return admin_dashboard_payload(admin.user_id)


def update_report_status_for_admin(admin: User, report_id: str, request: AdminTokenCaseDecisionRequest) -> dict[str, Any]:
    report = next((item for item in user_reports if item.report_id == report_id), None)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    previous_status = report.status
    report.status = request.status
    report.reviewed_at = iso(now())
    report.reviewed_by = admin.user_id
    report.admin_note = request.note

    reported = users.get(report.reported_user_id)
    restore_applied_score = report.score_applied or report.score_delta < 0
    if reported and request.restore_score and restore_applied_score and previous_status not in {"resolved", "rejected", "closed"}:
        reported.trust_score = min(100, reported.trust_score + abs(report.score_delta))
        reported.reports_count = max(0, reported.reports_count - 1)
        report.score_applied = False
        if reported.trust_score > 0 and reported.status == "blocked":
            reported.status = "active"
        add_notification(
            reported.user_id,
            "report_score_restored",
            "投訴已由管理員處理",
            "管理員已檢視投訴並回復相關信用分。",
            handover_id=report.handover_id,
            dedupe_key=f"report-restore:{report.report_id}",
        )
    elif reported:
        add_notification(
            reported.user_id,
            "report_status_updated",
            "投訴狀態已更新",
            "管理員已更新與你相關的投訴紀錄。",
            handover_id=report.handover_id,
            dedupe_key=f"report-status:{report.report_id}:{report.status}:{report.reviewed_at}",
        )
    save_state()
    return admin_dashboard_payload(admin.user_id)


def update_appeal_status_for_admin(admin: User, appeal_id: str, request: AdminTokenCaseDecisionRequest) -> dict[str, Any]:
    appeal = next((item for item in appeals if item.appeal_id == appeal_id), None)
    if not appeal:
        raise HTTPException(status_code=404, detail="Appeal not found")
    appeal.status = request.status
    appeal.reviewed_at = iso(now())
    appeal.reviewed_by = admin.user_id
    appeal.admin_note = request.note
    add_notification(
        appeal.user_id,
        "appeal_status_updated",
        "申訴狀態已更新",
        "管理員已更新你的申訴紀錄，請在個人頁查看最新狀態。",
        dedupe_key=f"appeal-status:{appeal.appeal_id}:{appeal.status}:{appeal.reviewed_at}",
    )
    save_state()
    return admin_dashboard_payload(admin.user_id)


@app.get("/api/admin/dashboard-token")
def get_admin_dashboard_token(
    days: int = Query(default=7, ge=1, le=30),
    authorization: str | None = Header(default=None),
    cookie: str | None = Header(default=None),
) -> dict[str, Any]:
    admin = admin_user_from_bearer(authorization, cookie)
    maybe_run_demo_robot()
    payload = admin_dashboard_payload(admin.user_id, days)
    payload["admin"] = user_admin_summary(admin)
    return payload


@app.post("/api/admin/token/student-verifications/{review_id}/approve")
def approve_student_verification_token(
    review_id: str,
    request: AdminTokenActionRequest,
    authorization: str | None = Header(default=None),
    cookie: str | None = Header(default=None),
) -> dict[str, Any]:
    return approve_student_verification_for_admin(admin_user_from_bearer(authorization, cookie), review_id, request.note)


@app.post("/api/admin/token/student-verifications/{review_id}/reject")
def reject_student_verification_token(
    review_id: str,
    request: AdminTokenActionRequest,
    authorization: str | None = Header(default=None),
    cookie: str | None = Header(default=None),
) -> dict[str, Any]:
    return reject_student_verification_for_admin(admin_user_from_bearer(authorization, cookie), review_id, request.note)


@app.post("/api/admin/token/users/{target_user_id}/student-verification/remove")
def remove_student_verification_token(
    target_user_id: str,
    request: AdminTokenActionRequest,
    authorization: str | None = Header(default=None),
    cookie: str | None = Header(default=None),
) -> dict[str, Any]:
    return remove_student_verification_for_admin(admin_user_from_bearer(authorization, cookie), target_user_id, request.note)


@app.post("/api/admin/token/reports/{report_id}/status")
def update_report_status_token(
    report_id: str,
    request: AdminTokenCaseDecisionRequest,
    authorization: str | None = Header(default=None),
    cookie: str | None = Header(default=None),
) -> dict[str, Any]:
    return update_report_status_for_admin(admin_user_from_bearer(authorization, cookie), report_id, request)


@app.post("/api/admin/token/appeals/{appeal_id}/status")
def update_appeal_status_token(
    appeal_id: str,
    request: AdminTokenCaseDecisionRequest,
    authorization: str | None = Header(default=None),
    cookie: str | None = Header(default=None),
) -> dict[str, Any]:
    return update_appeal_status_for_admin(admin_user_from_bearer(authorization, cookie), appeal_id, request)


@app.post("/api/admin/token/demo-robot")
def update_demo_robot_token(
    request: DemoRobotTokenRequest,
    authorization: str | None = Header(default=None),
    cookie: str | None = Header(default=None),
) -> dict[str, Any]:
    admin = admin_user_from_bearer(authorization, cookie)
    return update_demo_robot_for_admin(admin, request.enabled, request.intensity, request.seed_history)


@app.get("/api/admin/dashboard")
def get_admin_dashboard(admin_user_id: str, days: int = Query(default=7, ge=1, le=30)) -> dict[str, Any]:
    admin = require_admin_user(admin_user_id)
    maybe_run_demo_robot()
    return admin_dashboard_payload(admin.user_id, days)


@app.post("/api/admin/demo-robot")
def update_demo_robot(request: DemoRobotRequest) -> dict[str, Any]:
    admin = require_admin_user(request.admin_user_id)
    return update_demo_robot_for_admin(admin, request.enabled, request.intensity, request.seed_history)


@app.post("/api/admin/student-verifications/{review_id}/approve")
def approve_student_verification(review_id: str, request: AdminActionRequest) -> dict[str, Any]:
    admin = require_admin_user(request.admin_user_id)
    review = next((item for item in student_verification_reviews if item.review_id == review_id), None)
    if not review:
        raise HTTPException(status_code=404, detail="Student verification review not found")
    target = require_user(review.user_id, allow_blocked=True)
    stamp = iso(now())
    review.status = "approved"
    review.reviewed_at = stamp
    review.reviewed_by = admin.user_id
    review.admin_note = request.note
    target.is_student_verified = True
    target.student_verification_status = "verified"
    target.student_id = review.student_id
    if review.verification.details:
        target.verified_student_name = review.verification.details.student_name
        target.verified_school_name = review.verification.details.school_match or review.verification.details.school_name
        target.verified_school_source = review.verification.details.school_verification_source or "Manual admin review"
    else:
        target.verified_student_name = ""
        target.verified_school_name = ""
        target.verified_school_source = "Manual admin review"
    add_notification(
        target.user_id,
        "student_verification_approved",
        "學生身份已通過人工審核",
        "你的學生身份已由管理員確認，之後可享有學生驗證權限。",
        dedupe_key=f"student-approve:{review.review_id}",
    )
    sync_aulama_student_role(target)
    save_state()
    return admin_dashboard_payload(admin.user_id)


@app.post("/api/admin/student-verifications/{review_id}/reject")
def reject_student_verification(review_id: str, request: AdminActionRequest) -> dict[str, Any]:
    admin = require_admin_user(request.admin_user_id)
    review = next((item for item in student_verification_reviews if item.review_id == review_id), None)
    if not review:
        raise HTTPException(status_code=404, detail="Student verification review not found")
    target = require_user(review.user_id, allow_blocked=True)
    stamp = iso(now())
    review.status = "rejected"
    review.reviewed_at = stamp
    review.reviewed_by = admin.user_id
    review.admin_note = request.note
    target.is_student_verified = False
    target.student_verification_status = "rejected"
    target.verified_student_name = ""
    target.verified_school_name = ""
    target.verified_school_source = ""
    add_notification(
        target.user_id,
        "student_verification_rejected",
        "學生身份審核未通過",
        "請重新上傳更清晰並包含學校名稱、相片及學生編號的學生證。",
        dedupe_key=f"student-reject:{review.review_id}",
    )
    sync_aulama_student_role(target)
    save_state()
    return admin_dashboard_payload(admin.user_id)


@app.post("/api/admin/users/{target_user_id}/student-verification/remove")
def remove_student_verification(target_user_id: str, request: AdminActionRequest) -> dict[str, Any]:
    admin = require_admin_user(request.admin_user_id)
    target = require_user(target_user_id, allow_blocked=True)
    stamp = iso(now())
    target.is_student_verified = False
    target.student_verification_status = "none"
    target.verified_student_name = ""
    target.verified_school_name = ""
    target.verified_school_source = ""
    for review in student_verification_reviews:
        if review.user_id == target.user_id and review.status in {"pending", "approved"}:
            review.status = "rejected"
            review.reviewed_at = stamp
            review.reviewed_by = admin.user_id
            review.admin_note = request.note or "Student verification removed by admin."
    add_notification(
        target.user_id,
        "student_verification_removed",
        "學生身份已被移除",
        "管理員已移除你的學生身份驗證。如有疑問，請提交申訴。",
        dedupe_key=f"student-remove:{target.user_id}:{stamp}",
    )
    sync_aulama_student_role(target)
    save_state()
    return admin_dashboard_payload(admin.user_id)


@app.post("/api/admin/reports/{report_id}/status")
def update_report_status(report_id: str, request: AdminCaseDecisionRequest) -> dict[str, Any]:
    admin = require_admin_user(request.admin_user_id)
    report = next((item for item in user_reports if item.report_id == report_id), None)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    previous_status = report.status
    report.status = request.status
    report.reviewed_at = iso(now())
    report.reviewed_by = admin.user_id
    report.admin_note = request.note

    reported = users.get(report.reported_user_id)
    restore_applied_score = report.score_applied or report.score_delta < 0
    if reported and request.restore_score and restore_applied_score and previous_status not in {"resolved", "rejected", "closed"}:
        reported.trust_score = min(100, reported.trust_score + abs(report.score_delta))
        reported.reports_count = max(0, reported.reports_count - 1)
        report.score_applied = False
        if reported.trust_score > 0 and reported.status == "blocked":
            reported.status = "active"
        add_notification(
            reported.user_id,
            "report_score_restored",
            "投訴已由管理員處理",
            "管理員已檢視投訴並回復相關信用分。",
            handover_id=report.handover_id,
            dedupe_key=f"report-restore:{report.report_id}",
        )
    elif reported:
        add_notification(
            reported.user_id,
            "report_status_updated",
            "投訴狀態已更新",
            "管理員已更新與你相關的投訴紀錄。",
            handover_id=report.handover_id,
            dedupe_key=f"report-status:{report.report_id}:{report.status}:{report.reviewed_at}",
        )
    save_state()
    return admin_dashboard_payload(admin.user_id)


@app.post("/api/admin/appeals/{appeal_id}/status")
def update_appeal_status(appeal_id: str, request: AdminCaseDecisionRequest) -> dict[str, Any]:
    admin = require_admin_user(request.admin_user_id)
    appeal = next((item for item in appeals if item.appeal_id == appeal_id), None)
    if not appeal:
        raise HTTPException(status_code=404, detail="Appeal not found")
    appeal.status = request.status
    appeal.reviewed_at = iso(now())
    appeal.reviewed_by = admin.user_id
    appeal.admin_note = request.note
    add_notification(
        appeal.user_id,
        "appeal_status_updated",
        "申訴狀態已更新",
        "管理員已更新你的申訴紀錄，請在個人頁查看最新狀態。",
        dedupe_key=f"appeal-status:{appeal.appeal_id}:{appeal.status}:{appeal.reviewed_at}",
    )
    save_state()
    return admin_dashboard_payload(admin.user_id)


@app.post("/api/demo/reset")
def reset_scripted_demo_state() -> dict[str, Any]:
    owner, student = ensure_scripted_demo_accounts(reset_flow=True)
    save_state()
    room_item = scripted_demo_room()
    return {
        "status": "ready",
        "room_id": room_item.room_id,
        "room": room_summary(room_item, user_id=student.user_id),
        "users": {
            "owner": owner.model_dump(),
            "student": student.model_dump(),
        },
        "credentials": {
            "owner": {"email": SCRIPTED_DEMO_OWNER_EMAIL, "password": SCRIPTED_DEMO_PASSWORD},
            "student": {"email": SCRIPTED_DEMO_STUDENT_EMAIL, "password": SCRIPTED_DEMO_PASSWORD},
        },
        "checklist": [
            "準備一張必定失敗的學生證圖片",
            "準備一張真實學生證圖片",
            "準備一張必定失敗的座位相片",
            "準備一張清晰座位相片",
            "準備舉報證據相片及一張無關圖片",
        ],
    }


@app.post("/api/demo/users/{user_id}/student-reset")
def reset_demo_student_verification(user_id: str) -> dict[str, Any]:
    user = reset_scripted_demo_student_verification(user_id)
    save_state()
    return {
        "status": "reset",
        "user": user.model_dump(),
        "message": "Demo 已重置學生身份狀態，可再次示範驗證流程。",
    }


@app.post("/api/demo/scenario")
def prepare_scripted_demo_scenario(request: ScriptedDemoScenarioRequest) -> dict[str, Any]:
    if request.user_id and not is_scripted_demo_user_id(request.user_id):
        raise HTTPException(status_code=403, detail="Only scripted demo accounts can use this endpoint")
    if request.mode == "timeout_finish":
        release = release_offers.get(SCRIPTED_DEMO_RELEASE_ID)
        if not release:
            payload = create_scripted_demo_handover("timeout")
            release = release_offers[SCRIPTED_DEMO_RELEASE_ID]
        for entry in release.queue:
            if entry.status == "accepted":
                entry.arrival_expires_at = iso(now() - timedelta(seconds=1))
        expire_stale_claims()
        owner = users[SCRIPTED_DEMO_OWNER_ID]
        student = users[SCRIPTED_DEMO_STUDENT_ID]
        save_state()
        return {
            "mode": request.mode,
            "owner": owner.model_dump(),
            "student": student.model_dump(),
            "owner_profile": get_profile(owner.user_id),
            "student_profile": get_profile(student.user_id),
        }

    payload = create_scripted_demo_handover(request.mode)
    save_state()
    return payload | {
        "owner_profile": get_profile(SCRIPTED_DEMO_OWNER_ID),
        "student_profile": get_profile(SCRIPTED_DEMO_STUDENT_ID),
    }


def ensure_demo_admin_allowed() -> bool:
    firestore_override = env_flag(DEMO_SEED_FIRESTORE_OVERRIDE_ENV)
    if store.backend != "local_json" and not firestore_override:
        raise HTTPException(
            status_code=403,
            detail=(
                f"Refusing to reset {store.backend} demo state. This endpoint is enabled by default only for "
                f"local_json storage. Set {DEMO_SEED_FIRESTORE_OVERRIDE_ENV}=1 to explicitly allow Firestore reset."
            ),
        )
    return firestore_override


@app.post("/api/admin/demo-seed")
def seed_demo_state() -> dict[str, Any]:
    global users, password_hashes, seat_sessions, release_offers, availability_reports
    global notifications, handover_records, user_reports, appeals, student_verification_reviews, tokens, demo_robot

    firestore_override = ensure_demo_admin_allowed()

    seeded_at = now()
    room_item = ROOM_BY_ID["kowloon-public-library-study-room"]
    owner_password = "DemoOwner123!"
    queue_password = "DemoQueue123!"

    owner = User(
        user_id="demo_seat_owner",
        display_name="Demo Seat Owner",
        student_id="ES-DEMO-OWNER",
        email="demo.owner@stu.vtc.edu.hk",
        seats_shared=1,
        is_student_verified=True,
        student_verification_status="verified",
        favorite_room_ids=[room_item.room_id],
        created_at=iso(seeded_at - timedelta(days=2)),
    )
    queue_student = User(
        user_id="demo_queue_student",
        display_name="Demo Queue Student",
        student_id="ES-DEMO-QUEUE",
        email="demo.queue@stu.vtc.edu.hk",
        reports_count=1,
        is_student_verified=True,
        student_verification_status="verified",
        favorite_room_ids=[room_item.room_id],
        created_at=iso(seeded_at - timedelta(days=1)),
    )

    session = SeatSession(
        session_id="demo_session_owner_releasing",
        room_id=room_item.room_id,
        seat_number=42,
        user_id=owner.user_id,
        status="releasing",
        registered_at=iso(seeded_at - timedelta(hours=2)),
        verification_status="waived",
        release_id="demo_release_kowloon_001",
    )
    release = ReleaseOffer(
        release_id=session.release_id or "demo_release_kowloon_001",
        session_id=session.session_id,
        room_id=room_item.room_id,
        seat_number=session.seat_number,
        occupant_user_id=owner.user_id,
        expected_release_at=iso(seeded_at + timedelta(minutes=15)),
        priority_until=iso(seeded_at - timedelta(minutes=1)),
        status="open",
        created_at=iso(seeded_at - timedelta(minutes=4)),
        queue=[],
    )
    availability_report = AvailabilityReport(
        report_id="demo_availability_kowloon_001",
        room_id=room_item.room_id,
        user_id=queue_student.user_id,
        level="medium",
        submitted_at=iso(seeded_at - timedelta(minutes=6)),
        note="Demo seed: several seats are still available, with one release in progress.",
    )
    demo_notifications = [
        Notification(
            notification_id="demo_noti_owner_release_live",
            user_id=owner.user_id,
            type="release",
            title="Demo 座位釋出已開放",
            body="你準備釋出的座位已可見，等待其他用戶先到先得接位。",
            created_at=iso(seeded_at - timedelta(minutes=3)),
            room_id=room_item.room_id,
            release_id=release.release_id,
            dedupe_key=f"demo:owner:{release.release_id}",
        ),
        Notification(
            notification_id="demo_noti_queue_active_claim",
            user_id=queue_student.user_id,
            type="release",
            title="Demo 有座位準備釋出",
            body="你已收藏此自修室，可以按接位開始交接 demo。",
            created_at=iso(seeded_at - timedelta(minutes=2)),
            room_id=room_item.room_id,
            release_id=release.release_id,
            dedupe_key=f"demo:queue:{release.release_id}",
        ),
    ]

    new_users = {owner.user_id: owner, queue_student.user_id: queue_student}
    new_password_hashes = {
        owner.user_id: hash_password(owner_password, salt="demo-owner-v1"),
        queue_student.user_id: hash_password(queue_password, salt="demo-queue-v1"),
    }
    new_seat_sessions = {session.session_id: session}
    new_release_offers = {release.release_id: release}
    new_availability_reports = [availability_report]
    new_notifications = demo_notifications
    new_handover_records: dict[str, HandoverRecord] = {}
    new_user_reports: list[UserReport] = []
    new_appeals: list[Appeal] = []
    new_student_verification_reviews: list[StudentVerificationReview] = []

    store.save(
        {
            "schema_version": SCHEMA_VERSION,
            "users": {key: value.model_dump() for key, value in new_users.items()},
            "password_hashes": new_password_hashes,
            "seat_sessions": {key: value.model_dump() for key, value in new_seat_sessions.items()},
            "release_offers": {key: value.model_dump() for key, value in new_release_offers.items()},
            "availability_reports": [item.model_dump() for item in new_availability_reports],
            "notifications": [item.model_dump() for item in new_notifications],
            "handover_records": {key: value.model_dump() for key, value in new_handover_records.items()},
            "user_reports": [item.model_dump() for item in new_user_reports],
            "appeals": [item.model_dump() for item in new_appeals],
            "student_verification_reviews": [item.model_dump() for item in new_student_verification_reviews],
            "demo_robot": DemoRobotSettings().model_dump(),
            "updated_at": iso(now()),
        }
    )

    tokens = {}
    users = new_users
    password_hashes = new_password_hashes
    seat_sessions = new_seat_sessions
    release_offers = new_release_offers
    availability_reports = new_availability_reports
    notifications = new_notifications
    handover_records = new_handover_records
    user_reports = new_user_reports
    appeals = new_appeals
    student_verification_reviews = new_student_verification_reviews
    demo_robot = DemoRobotSettings()

    queue_release_payload = release_payload(release, user_id=queue_student.user_id)
    return {
        "status": "seeded",
        "storage": store.backend,
        "firestore_reset_allowed": firestore_override,
        "owner_student": owner.model_dump(),
        "queue_student": queue_student.model_dump(),
        "seeded_users": {
            "seat_owner": owner.model_dump(),
            "queue_student": queue_student.model_dump(),
        },
        "users": {
            "owner_user_id": owner.user_id,
            "queue_student_user_id": queue_student.user_id,
            "occupant_user_id": owner.user_id,
            "seeker_user_id": queue_student.user_id,
        },
        "room_id": room_item.room_id,
        "room": room_summary(room_item, user_id=queue_student.user_id),
        "seat_session": session.model_dump(),
        "release": queue_release_payload
        | {
            "visible_to_queue_student": user_can_see_release(queue_student, release),
            "queue_student_status": queue_release_payload["my_queue_status"],
            "queue_student_can_accept": queue_release_payload["can_accept"],
        },
        "credentials": {
            "seat_owner": {"email": owner.email, "password": owner_password},
            "queue_student": {"email": queue_student.email, "password": queue_password},
        },
        "availability_report": availability_report.model_dump(),
        "notifications": [item.model_dump() for item in demo_notifications],
        "suggested_demo_steps": [
            "Log in as demo.queue@stu.vtc.edu.hk with DemoQueue123!.",
            f"Open {room_item.name_zh} and confirm the open release is visible.",
            "Claim the release, then log in as demo.owner@stu.vtc.edu.hk with DemoOwner123! to confirm handover.",
        ],
    }


@app.post("/api/admin/demo-complete")
def complete_demo_handover() -> dict[str, Any]:
    ensure_demo_admin_allowed()

    if (
        "demo_seat_owner" not in users
        or "demo_queue_student" not in users
        or "demo_release_kowloon_001" not in release_offers
    ):
        seed_demo_state()

    owner = users["demo_seat_owner"]
    queue_student = users["demo_queue_student"]
    release = release_offers["demo_release_kowloon_001"]
    stamp = iso(now())

    if release.status != "completed":
        entry = next((item for item in release.queue if item.user_id == queue_student.user_id), None)
        if not entry:
            entry = QueueEntry(
                queue_id="demo_queue_entry_001",
                user_id=queue_student.user_id,
                status="accepted",
                joined_at=iso(now() - timedelta(minutes=2)),
                arrival_expires_at=iso(parse_dt(release.expected_release_at) + timedelta(minutes=10)),
            )
            release.queue.append(entry)
        if entry.status not in {"accepted", "completed"}:
            entry.status = "accepted"
            entry.arrival_expires_at = iso(parse_dt(release.expected_release_at) + timedelta(minutes=10))

        release.accepted_user_id = queue_student.user_id
        release.status = "claimed"
        handover = get_or_create_handover(release)
        release.occupant_confirmed_at = release.occupant_confirmed_at or stamp
        release.seeker_confirmed_at = release.seeker_confirmed_at or stamp
        handover.occupant_confirmed_at = handover.occupant_confirmed_at or release.occupant_confirmed_at
        handover.seeker_confirmed_at = handover.seeker_confirmed_at or release.seeker_confirmed_at
        handover.status = "completed"
        handover.completed_at = handover.completed_at or stamp
        release.status = "completed"

        old_session = seat_sessions.get(release.session_id)
        if old_session:
            old_session.status = "completed"

        active = active_session_for_user(queue_student.user_id)
        if not active:
            seat_sessions["demo_session_queue_active_after_handover"] = SeatSession(
                session_id="demo_session_queue_active_after_handover",
                room_id=release.room_id,
                seat_number=release.seat_number,
                user_id=queue_student.user_id,
                status="active",
                registered_at=stamp,
                verification_status="not_required",
            )
        queue_student.successful_claims = max(queue_student.successful_claims, 1)
        owner.seats_shared = max(owner.seats_shared, 1)
        for item in release.queue:
            if item.user_id == queue_student.user_id:
                item.status = "completed"
        add_notification(
            queue_student.user_id,
            "handover_completed",
            "Demo 交接已完成",
            "座位已登記到你帳號，可以打開個人頁截圖。",
            room_id=release.room_id,
            release_id=release.release_id,
            handover_id=handover.handover_id,
            dedupe_key=f"demo-completed:{handover.handover_id}:{queue_student.user_id}",
        )
    else:
        handover = get_or_create_handover(release)

    save_state()
    return {
        "status": "completed",
        "storage": store.backend,
        "room": room_summary(require_room(release.room_id), user_id=queue_student.user_id),
        "release": release_payload(release, user_id=queue_student.user_id),
        "handover": handover.model_dump(),
        "queue_student": queue_student.model_dump(),
        "profile": get_profile(queue_student.user_id),
    }


@app.post("/api/admin/reset")
def reset_state() -> dict[str, str]:
    global users, password_hashes, seat_sessions, release_offers, availability_reports
    global notifications, handover_records, user_reports, appeals, student_verification_reviews, tokens, demo_robot
    global human_challenges, human_verification_tokens, email_codes, email_verification_tokens
    store.clear()
    tokens = {}
    human_challenges = {}
    human_verification_tokens = {}
    email_codes = {}
    email_verification_tokens = {}
    users = {}
    password_hashes = {}
    seat_sessions = {}
    release_offers = {}
    availability_reports = []
    notifications = []
    handover_records = {}
    user_reports = []
    appeals = []
    student_verification_reviews = []
    demo_robot = DemoRobotSettings()
    save_state()
    return {"status": "reset", "storage": store.backend}
