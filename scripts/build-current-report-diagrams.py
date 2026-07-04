#!/usr/bin/env python3
from __future__ import annotations

import html
import shutil
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "current-diagrams"

BG = "#F8FBFF"
INK = "#102033"
MUTED = "#5B6B80"
BLUE = "#1268D6"
BLUE_DARK = "#0B4F9C"
CYAN = "#09B8D8"
TEAL = "#0E8A7A"
GREEN = "#18A058"
AMBER = "#D99100"
RED = "#D64545"
PURPLE = "#6F5BFF"
LINE = "#9CB6D5"
CARD = "#FFFFFF"
STORE = "#E8F3FF"
PROCESS = "#EAFBF7"
EXTERNAL = "#FFF6DD"
ADMIN = "#F4ECFF"


def esc(value: str) -> str:
    return html.escape(value, quote=True)


def wrap(value: str, limit: int) -> list[str]:
    lines: list[str] = []
    for raw in value.split("\n"):
        words = raw.split()
        if not words:
            lines.append("")
            continue
        current = words[0]
        for word in words[1:]:
            if len(current) + len(word) + 1 > limit:
                lines.append(current)
                current = word
            else:
                current += " " + word
        lines.append(current)
    return lines


class Canvas:
    def __init__(self, width: int, height: int, title: str, subtitle: str):
        self.width = width
        self.height = height
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',
            "<defs>",
            '<marker id="arrow" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="strokeWidth">',
            f'<path d="M0,0 L10,4 L0,8 Z" fill="{BLUE_DARK}" />',
            "</marker>",
            '<filter id="shadow" x="-15%" y="-15%" width="130%" height="130%">',
            '<feDropShadow dx="0" dy="7" stdDeviation="9" flood-color="#12325A" flood-opacity="0.12" />',
            "</filter>",
            "</defs>",
            f'<rect width="100%" height="100%" fill="{BG}" />',
        ]
        self.text(40, 48, title, 28, BLUE_DARK, 800)
        self.text(40, 80, subtitle, 14, MUTED, 500)
        self.legend()

    def legend(self) -> None:
        x = self.width - 430
        y = 32
        for i, (label, fill) in enumerate([("External", EXTERNAL), ("Process", PROCESS), ("Store", STORE), ("AI/Admin", ADMIN)]):
            xx = x + i * 104
            self.parts.append(f'<rect x="{xx}" y="{y}" width="18" height="18" rx="5" fill="{fill}" stroke="{LINE}" />')
            self.text(xx + 25, y + 14, label, 11, MUTED, 500)

    def finish(self) -> str:
        self.parts.append("</svg>")
        return "\n".join(self.parts)

    def save(self, name: str) -> None:
        OUT.mkdir(parents=True, exist_ok=True)
        svg_path = OUT / f"{name}.svg"
        png_path = OUT / f"{name}.png"
        svg_path.write_text(self.finish(), encoding="utf-8")
        rsvg = shutil.which("rsvg-convert")
        if not rsvg:
            raise RuntimeError("rsvg-convert is required to render diagram PNGs")
        subprocess.run([rsvg, "-w", str(self.width), "-h", str(self.height), "-o", str(png_path), str(svg_path)], check=True)

    def text(self, x: float, y: float, value: str, size: int, color: str, weight: int = 500, *, anchor: str = "start", limit: int | None = None) -> None:
        lines = wrap(value, limit) if limit else value.split("\n")
        for i, line in enumerate(lines):
            yy = y + i * int(size * 1.35)
            self.parts.append(
                f'<text x="{x}" y="{yy}" fill="{color}" font-family="Inter, Arial, sans-serif" '
                f'font-size="{size}" font-weight="{weight}" text-anchor="{anchor}">{esc(line)}</text>'
            )

    def box(self, x: float, y: float, w: float, h: float, title: str, body: str, *, fill: str, accent: str, kind: str = "box") -> None:
        rx = 28 if kind == "process" else 8 if kind == "store" else 16
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{LINE}" stroke-width="2" filter="url(#shadow)" />')
        self.parts.append(f'<rect x="{x}" y="{y}" width="7" height="{h}" rx="3.5" fill="{accent}" />')
        if kind == "store":
            self.parts.append(f'<line x1="{x + 22}" y1="{y}" x2="{x + 22}" y2="{y + h}" stroke="{LINE}" stroke-width="2" />')
            tx = x + 36
        else:
            tx = x + 20
        self.text(tx, y + 31, title, 15, INK, 800, limit=max(14, int(w / 9)))
        self.text(tx, y + 59, body, 12, MUTED, 500, limit=max(16, int(w / 8)))

    def arrow(self, x1: float, y1: float, x2: float, y2: float, label: str = "") -> None:
        self.parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{BLUE_DARK}" stroke-width="2.4" marker-end="url(#arrow)" />')
        if label:
            mx = (x1 + x2) / 2
            my = (y1 + y2) / 2 - 8
            self.parts.append(f'<rect x="{mx - 76}" y="{my - 16}" width="152" height="23" rx="11.5" fill="#FFFFFF" stroke="#D7E7F8" />')
            self.text(mx, my, label, 10, MUTED, 600, anchor="middle", limit=22)


def architecture() -> None:
    c = Canvas(1600, 930, "EasyStudy Current Architecture", "C4-style container diagram for the final July 2026 app.")
    c.box(70, 150, 310, 125, "Android APK / Web", "React Native, Expo, web deployment at /easystudy, camera/photo and location UI.", fill=EXTERNAL, accent=CYAN)
    c.box(70, 330, 310, 125, "Guest and student users", "Browse occupancy as guest; registered users can queue, verify and handover.", fill=EXTERNAL, accent=CYAN)
    c.box(460, 150, 360, 125, "EasyStudy UI shell", "Home greeting, hero search, room covers, favourites, bottom bar, Ask AI, Focus, Profile.", fill=PROCESS, accent=TEAL, kind="process")
    c.box(460, 330, 360, 125, "Aulama ID entry", "Cloudflare Turnstile, email code, email/password, Google option and session restore.", fill=PROCESS, accent=BLUE, kind="process")
    c.box(900, 150, 340, 125, "FastAPI API", "aulama.org/easystudy-api/api; auth, rooms, seats, release, reports, admin.", fill=PROCESS, accent=BLUE, kind="process")
    c.box(900, 330, 340, 125, "VPS JSON demo store", "Users, sessions, releases, queue, reports, notifications and demo state.", fill=STORE, accent=GREEN, kind="store")
    c.box(900, 510, 340, 125, "AI / review layer", "DashScope Qwen-VL, HK school matching, report confidence and manual review.", fill=ADMIN, accent=PURPLE)
    c.box(1320, 130, 220, 90, "Cloudflare", "Turnstile human verification.", fill=ADMIN, accent=AMBER)
    c.box(1320, 255, 220, 90, "Aulama CHAT", "Ask AI launch and quota role.", fill=ADMIN, accent=PURPLE)
    c.box(1320, 380, 220, 90, "Google/Firebase", "Native token boundary and photoURL.", fill=ADMIN, accent=RED)
    c.box(1320, 505, 220, 90, "Official data", "HK school records and library metadata.", fill=STORE, accent=GREEN, kind="store")
    c.box(900, 690, 340, 110, "Admin demo robot", "Seeds realistic users, seat sessions, releases, reports and occupancy trends.", fill=ADMIN, accent=TEAL)
    c.arrow(380, 210, 460, 210, "HTTPS")
    c.arrow(380, 392, 460, 392, "login")
    c.arrow(820, 210, 900, 210, "REST JSON")
    c.arrow(820, 392, 900, 392, "token")
    c.arrow(1070, 275, 1070, 330, "persist")
    c.arrow(1070, 455, 1070, 510, "AI checks")
    c.arrow(1240, 190, 1320, 175, "verify")
    c.arrow(820, 392, 1320, 300, "Ask AI")
    c.arrow(820, 392, 1320, 425, "Google option")
    c.arrow(1240, 575, 1320, 550, "school/library lookup")
    c.arrow(1070, 635, 1070, 690, "seed data")
    c.save("easystudy-current-architecture")


def erd() -> None:
    c = Canvas(1600, 1020, "EasyStudy Current ERD", "PK/FK data model for current JSON store and future SQL/Firestore migration.")
    data = [
        (60, 130, "USER", "PK user_id\nemail, name, photo_url\nrole, trust_score\nstudent_verified"),
        (355, 130, "AUTH_IDENTITY", "PK auth_id\nFK user_id\nprovider, provider_uid\nlast_login_at"),
        (650, 130, "ROOM", "PK room_id\nname, district, address\ncapacity, hours, lat/lng\ncover_image"),
        (945, 130, "FAVORITE_ROOM", "PK fav_id\nFK user_id, room_id\ncreated_at"),
        (1240, 130, "AVAILABILITY_REPORT", "PK report_id\nFK user_id, room_id\nlevel, submitted_at"),
        (60, 360, "SEAT_SESSION", "PK session_id\nFK user_id, room_id\nseat_number private\nstatus, started_at"),
        (355, 360, "RELEASE_OFFER", "PK release_id\nFK session_id, owner\nexpected_release_at\nstatus, queue_count"),
        (650, 360, "QUEUE_ENTRY", "PK queue_id\nFK release_id, user_id\nposition, status"),
        (945, 360, "HANDOVER_RECORD", "PK handover_id\nFK release_id\nowner, receiver\nconfirmed_at, result"),
        (1240, 360, "NOTIFICATION", "PK notification_id\nFK user_id\ntype, message, read_at"),
        (60, 610, "STUDENT_REVIEW", "PK review_id\nFK user_id\nstudent_name, school_name\nstatus, confidence"),
        (355, 610, "USER_REPORT", "PK report_id\nFK handover_id\nreporter, reported\nAI verdict, confidence"),
        (650, 610, "APPEAL", "PK appeal_id\nFK user_id, report_id\nreason, status"),
        (945, 610, "ADMIN_ACTION", "PK action_id\nFK admin_user_id\ntarget_type, decision"),
        (1240, 610, "DEMO_ROBOT_STATE", "PK setting_id\nenabled, seed, last_tick\nsummary"),
    ]
    for x, y, title, body in data:
        c.box(x, y, 250, 135, title, body, fill=STORE if title in {"ROOM", "DEMO_ROBOT_STATE"} else CARD, accent=RED if title == "USER_REPORT" else BLUE, kind="store" if title in {"ROOM", "DEMO_ROBOT_STATE"} else "box")
    for x1, y1, x2, y2, label in [
        (310, 185, 355, 185, "1:N"), (310, 210, 945, 190, "favourites"), (900, 190, 945, 190, "room"),
        (185, 265, 185, 360, "owns"), (775, 265, 185, 360, "in room"), (310, 425, 355, 425, "releases"),
        (605, 425, 650, 425, "queue"), (900, 425, 945, 425, "handover"), (1195, 425, 1240, 425, "notifies"),
        (185, 265, 185, 610, "verifies"), (1070, 495, 480, 610, "reported"), (605, 675, 650, 675, "appeal"),
        (900, 675, 945, 675, "admin decision"), (775, 265, 1365, 130, "availability"),
    ]:
        c.arrow(x1, y1, x2, y2, label)
    c.text(65, 905, "Current change from old report: Firebase is not the primary data store. The final demo stores cloud-synced app state through the VPS FastAPI JSON store, with SQL/Firestore mapping kept as a future migration path.", 15, MUTED, 500, limit=132)
    c.save("easystudy-current-erd")


def dfd_context() -> None:
    c = Canvas(1450, 820, "DFD Context Diagram", "Current EasyStudy boundary with Aulama ID, AI review, Admin and Ask AI.")
    c.box(560, 300, 330, 145, "EasyStudy System", "React Native app, web app, FastAPI API and VPS JSON data store.", fill=PROCESS, accent=BLUE, kind="process")
    c.box(80, 135, 280, 110, "Student / Guest", "login, browse occupancy, search, queue and handover.", fill=EXTERNAL, accent=CYAN)
    c.box(80, 525, 280, 110, "Seat Owner", "register seat, set release time and confirm leaving.", fill=EXTERNAL, accent=CYAN)
    c.box(1090, 135, 280, 110, "Admin", "review students, reports, appeals, users and demo robot.", fill=ADMIN, accent=PURPLE)
    c.box(1090, 525, 280, 110, "Aulama / Cloud Services", "Turnstile, email code, Google/Firebase, DashScope and Aulama CHAT.", fill=ADMIN, accent=PURPLE)
    c.box(560, 95, 330, 92, "Room catalogue", "HK study room metadata, covers, opening hours.", fill=STORE, accent=GREEN, kind="store")
    c.box(560, 580, 330, 92, "EasyStudy records", "users, sessions, releases, reports and notifications.", fill=STORE, accent=GREEN, kind="store")
    c.arrow(360, 190, 560, 335, "requests")
    c.arrow(560, 380, 360, 580, "results/alerts")
    c.arrow(360, 580, 560, 410, "release/confirm")
    c.arrow(890, 335, 1090, 190, "dashboard data")
    c.arrow(1090, 580, 890, 410, "auth/AI/chat")
    c.arrow(725, 187, 725, 300, "room data")
    c.arrow(725, 445, 725, 580, "persist state")
    c.save("easystudy-current-dfd-context")


def dfd_level0() -> None:
    c = Canvas(1700, 1040, "DFD Level 0", "Main processes and data stores in the final July 2026 build.")
    processes = [
        (80, 145, "P1 Authenticate", "Turnstile, email code, Aulama ID and Google/Firebase boundary"),
        (440, 145, "P2 Discover Rooms", "home greeting, current district, search, filters, favourites, nearest"),
        (800, 145, "P3 Register Seat", "seat map, private active session, photo/student waiver"),
        (1160, 145, "P4 Release / Queue", "adjustable >=10 min release, queue, accept, notifications"),
        (260, 430, "P5 Handover", "both users confirm and profile record is created"),
        (620, 430, "P6 Report / Appeal", "reason, evidence image, AI confidence, -10 once, manual review"),
        (980, 430, "P7 Verify Student", "card upload, Qwen-VL, HK school match, admin review"),
        (1340, 430, "P8 Admin / Demo", "admin decisions, demo robot and occupancy trends"),
        (620, 715, "P9 Ask AI / Focus", "Aulama CHAT launch, quota role, Pomodoro and sounds"),
    ]
    for x, y, title, body in processes:
        c.box(x, y, 300, 115, title, body, fill=PROCESS, accent=BLUE, kind="process")
    stores = [
        (80, 870, "D1 Users", "profile, trust, role, photo_url"),
        (390, 870, "D2 Rooms", "catalogue, images, hours"),
        (700, 870, "D3 Seat workflow", "sessions, releases, queue, handovers"),
        (1010, 870, "D4 Reviews", "student cases, reports, appeals"),
        (1320, 870, "D5 Notifications", "read/unread messages"),
    ]
    for x, y, title, body in stores:
        c.box(x, y, 245, 95, title, body, fill=STORE, accent=GREEN, kind="store")
    c.box(80, 35, 210, 65, "User device", "Android / web.", fill=EXTERNAL, accent=CYAN)
    c.box(1370, 35, 250, 65, "External AI/Auth", "Cloudflare, Google, DashScope, Chat.", fill=ADMIN, accent=PURPLE)
    c.arrow(290, 68, 160, 145, "login")
    c.arrow(380, 202, 440, 202, "session")
    c.arrow(740, 202, 800, 202, "room")
    c.arrow(1100, 202, 1160, 202, "session")
    c.arrow(1310, 260, 410, 430, "claim")
    c.arrow(560, 487, 620, 487, "dispute")
    c.arrow(920, 487, 980, 487, "verify")
    c.arrow(1280, 487, 1340, 487, "review")
    c.arrow(770, 545, 770, 715, "study support")
    c.arrow(1495, 100, 1495, 430, "auth/AI")
    c.arrow(230, 260, 202, 870, "users")
    c.arrow(590, 260, 512, 870, "rooms")
    c.arrow(950, 260, 822, 870, "sessions")
    c.arrow(1310, 260, 822, 870, "queue")
    c.arrow(770, 545, 1132, 870, "cases")
    c.arrow(1490, 545, 1442, 870, "notices")
    c.save("easystudy-current-dfd-level0")


def auth_flow() -> None:
    c = Canvas(1500, 820, "Current Login / Registration Flow", "Unified Aulama ID entry replaces the old separate Firebase-only story.")
    steps = [
        (80, 165, "Welcome screen", "logo, slogan, guest mode"),
        (370, 165, "Cloudflare Turnstile", "human verification token"),
        (660, 165, "Email code", "send and verify before register"),
        (950, 165, "Aulama ID account", "email/password or Google option"),
        (1240, 165, "EasyStudy profile", "photoURL, role, trust score"),
        (370, 440, "Google option", "native flow requires real account"),
        (660, 440, "Firebase token boundary", "token exchange documented honestly"),
        (950, 440, "Session restored", "cookie/token keeps login state"),
    ]
    for x, y, title, body in steps:
        fill = ADMIN if "Turnstile" in title or "Google" in title or "Firebase" in title else PROCESS
        c.box(x, y, 235, 110, title, body, fill=fill, accent=BLUE if y < 300 else PURPLE, kind="process")
    c.arrow(315, 220, 370, 220, "register")
    c.arrow(605, 220, 660, 220, "human token")
    c.arrow(895, 220, 950, 220, "email token")
    c.arrow(1185, 220, 1240, 220, "profile")
    c.arrow(488, 275, 488, 440, "Google")
    c.arrow(605, 495, 660, 495, "ID token")
    c.arrow(895, 495, 950, 495, "accepted")
    c.arrow(1068, 440, 1068, 275, "restore")
    c.text(80, 680, "Report update: the old diagrams implied Firebase was the main app account system. The current app uses Aulama ID with Cloudflare human check and email code, while Google/Firebase remains a linked token path and native proof boundary.", 15, MUTED, 500, limit=135)
    c.save("easystudy-current-auth-flow")


def handover_flow() -> None:
    c = Canvas(1650, 950, "Seat Registration, Release, Queue and Handover", "Current user journey with seat privacy and adjustable release time.")
    steps = [
        (70, 145, "Select room", "search, current district, favourite, nearest"),
        (385, 145, "Choose role", "find a seat or register current seat"),
        (700, 145, "Register seat", "seat number stored privately"),
        (1015, 145, "Set release", "default 10 minutes; user can adjust >=10"),
        (1330, 145, "Publish release", "open queue from active session"),
        (70, 435, "Queue user joins", "position and active claim"),
        (385, 435, "Accept claim", "first user accepts; others wait"),
        (700, 435, "Owner confirms", "leaving user confirms"),
        (1015, 435, "Receiver confirms", "arriving user confirms"),
        (1330, 435, "Completed record", "profile history and notifications"),
        (700, 710, "Report once", "reason + evidence image + AI; deduct 10 only once"),
        (1015, 710, "Appeal / admin", "manual review when AI is unclear or user appeals"),
    ]
    for x, y, title, body in steps:
        fill = ADMIN if "Report" in title or "Appeal" in title else PROCESS
        accent = RED if "Report" in title else PURPLE if "Appeal" in title else TEAL
        c.box(x, y, 250, 110, title, body, fill=fill, accent=accent, kind="process")
    c.arrow(320, 200, 385, 200, "open")
    c.arrow(635, 200, 700, 200, "register")
    c.arrow(950, 200, 1015, 200, "active")
    c.arrow(1265, 200, 1330, 200, "offer")
    c.arrow(1455, 255, 195, 435, "visible release")
    c.arrow(320, 490, 385, 490, "queue")
    c.arrow(635, 490, 700, 490, "accepted")
    c.arrow(950, 490, 1015, 490, "owner ok")
    c.arrow(1265, 490, 1330, 490, "receiver ok")
    c.arrow(825, 545, 825, 710, "dispute")
    c.arrow(950, 765, 1015, 765, "appeal")
    c.text(70, 880, "Privacy rule: exact occupied seat numbers are stored for backend/admin workflow, but public room cards show occupancy and release opportunities rather than exposing every active user's seat.", 15, MUTED, 500, limit=132)
    c.save("easystudy-current-seat-handover-flow")


def verification_admin_flow() -> None:
    c = Canvas(1650, 950, "Student Verification, Report AI Review and Admin Flow", "AI-assisted checks plus manual admin controls in the latest app.")
    steps = [
        (60, 145, "Student card upload", "loading modal and clear result window"),
        (390, 145, "Qwen-VL analysis", "read student name and school name"),
        (720, 145, "HK school match", "curated tertiary/VTC + official school data"),
        (1050, 145, "Verified or pending", "success with name/school or manual review"),
        (1320, 145, "Aulama role sync", "student role and Ask AI quota path"),
        (60, 430, "Handover report", "reason + evidence image; submit once"),
        (390, 430, "Report AI review", "reasonable / unreasonable / unclear"),
        (720, 430, "Trust score rule", "reasonable report deducts 10 once"),
        (1050, 430, "Appeal channel", "user can challenge unfair decision"),
        (1320, 430, "Admin dashboard", "approve, reject, remove, resolve"),
        (720, 710, "Demo robot", "simulate users, releases, reports and trends"),
        (1050, 710, "Analytics", "occupancy chart and active session review"),
    ]
    for x, y, title, body in steps:
        fill = ADMIN if "AI" in title or "Qwen" in title or "Admin" in title else PROCESS
        c.box(x, y, 270, 110, title, body, fill=fill, accent=PURPLE if fill == ADMIN else TEAL, kind="process")
    for x1, y1, x2, y2, label in [
        (330, 200, 390, 200, "image"),
        (660, 200, 720, 200, "fields"),
        (990, 200, 1050, 200, "match"),
    ]:
        c.arrow(x1, y1, x2, y2, label)
    # Visible horizontal report flow.
    c.arrow(330, 485, 390, 485, "evidence")
    c.arrow(660, 485, 720, 485, "verdict")
    c.arrow(990, 485, 1050, 485, "appeal")
    # Admin uses both review queues and can operate the demo/analytics tools.
    c.arrow(1185, 255, 1455, 430, "manual review")
    c.arrow(1185, 540, 1455, 430, "case review")
    c.arrow(855, 710, 1455, 540, "seed status")
    c.arrow(1185, 710, 1455, 540, "trend data")
    c.save("easystudy-current-verification-admin-flow")


def ui_journey() -> None:
    c = Canvas(1500, 820, "Current UI / UX Journey", "Latest home, navigation and profile changes that replaced the older text-heavy UI.")
    steps = [
        (70, 165, "Welcome", "logo, slogan, guest mode, Turnstile before register"),
        (350, 165, "Home", "time greeting, random two-line slogan, current district"),
        (630, 165, "Search card", "transparent search, filter icon, other districts"),
        (910, 165, "Room cards", "real cover images, occupancy colors, favourites"),
        (1190, 165, "Room detail", "find/register split, seat map and private registration"),
        (210, 455, "Bottom bar", "Home, Release, Ask AI centre, Focus, Me with blur"),
        (490, 455, "Ask AI launch", "Aulama CHAT branding and loading screen"),
        (770, 455, "Focus", "Pomodoro, study sounds and loop animation"),
        (1050, 455, "Profile", "avatar crop editor, verification, APK download, appeal"),
    ]
    for x, y, title, body in steps:
        fill = ADMIN if "Ask" in title else PROCESS
        c.box(x, y, 235, 112, title, body, fill=fill, accent=PURPLE if "Ask" in title else TEAL, kind="process")
    c.arrow(305, 220, 350, 220, "login")
    c.arrow(585, 220, 630, 220, "search")
    c.arrow(865, 220, 910, 220, "filter")
    c.arrow(1145, 220, 1190, 220, "open")
    c.arrow(1320, 277, 330, 455, "navigate")
    c.arrow(445, 510, 490, 510, "centre")
    c.arrow(725, 510, 770, 510, "tab")
    c.arrow(1005, 510, 1050, 510, "tab")
    c.text(70, 700, "UI report note: the final app removes repeated guest-mode text, reduces card clutter, uses icons and room images for recognition, keeps Settings in the header menu, and supports both light/dark visual polish.", 15, MUTED, 500, limit=125)
    c.save("easystudy-current-ui-journey")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    architecture()
    erd()
    dfd_context()
    dfd_level0()
    auth_flow()
    handover_flow()
    verification_admin_flow()
    ui_journey()
    (OUT / "README.md").write_text(
        "# EasyStudy Current Diagrams\n\n"
        "Generated by `scripts/build-current-report-diagrams.py`.\n"
        "These diagrams replace the older Visual Paradigm exports in the final report and presentation.\n",
        encoding="utf-8",
    )
    print(f"Generated diagrams in {OUT}")


if __name__ == "__main__":
    main()
