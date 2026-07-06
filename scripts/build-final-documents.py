#!/usr/bin/env python3
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "deliverables"
ASSETS = OUT / "assets"
SCREENSHOTS = ROOT / "docs" / "screenshots"
VP = ROOT / "docs" / "visual-paradigm" / "exports"
DIAGRAMS = ROOT / "docs" / "diagrams"
CURRENT_DIAGRAMS = ROOT / "docs" / "current-diagrams"

FINAL_REPORT = OUT / "EasyStudy_Final_Report.docx"
FINAL_REPORT_MD = OUT / "EasyStudy_Final_Report.md"
USER_GUIDE = OUT / "EasyStudy_User_Guide.docx"
USER_GUIDE_MD = OUT / "EasyStudy_User_Guide.md"
INSTALL_GUIDE = OUT / "EasyStudy_Installation_Guide.docx"
INSTALL_GUIDE_MD = OUT / "EasyStudy_Installation_Guide.md"
SCRIPT_DOCX = OUT / "EasyStudy_Final_Presentation_Script.docx"
SCRIPT_MD = OUT / "EasyStudy_Final_Presentation_Script.md"
PEER_REVIEW_DIR = OUT / "peer-reviews"

BLUE = "2E74B5"
DARK_BLUE = "1F4D78"
INK = "1F2937"
MUTED = "667085"
FILL = "F2F4F7"
TEAL = "087A8D"
GOLD = "FFF4D6"


GROUP = [
    ("AU Chun Ngai", "歐駿毅", "Firebase/auth coordination, backend review, demo verification support"),
    ("OU Qixi", "歐啟熙", "Integration lead, Expo workflow, UI/logo polish, documentation, GitHub packaging"),
    ("CHAN Chun Hei", "陳俊熹", "API/data-flow testing, handover workflow checks, report evidence support"),
    ("LAU Wai Shing", "劉煒承", "UI/UX review, usability evidence, presentation and peer-review preparation"),
]

PEER_REVIEW_SLUGS = {
    "AU Chun Ngai": "au_chun_ngai",
    "OU Qixi": "ou_qixi",
    "CHAN Chun Hei": "chan_chun_hei",
    "LAU Wai Shing": "lau_wai_shing",
}

GROUP_CONTACTS = [
    ("Leader", "250345400", "AU Chun Ngai", "歐駿毅", "51789601", "250345400@stu.vtc.edu.hk"),
    ("Member", "250047027", "OU Qixi", "歐啟熙", "56423298", "250047027@stu.vtc.edu.hk"),
    ("Member", "250103331", "CHAN Chun Hei", "陳俊熹", "91096812", "250103331@stu.vtc.edu.hk"),
    ("Member", "250235930", "LAU Wai Shing", "劉煒承", "55899269", "250235930@stu.vtc.edu.hk"),
]

FEATURES = [
    ("Aulama ID sign-in", "Completed", "Unified Aulama ID email/password registration and login, with Cloudflare Turnstile human check, email verification code, Google option, session restore, and photoURL mapping when returned."),
    ("Study-room search, favourites, and sorting", "Completed", "Home greeting, random slogan, current district, search card, region filter, room cover images, occupancy status, favourites, people-count sorting, and nearest-first location sorting."),
    ("Student verification", "Completed", "Student-card upload shows a full-screen loading/result modal, can be reviewed by DashScope/Qwen-VL backend AI, matched against HK school records, or routed to manual review when confidence is low."),
    ("Seat registration", "Completed", "Student selects a current seat and records active session evidence."),
    ("Release queue and handover", "Completed", "Owner releases a seat with an adjustable release time; minimum is 10 minutes for real handover use, while opening-hour enforcement is temporarily disabled for testing."),
    ("AI handover evidence review", "Completed", "Reports require one submission per case, can include image evidence, AI returns a confidence verdict, and valid reports deduct 10 trust points only once."),
    ("Availability report", "Completed", "Users can submit low/medium/high occupancy reports that update room cards."),
    ("Notifications and profile", "Completed", "Release, queue, promotion, expiry, completed handover messages, avatar crop editor, APK download, current seat, history, and appeals are modeled and shown."),
    ("Ask AI / Aulama CHAT", "Completed", "The centre navigation action opens Aulama CHAT for study support while leaving EasyStudy's core workflow intact."),
    ("Admin dashboard", "Completed", "Admin users can review student-verification cases with uploaded images, remove verification for retesting, review reports/appeals, manage users, view active sessions, run the demo robot, and inspect occupancy trends."),
    ("Settings and language", "Completed", "Language switch moved into Settings and supports English / Traditional Chinese."),
    ("Focus tools", "Completed", "25/5 Pomodoro timer, break/long-break modes, local foreground study-sound playback, and animation-ready UI are local-only and do not affect backend state."),
    ("Simplified mobile navigation", "Completed", "Bottom navigation uses Home, Release, centre Ask AI, Focus, and Me. Study-room details are reached from Home cards; Settings remains in the header."),
    ("Firebase Google Sign-In", "Boundary proof", "Native Android app reaches Google Play Services account setup; full Google credential to Firebase ID token to backend exchange is not yet proven."),
    ("Android local AI verifier", "Boundary proof", "Native module is callable; emulator returns AICore unsupported and app falls back safely."),
]

COURSE_INTEGRATION = [
    (
        "ITP4213 - User Experience and User Interface Design",
        "Figma path tools, App Store / Google Play UI recreation, Weather prototype, sign-in experience, app icon guideline, and larger-screen UI.",
        "Aulama ID login UI, modern logo/icon, streamlined mobile navigation with centre Ask AI action, Settings language switch, Figma/Stitch UI exploration, and English screenshots.",
    ),
    (
        "ITP4231 - Mobile Cloud Computing",
        "Django REST, FastAPI, Express, CRUD APIs, JSON, MySQL, MongoDB Atlas, third-party API integration, Docker, and client API calls.",
        "FastAPI backend, /api/health, room/search/report/handover APIs, MySQL persistent storage, Docker Compose MySQL service, and 10.0.2.2 emulator routing.",
    ),
    (
        "ITP4229M - Mobile Application Development Project with AI",
        "Design Thinking, SDLC, requirements, Gantt, Git, DFD, Android UI, AI, Firebase, testing, and final packaging.",
        "ERD/DFD, plan comparison, code ZIP, Firebase/AI boundaries, test evidence, guides, PPT, and script.",
    ),
]

REFERENCES = [
    "Hong Kong Public Libraries. Notes on Application for Students' Study Room Admission Card. https://www.hkpl.gov.hk/",
    "VTC Moodle AY2526. ITP4229M Mobile Application Development Project with AI course materials. https://moodle2526.vtc.edu.hk/course/view.php?id=12123",
    "VTC Moodle AY2526. ITP4231 Mobile Cloud Computing course materials. https://moodle2526.vtc.edu.hk/course/view.php?id=17609",
    "VTC Moodle AY2526. ITP4213 User Experience and User Interface Design course materials. https://moodle2526.vtc.edu.hk/course/view.php?id=16303",
    "Firebase Documentation. Authenticate with Google on Android. https://firebase.google.com/docs/auth/android/google-signin",
    "Expo Documentation. Development builds. https://docs.expo.dev/develop/development-builds/introduction/",
    "Expo Documentation. Audio. https://docs.expo.dev/versions/latest/sdk/audio/",
    "FastAPI Documentation. https://fastapi.tiangolo.com/",
    "Android Developers Blog. Gemma 4 and local agentic intelligence on Android. https://developer.android.com/blog/posts/gemma-4-the-new-standard-for-local-agentic-intelligence-on-android",
    "Visual Paradigm Online. Data Flow Diagram and ERD drawing tool. https://online.visual-paradigm.com/",
    "IBM Think. What is a data flow diagram? https://www.ibm.com/think/topics/data-flow-diagram",
    "Lucid Software. What is an entity relationship diagram? https://lucid.co/diagram/erd/tutorial",
    "The C4 model for visualising software architecture. https://c4model.com/",
    "React Native Documentation. https://reactnative.dev/",
]


def rgb(value: str) -> RGBColor:
    return RGBColor.from_string(value.replace("#", ""))


def set_run(run, size: float = 11, bold: bool = False, color: str = INK, italic: bool = False) -> None:
    run.font.name = "Calibri"
    run._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    run._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = rgb(color)


def cell_shade(cell, color: str) -> None:
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), color.replace("#", ""))
    cell._tc.get_or_add_tcPr().append(shd)


def set_cell_width(cell, width_in: float) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_w = tc_pr.first_child_found_in("w:tcW")
    if tc_w is None:
        tc_w = OxmlElement("w:tcW")
        tc_pr.append(tc_w)
    tc_w.set(qn("w:w"), str(int(width_in * 1440)))
    tc_w.set(qn("w:type"), "dxa")
    cell.width = Inches(width_in)


def add_page_field(run) -> None:
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = "PAGE"
    sep = OxmlElement("w:fldChar")
    sep.set(qn("w:fldCharType"), "separate")
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, instr, sep, end])


def style_document(doc: Document, title: str) -> None:
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)
    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.font.color.rgb = rgb(INK)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.10
    for name, size, color, before, after in [
        ("Heading 1", 16, BLUE, 16, 8),
        ("Heading 2", 13, BLUE, 12, 6),
        ("Heading 3", 12, DARK_BLUE, 8, 4),
    ]:
        style = styles[name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = rgb(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True
    for name in ["List Bullet", "List Number"]:
        styles[name].font.name = "Calibri"
        styles[name].font.size = Pt(11)
        styles[name].paragraph_format.space_after = Pt(4)
    footer = section.footer.paragraphs[0]
    footer.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), WD_TAB_ALIGNMENT.RIGHT)
    set_run(footer.add_run(title), size=9.5, color=MUTED)
    set_run(footer.add_run("\tPage "), size=9.5, color=MUTED)
    add_page_field(footer.add_run())


def add_page_break(doc: Document) -> None:
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)


def p(doc: Document, text: str, *, bold_prefix: str | None = None) -> None:
    para = doc.add_paragraph()
    para.paragraph_format.space_after = Pt(6)
    if bold_prefix and text.startswith(bold_prefix):
        set_run(para.add_run(bold_prefix), bold=True)
        set_run(para.add_run(text[len(bold_prefix):]))
    else:
        set_run(para.add_run(text))


def bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        para = doc.add_paragraph(style="List Bullet")
        set_run(para.add_run(item))


def numbered(doc: Document, items: list[str]) -> None:
    for item in items:
        para = doc.add_paragraph(style="List Number")
        set_run(para.add_run(item))


def table(doc: Document, headers: list[str], rows: list[tuple[str, ...]], widths: list[float]) -> None:
    tbl = doc.add_table(rows=1, cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.style = "Table Grid"
    tbl.autofit = False
    for idx, header in enumerate(headers):
        cell = tbl.rows[0].cells[idx]
        set_cell_width(cell, widths[idx])
        cell_shade(cell, FILL)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        para = cell.paragraphs[0]
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_run(para.add_run(header), size=10, bold=True, color=DARK_BLUE)
    for row in rows:
        cells = tbl.add_row().cells
        for idx, value in enumerate(row):
            cell = cells[idx]
            set_cell_width(cell, widths[idx])
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            para = cell.paragraphs[0]
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            set_run(para.add_run(value), size=9.4)
    doc.add_paragraph()


def figure(doc: Document, image_path: Path, caption: str, width: float = 6.2) -> None:
    if not image_path.exists():
        para = doc.add_paragraph()
        set_run(para.add_run(f"[Missing figure: {image_path.relative_to(ROOT)}]"), color="9B1C1C", italic=True)
        return
    para = doc.add_paragraph()
    para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    para.paragraph_format.keep_with_next = True
    para.add_run().add_picture(str(image_path), width=Inches(width))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_after = Pt(10)
    set_run(cap.add_run(caption), size=9.3, color=MUTED, italic=True)


def screenshot_row(doc: Document, figures: list[tuple[Path, str]], width: float = 2.0) -> None:
    tbl = doc.add_table(rows=2, cols=len(figures))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    for col, (path, caption) in enumerate(figures):
        img_cell = tbl.rows[0].cells[col]
        cap_cell = tbl.rows[1].cells[col]
        set_cell_width(img_cell, width + 0.08)
        set_cell_width(cap_cell, width + 0.08)
        img_cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        cap_cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        para = img_cell.paragraphs[0]
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        if path.exists():
            para.add_run().add_picture(str(path), width=Inches(width))
        else:
            set_run(para.add_run("Missing image"), size=9, color="9B1C1C")
        cap = cap_cell.paragraphs[0]
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_run(cap.add_run(caption), size=8.3, color=MUTED, italic=True)
    doc.add_paragraph()


def cover(doc: Document, report_title: str, subtitle: str) -> None:
    logo = ASSETS / "hkiit-logo.png"
    if logo.exists():
        para = doc.add_paragraph()
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        para.paragraph_format.space_after = Pt(16)
        para.add_run().add_picture(str(logo), width=Inches(2.0))
    for text, size, bold, after in [
        ("Hong Kong Institute of Information Technology", 18, True, 2),
        ("at Hong Kong Institute of Vocational Education (Sha Tin)", 13, False, 16),
        ("IT114118 AI and Mobile Applications Development", 12, False, 2),
        ("ITP4229M / ITP4231 / ITP4213 Integrated Group Project", 12, False, 18),
        ("Project Title: EasyStudy", 14, True, 8),
        (report_title, 26, True, 18),
        (subtitle, 12, False, 14),
    ]:
        para = doc.add_paragraph()
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        para.paragraph_format.space_after = Pt(after)
        set_run(para.add_run(text), size=size, bold=bold, color="0B4F82" if bold else INK)
    table(doc, ["Role", "Student ID", "Name", "Chinese Name", "Phone", "Email"], GROUP_CONTACTS, [0.75, 0.95, 1.25, 0.9, 0.8, 1.85])
    para = doc.add_paragraph()
    para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_run(para.add_run("Submission period: Final Presentation and Final Report"), size=11, bold=True)
    add_page_break(doc)


def toc(doc: Document) -> None:
    items = [
        "Abstract",
        "Introduction",
        "Functional Requirements",
        "Problem Analysis",
        "Detailed Design",
        "Test Plan and Test Results",
        "Critical Evaluation",
        "Initial Project Plan vs Final Project Plan",
        "References",
        "Appendices",
    ]
    para = doc.add_paragraph()
    para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    para.paragraph_format.space_after = Pt(14)
    set_run(para.add_run("Table of Contents"), size=18, bold=True, color="0B4F82")
    for idx, item in enumerate(items, start=1):
        para = doc.add_paragraph()
        para.paragraph_format.left_indent = Inches(0.15)
        para.paragraph_format.tab_stops.add_tab_stop(Inches(6.35), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
        set_run(para.add_run(f"{idx}. {item}"))
        set_run(para.add_run("\t"))
    add_page_break(doc)


def build_final_report() -> None:
    doc = Document()
    style_document(doc, "EasyStudy Final Report")
    cover(doc, "Final Report", "Updated from the earlier prototype to final coursework evidence")
    toc(doc)
    doc.add_heading("1. Abstract", level=1)
    p(doc, "EasyStudy is a mobile prototype for students who use public-library study rooms. It helps users search study rooms, estimate occupancy, register a current seat, release a seat before leaving, join a queue, complete a handover, and record the result in a profile.")
    p(doc, "This final report updates the earlier prototype after the app gained Aulama ID sign-in, Cloudflare Turnstile, email verification codes, room cover images, current-district discovery, favourites, Ask AI / Aulama CHAT access, an admin dashboard, demo robot data generation, DashScope/Qwen image verification, manual student-review handling, report evidence review, an avatar crop editor, APK download, Focus tools, nearest-first location sorting, a simplified mobile navigation layout, a clearer settings-based language switch, current English demo screenshots, native Firebase boundary evidence, and Android local verifier boundary evidence. The report keeps implementation claims conservative: Aulama ID email/password is the current user-facing sign-in path; Google/Firebase and supported-device AICore/Gemma verification remain boundary items unless proven by a real native build/device.")
    doc.add_heading("2. Introduction", level=1)
    p(doc, "During exam seasons, students often waste time travelling to a study room without knowing whether a usable seat is available. When an existing user plans to leave, there is no fair app-based handover channel, so other students depend on luck or informal communication.")
    p(doc, "EasyStudy addresses this by combining study-room discovery, favourites, active seat registration, release/queue/handover workflow, profile records, reports/appeals, notifications, student verification, and admin review. The final prototype also includes a local Focus page with a Pomodoro timer and foreground study-sound playback to support the actual study session after a student finds a seat.")
    p(doc, "This document follows the final report requirements: functional requirements, problem analysis, detailed design, test plan/results, critical evaluation, plan comparison, references, and appendices. User Guide and Installation Guide are separate deliverables.")
    doc.add_heading("2.1 Integration of the Three Modules", level=2)
    p(doc, "Because EasyStudy is submitted across ITP4229M, ITP4231, and ITP4213, the final version intentionally maps the taught material from each module into the product, documentation, and evidence package. Moodle lab/workshop pages and downloaded worksheets were reviewed before this update.")
    table(doc, ["Module", "Relevant taught content reviewed", "How it is applied in EasyStudy"], COURSE_INTEGRATION, [1.45, 2.2, 2.8])
    doc.add_heading("3. Functional Requirements", level=1)
    doc.add_heading("3.1 Functional Scope", level=2)
    table(doc, ["Function", "Final Status", "Evidence / Boundary"], FEATURES, [2.05, 1.2, 3.15])
    doc.add_heading("3.2 Non-Functional Requirements", level=2)
    table(
        doc,
        ["Requirement", "Final Target", "Current Evidence"],
        [
            ("Demo reliability", "Core product checks should remain stable while formal sign-in uses Aulama ID email/password or Google.", "Automated tests use controlled test accounts and seeded backend state; this is not presented as a separate user login route."),
            ("Rollback safety", "Native Firebase/AI work must not break the app if unsupported.", "Firebase and local verifier are separated by environment/build boundaries."),
            ("Security", "No local env, Firebase config, service account, or personal email in code ZIP.", "Code-only package script validates forbidden files, Firebase config, non-school email addresses, and generic secret patterns."),
            ("Privacy", "Location is used only for nearest-first sorting and is not saved to backend state.", "Foreground location permission is requested only when the user taps the nearest sort option."),
            ("Performance / latency", "Study-room search, queue, and handover actions should respond within a few seconds in the classroom test environment.", "Backend tests and emulator runs use FastAPI with MySQL-backed persistence for shared application state."),
            ("Accessibility / usability", "English and Traditional Chinese UI, readable light mode, clear Settings entry.", "Final screenshots show English UI; settings controls language and appearance."),
            ("Capacity", "Prototype should support classroom-scale demo users, not production public load.", "FastAPI with MySQL and indexed entity tables supports classroom demo/UAT and provides a clearer path to larger deployment than a single file store."),
        ],
        [1.6, 2.25, 2.6],
    )
    doc.add_heading("4. Problem Analysis", level=1)
    p(doc, "The old report diagrams are no longer accurate because the app moved from a simple Firebase-style prototype into the current Aulama ID + VPS FastAPI + MySQL backend architecture. The final diagram set was redrawn after reviewing standard DFD/ERD/C4 diagram conventions: external actors are separated from internal processes, data stores are explicit, flow arrows are labelled, and ERD entities identify PK/FK relationships. The new diagrams below are generated from the current implementation scope rather than copied from the earlier prototype.")
    figure(doc, CURRENT_DIAGRAMS / "easystudy-current-architecture.png", "Figure 1. Current C4-style architecture: React Native app, Aulama ID, FastAPI API, MySQL database, AI/admin services, and external boundaries.", 6.45)
    figure(doc, CURRENT_DIAGRAMS / "easystudy-current-erd.png", "Figure 2. Current Entity Relationship Diagram for the MySQL-backed EasyStudy data model.", 6.45)
    figure(doc, CURRENT_DIAGRAMS / "easystudy-current-dfd-context.png", "Figure 3. Current DFD Context Diagram showing students, seat owners, admin, and Aulama/cloud services around the EasyStudy boundary.", 6.45)
    figure(doc, CURRENT_DIAGRAMS / "easystudy-current-dfd-level0.png", "Figure 4. Current DFD Level 0 Diagram covering authentication, room discovery, seat registration, release/queue, handover, reports, verification, admin/demo, and Ask AI/Focus.", 6.45)
    add_page_break(doc)
    for idx, (name, caption) in enumerate(
        [
            ("easystudy-current-auth-flow.png", "Figure 5. Current authentication and registration flow: welcome, Cloudflare Turnstile, email code, Aulama ID, Google/Firebase boundary, and profile restore."),
            ("easystudy-current-seat-handover-flow.png", "Figure 6. Current seat registration, adjustable release time, queue, handover confirmation, report, and appeal flow."),
            ("easystudy-current-verification-admin-flow.png", "Figure 7. Current student-card AI/manual review, report AI review, trust score, admin dashboard, demo robot, and analytics flow."),
            ("easystudy-current-ui-journey.png", "Figure 8. Current UI/UX journey replacing the older text-heavy home with greeting, hero search, room cards, bottom bar, Ask AI, Focus, and Profile."),
        ],
        start=1,
    ):
        figure(doc, CURRENT_DIAGRAMS / name, caption, 6.45)
        if idx in {2}:
            add_page_break(doc)
    doc.add_heading("4.1 Use Case Summary", level=2)
    table(
        doc,
        ["Actor", "Use Cases"],
        [
            ("Student user", "Aulama ID email/password or Google login, guest occupancy browsing, search study rooms, filter by district, sort by people count or nearest location, favourite a study room, register current seat, release seat, join queue, confirm handover, submit report/appeal evidence, open Ask AI, and use Focus tools."),
            ("Seat owner", "Register active seat, release seat, confirm leaving, receive completion notice."),
            ("Queue student", "Find open release, join/accept queue, confirm arrival, receive handover result."),
            ("Aulama ID / Firebase Auth / Google", "Validate cloud identity tokens and link them to EasyStudy users; native Google is only marked complete after real token exchange proof."),
            ("Admin user", "Review student-verification requests, report evidence, appeals, user trust scores, active sessions, and occupancy trends."),
        ],
        [1.35, 5.1],
    )
    doc.add_heading("4.2 Data Dictionary", level=2)
    table(
        doc,
        ["Entity", "Key Fields", "Purpose"],
        [
            ("USER", "user_id, name, email, role, trust_score, student verification state", "Stores user profile and trust state."),
            ("AUTH_IDENTITY", "auth_id, user_id, provider, provider_uid, last_login_at", "Links local/Firebase identities to app users."),
            ("ROOM", "room_id, name, location, capacity, opening_hours, optional coordinates", "Represents public study-room metadata and supports nearest-first sorting."),
            ("SEAT", "seat_id, room_id, seat_label, zone, status", "Represents a seat candidate inside a study room."),
            ("SEAT_SESSION", "session_id, user_id, seat_id, start_time, end_time, status", "Tracks current private seat ownership."),
            ("RELEASE", "release_id, session_id, owner_user_id, status, released_at, expires_at", "Creates a public release offer from an active session."),
            ("QUEUE_ENTRY", "queue_id, release_id, user_id, position, status, joined_at", "Controls fair queue order and active claims."),
            ("HANDOVER", "handover_id, release_id, queue_id, owner_user_id, receiver_user_id, confirmed_at, result", "Records successful or failed transfer."),
            ("VERIFICATION_RESULT", "verification_id, session_id, handover_id, engine, status, confidence, reason", "Stores student-card, seat-photo, backend Qwen, or local-verifier result."),
            ("USER_REPORT", "report_id, reporter_user_id, target_user_id, handover_id, reason, evidence_status", "Stores handover dispute/report evidence for AI or admin review."),
            ("APPEAL", "appeal_id, report_id, user_id, reason, status", "Stores appeal records after report or verification decisions."),
            ("NOTIFICATION", "notification_id, user_id, type, message, read_status, created_at", "Stores alerts and state changes."),
            ("AVAILABILITY_REPORT", "report_id, user_id, room_id, occupancy_level, reported_at, note", "Stores crowd-sourced room occupancy reports."),
        ],
        [1.45, 2.6, 2.4],
    )
    doc.add_heading("5. Detailed Design", level=1)
    doc.add_heading("5.1 Data Design", level=2)
    p(doc, "The backend stores shared EasyStudy state through the FastAPI API and MySQL persistence layer. The MySQL schema covers users, rooms, favourites, seat sessions, release offers, handover records, chat messages, reports, appeals, notifications, student-verification reviews, and admin actions.")
    bullets(doc, [
        "SeatSession is private until the user releases it.",
        "Room coordinates are static public metadata used only to calculate display distance from the current device location.",
        "Current device location is kept in frontend memory for sorting and is not posted to the backend.",
        "ReleaseOffer exposes only the handover opportunity and queue status.",
        "QueueEntry grants one active claim at a time.",
        "Handover records owner and receiver confirmation as evidence.",
        "VerificationResult can be verified, needs_retake, unsupported, waived, or pending.",
    ])
    doc.add_heading("5.2 Software / Hardware Architecture", level=2)
    table(
        doc,
        ["Layer", "Technology", "Role"],
        [
            ("Mobile", "React Native, Expo, TypeScript", "Main user workflow, location sorting, settings, Focus tools, screenshots, and demo flow."),
            ("Backend", "FastAPI on Japan VPS and local Mac", "Room catalogue, queue rules, controlled test data, handover completion, health check, Aulama/Firebase token boundary."),
            ("Storage", "MySQL database", "Remote persistent storage for users, seat sessions, release offers, handovers, reports, notifications, and admin review data."),
            ("Auth", "Aulama ID plus Firebase token endpoints", "Aulama ID email/password is the current app path; native Google proof reached Google Play Services account setup but full backend token exchange remains unproven."),
            ("Backend AI", "DashScope / Qwen-VL", "Student-card and report-evidence images can be reviewed by backend AI when a valid DashScope key is configured."),
            ("Local AI", "Android native module / AICore boundary", "Callable native verifier returns unsupported on emulator and falls back safely."),
            ("Admin", "FastAPI admin endpoints and mobile admin screen", "Admin users can review student verification, reports, appeals, users, and occupancy trends."),
            ("Test hardware", "Android Studio emulator", "Main evidence environment for Expo Go and native boundary screenshots."),
        ],
        [1.2, 2.05, 3.2],
    )
    doc.add_heading("5.3 UI Design", level=2)
    p(doc, "The final UI uses a cleaner light-mode palette, Settings-based language switching, recognizable navigation, a centre Ask AI action, and an EasyStudy brand mark. The bottom navigation was simplified because the earlier version looked crowded on mobile. Study-room detail is reached from Home cards, and Settings remains as a header icon.")
    screenshot_row(doc, [(SCREENSHOTS / "01-home-current.png", "Figure 9. Home/Search"), (SCREENSHOTS / "02-student-verification.png", "Figure 10. Student verification"), (SCREENSHOTS / "08-settings-language.png", "Figure 11. Settings")])
    screenshot_row(doc, [(SCREENSHOTS / "05-release-queue.png", "Figure 12. Release queue"), (SCREENSHOTS / "07-profile-result.png", "Figure 13. Profile result"), (SCREENSHOTS / "09-focus-tools.png", "Figure 14. Focus tools")])
    doc.add_heading("5.4 Course Learning Applied to Design Decisions", level=2)
    bullets(doc, [
        "ITP4213 influenced the visible UI decisions: Aulama ID login page hierarchy, app icon/logo polish, light-mode readability, simplified mobile navigation, centre Ask AI affordance, Settings placement, and the final English screenshot set used for reporting.",
        "ITP4231 influenced the backend and installation design: API-first separation, FastAPI endpoints, admin/review APIs, health check evidence, MySQL persistent storage, emulator network routing, Docker Compose, and VPS deployment.",
        "ITP4229M influenced the project evidence: requirement scope, ERD/DFD problem analysis, project schedule comparison, GitHub/version-control packaging, Firebase and AI proof boundaries, and the final testing/evidence checklist.",
    ])
    doc.add_heading("6. Test Plan and Test Results", level=1)
    table(
        doc,
        ["Test Area", "Method", "Expected / Result"],
        [
            ("Backend flow", "./scripts/verify-demo.sh", "4 backend flow tests passed."),
            ("Mobile TypeScript", "npx tsc --noEmit", "No TypeScript errors."),
            ("Design token", "JSON parse check in verify script", "design tokens JSON ok."),
            ("Backend health", "GET /api/health", "status ok, service EasyStudy API."),
            ("Manual app demo", "Emulator smoke test", "Aulama ID sign-in screen, guest occupancy browsing, search, location sorting permission flow, queue, handover, profile, settings, Ask AI affordance, Admin screen where available, and Focus tools."),
            ("Course integration review", "Moodle lab/workshop worksheets and course sections", "ITP4213 UI/UX, ITP4231 cloud/API, and ITP4229M project/AI/testing content are mapped into this report and the presentation."),
            ("Navigation design", "Emulator visual check", "Bottom bar keeps the core mobile tabs and a centre Ask AI action."),
            ("Native Google", "Android native build screenshot", "Google Play Services account setup reachable; no full token exchange claim."),
            ("Android local verifier", "Feature-flagged native build log", "AICore unsupported on emulator; fallback did not block workflow."),
        ],
        [1.45, 2.25, 2.75],
    )
    figure(doc, SCREENSHOTS / "01-verify-script.png", "Figure 15. Fresh automated verification evidence.", 6.3)
    figure(doc, SCREENSHOTS / "02-backend-health.png", "Figure 16. Backend health evidence.", 6.3)
    figure(doc, SCREENSHOTS / "10-native-google-login-release-emulator.png", "Figure 17. Native Google Sign-In button evidence.", 2.3)
    figure(doc, SCREENSHOTS / "11-google-play-services-account-setup.png", "Figure 18. Google Play Services account setup boundary evidence.", 2.3)
    figure(doc, SCREENSHOTS / "android-local-verifier-aicore-unsupported-fallback.png", "Figure 19. Android local verifier unsupported fallback evidence.", 2.3)
    doc.add_heading("7. Critical Evaluation", level=1)
    doc.add_heading("7.1 Problems and Difficulties Encountered", level=2)
    bullets(doc, [
        "Expo Go cannot prove native Google Sign-In; the final login screen uses Aulama ID with a Google option, and native proof is separated from general UI workflow testing.",
        "AICore/Gemma-style verification depends on a supported Android runtime; the emulator returned a documented unsupported result.",
        "DashScope/Qwen image verification depends on a valid pay-as-you-go API key; Coding Plan keys are documented separately and are not treated as production backend keys.",
        "The old DFD/ERD images became inaccurate after the app switched to Aulama ID, Cloudflare Turnstile, email-code registration, VPS FastAPI storage, AI/manual review, demo robot, and Ask AI; the final report therefore uses a newly generated current-state diagram set.",
        "The project originally focused on availability only; the final scope expanded to Aulama ID, Ask AI, admin review, AI image verification, queue/handover, reports/appeals, settings, Focus tools, and nearest-first sorting.",
        "The project had to satisfy three module expectations at the same time: ITP4213 visual/UI evidence, ITP4231 cloud/API/backend evidence, and ITP4229M final product/report/testing/AI evidence.",
        "The first bottom navigation design had too many items and looked crowded, so it was reduced to the core tabs with one centre Ask AI action for mobile readability.",
        "The public-library data source is catalogue/demo based; no official live seat sensor or booking API is integrated.",
    ])
    doc.add_heading("7.2 Limitations", level=2)
    bullets(doc, [
        "EasyStudy cannot physically enforce that a public-library seat is transferred to the queue student.",
        "Student verification is a prototype trust signal, not an official school identity check.",
        "Ask AI opens Aulama CHAT as supporting help, but it is not required for the core handover transaction.",
        "Real Firebase Google login is not marked complete until a real Google account completes token exchange through the backend.",
        "Local AI verification is not marked complete until a supported Android device returns verified or needs_retake from the native engine.",
    ])
    doc.add_heading("8. Initial Project Plan vs Final Project Plan", level=1)
    table(
        doc,
        ["Area", "Initial Plan", "Final Outcome / Change"],
        [
            ("Availability concept", "Show study-room availability.", "Expanded to search, favourite, user reports, seat registration, release queue, and handover record."),
            ("Authentication", "Use Google/Firebase login.", "Aulama ID email/password is implemented, with Google option using the same cloud identity path; full native Google token exchange remains a boundary until proven."),
            ("AI verification", "Explore local mobile AI.", "Backend Qwen/DashScope image verification and report review are implemented where configured; Android verifier contract exists, with emulator proving unsupported fallback, not completed Gemma."),
            ("UI/UX", "Basic app prototype.", "Improved light-mode design, modern logo, simplified navigation with centre Ask AI action, Settings language switch, English final screenshots."),
            ("Location assistance", "Not included.", "Added foreground-only nearest-first study-room sorting with a permission fallback."),
            ("Study support", "Seat workflow only.", "Added Focus tab with 25/5 Pomodoro and local foreground study-sound playback."),
            ("Admin/review", "Not included.", "Added admin dashboard for student verification, handover reports, appeals, active sessions, users, and occupancy trends."),
            ("Submission evidence", "Previous report and presentation.", "Final report, user guide, installation guide, PPT, script, QA screenshots, and code-only package."),
            ("Cross-module learning", "The initial plan focused mainly on the project idea.", "Final deliverables explicitly connect ITP4213 UI/UX, ITP4231 cloud/API implementation, and ITP4229M AI/project management/testing requirements."),
        ],
        [1.25, 2.25, 3.0],
    )
    doc.add_heading("9. References", level=1)
    for ref in REFERENCES:
        para = doc.add_paragraph(style="List Number")
        set_run(para.add_run(ref), size=10.4)
    doc.add_heading("10. Appendices", level=1)
    doc.add_heading("Appendix A: Group Contribution Summary", level=2)
    for name, zh, role in GROUP:
        p(doc, f"{name} / {zh}: {role}")
    doc.add_heading("Appendix B: Submission Notes", level=2)
    bullets(doc, [
        "No Log Book is included because the teacher said it is not required.",
        "No formal questionnaire result is included because no final questionnaire dataset was supplied.",
        "The code-only ZIP is generated separately and excludes documents, screenshots, local environment files, Firebase config, dependencies, and build caches.",
    ])
    doc.add_heading("Appendix C: Reviewed Course Material Summary", level=2)
    bullets(doc, [
        "ITP4213 Moodle content reviewed: Figma tools/resources, CA UI/UX redesign, peer review, EA group project, Figma camera icon lab, App Store / Google Play recreation lab, Weather Clothing prototype lab, Sign-in Experience lab, App Icon Design lab, and lecture files on display, UI/UX, app evolution, and larger-screen design.",
        "ITP4231 worksheets reviewed: Django REST book API, FastAPI event API, Express pet adoption API, FastAPI + MySQL attendance CRUD, related-table MySQL race ranking/statistics API, Flask + MongoDB Atlas pet health diary, Docker basics, Node.js third-party currency converter API, FastAPI + MongoDB mood diary, HTML client connection, and Android Retrofit client connection.",
        "ITP4229M Moodle content reviewed: final submission requirements, project/rubric/report/presentation files, Design Thinking, SDLC, requirements definition, planning/Gantt chart, Git/version control, DFD/process modelling examples, Android UI, AI overview/prompt engineering/integration testing, Firebase, and testing sections.",
    ])
    doc.save(FINAL_REPORT)


def guide_doc(title: str, md_lines: list[str], output: Path) -> None:
    doc = Document()
    style_document(doc, title)
    para = doc.add_paragraph()
    set_run(para.add_run(title), size=22, bold=True, color=BLUE)
    for index, line in enumerate(md_lines):
        if not line.strip():
            continue
        if index == 0 and line == f"# {title}":
            continue
        if line.startswith("# "):
            doc.add_heading(line[2:], level=1)
        elif line.startswith("## "):
            doc.add_heading(line[3:], level=2)
        elif line.startswith("### "):
            doc.add_heading(line[4:], level=3)
        elif line.startswith("- "):
            bullets(doc, [line[2:]])
        elif line[0:3].replace(".", "").isdigit() and ". " in line[:5]:
            p(doc, line)
        else:
            p(doc, line)
    doc.save(output)


def build_guides() -> None:
    user_lines = [
        "# EasyStudy User Guide",
        "This guide explains how a student uses the final EasyStudy prototype.",
        "## 1. Start and Login",
        "Step 1. Open the EasyStudy app in an Android development or production build.",
        "Step 2. On first use, complete the welcome screen, Cloudflare human check, email verification code, and Aulama ID registration form.",
        "Step 3. Enter Aulama ID email and password, restore an existing session, or choose Sign in with Google.",
        "Step 4. If Google account setup is unavailable during testing, record the issue as a native boundary and use Aulama ID email/password or guest browsing for the rest of the demo.",
        "## 2. Search and Favourite a Study Room",
        "Step 1. Open the Home/Search tab.",
        "Step 2. Check the greeting, current district, room cover cards, and random study slogan on the home page.",
        "Step 3. Enter a study-room name, district, or region in the search card.",
        "Step 4. Use district/region filters, favourites, and people-count sorting to compare occupancy.",
        "Step 5. Tap Nearest if you want EasyStudy to ask for location permission and sort study rooms from near to far.",
        "Step 6. Tap a study-room card to open its room detail and seat workflow.",
        "Step 7. Tap the favourite control to save a study room and make it easier to select next time.",
        "## 3. Verify Student Status",
        "Step 1. Open Profile or the verification entry.",
        "Step 2. Expand the student verification card and upload a clear student-card image.",
        "Step 3. Wait for the full-screen loading result. A successful result shows the student name and school; an unclear result moves to manual review.",
        "Step 4. Check that the profile shows verified, rejected, pending/manual review, or unsupported fallback result. Backend AI may use DashScope/Qwen-VL when configured.",
        "## 4. Register, Release, Queue, and Handover",
        "Step 1. Select a room and register the current seat.",
        "Step 2. When preparing to leave, create a release offer. The default release time is 10 minutes and can be adjusted upward; this gives other users time to arrive.",
        "Step 3. The queue student opens the release and accepts the active claim.",
        "Step 4. Owner and queue student confirm the handover.",
        "Step 5. Open Profile to check the completed handover record.",
        "## 5. Handover Report and Appeal",
        "Step 1. If a handover problem occurs, submit a report with a reason and image evidence where possible. A report can only be submitted once for the same case.",
        "Step 2. AI reviews the evidence and returns a confidence result. Valid reports deduct 10 trust points once; unclear reports can move to manual review.",
        "Step 3. Check whether the case is marked open, reviewing, resolved, rejected, or closed.",
        "Step 4. Submit an appeal if the user disagrees with the report outcome.",
        "## 6. Availability Report",
        "Step 1. Open the selected room.",
        "Step 2. Submit low, medium, or high occupancy.",
        "Step 3. Return to the room list and check the updated occupancy signal.",
        "## 7. Ask AI and Admin",
        "Step 1. Tap the centre Ask AI action to open Aulama CHAT for study support.",
        "Step 2. Admin users can open the Admin dashboard to review student-verification cases and uploaded images, remove a verification for retesting, review reports/appeals, users, active sessions, demo robot state, and occupancy trends.",
        "## 8. Settings and Focus Tools",
        "Step 1. Use the bottom navigation for Home, Release, Focus, and Me, with the centre Ask AI action for Aulama CHAT.",
        "Step 2. Open Settings from the header gear icon to switch English / Traditional Chinese and appearance.",
        "Step 3. Open Focus to use the 25/5 Pomodoro timer.",
        "Step 4. Choose Silent, Library ambience, or Rain focus. Library ambience and Rain focus play short local loop audio in the foreground; leaving the Focus page stops playback.",
    ]
    install_lines = [
        "# EasyStudy Installation Guide",
        "This guide is for setting up the local demo environment used for Final submission evidence.",
        "## 1. Prerequisites",
        "- macOS with Git, Node.js/npm, Python 3, Android Studio, and an Android emulator.",
        "- Expo Go may be used for quick UI smoke checks; native Android build is required for formal Firebase Google proof.",
        "- Optional native path: Android SDK, Java, Firebase project, SHA-1/SHA-256 configured, and google-services.json for com.easystudy.app.",
        "## 2. Backend Setup",
        "Step 1. Open the repository root.",
        "Step 2. Create or reuse backend/.venv.",
        "Step 3. Install backend requirements from backend/requirements.txt.",
        "Step 4. Run the API with uvicorn backend.main:app --host 127.0.0.1 --port 8016.",
        "Step 5. Confirm GET /api/health returns status ok and service EasyStudy API.",
        "## 3. Backend Docker Setup",
        "Step 1. Build the backend container with docker build -t easystudy-backend ./backend.",
        "Step 2. Run it with docker run --rm -p 8016:8016 easystudy-backend.",
        "Step 3. Confirm http://127.0.0.1:8016/api/health returns status ok.",
        "Step 4. Keep backend/.env and Firebase secrets outside the image; the Dockerfile does not copy local env files.",
        "## 4. Docker Compose Full Local Stack",
        "Step 1. If Firebase, Turnstile, SMTP, or DashScope is needed, copy backend/.env.docker.example to backend/.env.docker and fill only local values.",
        "Step 2. Run docker compose up --build from the repository root.",
        "Step 3. Open http://localhost:8080 for the EasyStudy React Native Web app.",
        "Step 4. Check http://localhost:8016/api/health for the FastAPI backend.",
        "Step 5. Docker Compose starts three services: mysql for persistent storage, api for FastAPI, and web for React Native Web served by nginx.",
        "Step 6. The easystudy-mysql-data Docker volume stores MySQL data so app records survive container restarts.",
        "Step 7. To import an existing JSON state file into MySQL, run python3 scripts/migrate-json-to-mysql.py after MySQL is available.",
        "Step 8. .env.local, .env.docker, Firebase files, DashScope keys, node_modules, build folders, and deliverables are excluded from Docker build contexts.",
        "## 5. Mobile Setup",
        "Step 1. Run npm install in mobile/ if dependencies are missing.",
        "Step 2. For a quick emulator UI smoke check against the VPS API, run npm run android.",
        "Step 3. For local backend testing, run npm run android:local. The Android emulator reaches the Mac backend through http://10.0.2.2:8016/api.",
        "Step 4. For a native Android launcher icon or Firebase build check, run npm run android:native or rebuild from mobile/android after prebuild.",
        "## 6. Native Firebase Setup Boundary",
        "Step 1. Register Android package com.easystudy.app in Firebase.",
        "Step 2. Add the current debug/release SHA-1 and SHA-256 fingerprints.",
        "Step 3. Download a matching google-services.json locally.",
        "Step 4. Run npm run android:native for a development/native build.",
        "Step 5. Only mark native Google/Firebase login completed after Firebase Auth returns a token and backend POST /api/auth/aulama-token or /api/auth/firebase succeeds.",
        "## 7. DashScope / Qwen Backend AI Setup",
        "Step 1. Set DASHSCOPE_API_KEY or DASHSCOPE_API_KEY_FILE only on the backend server or local .env.",
        "Step 2. Use DASHSCOPE_VISION_MODEL=qwen3-vl-plus unless the team has tested another supported model.",
        "Step 3. Do not commit AI keys. If the key is unavailable, keep DASHSCOPE_REQUIRE_AI=0 and document the boundary.",
        "## 8. Android Local Verifier Boundary",
        "Step 1. Set EXPO_PUBLIC_LOCAL_VERIFIER=1 for the native Android build.",
        "Step 2. Test on a supported Android runtime.",
        "Step 3. If AICore is unavailable, record unsupported fallback and do not claim completed Gemma verification.",
        "## 9. Verification and Packaging",
        "Step 1. Run ./scripts/verify-demo.sh.",
        "Step 2. Run python3 scripts/capture-final-evidence.py to refresh evidence images.",
        "Step 3. Run ./scripts/package-code-only.sh only after the working tree is clean.",
    ]
    USER_GUIDE_MD.write_text("\n".join(user_lines) + "\n", encoding="utf-8")
    INSTALL_GUIDE_MD.write_text("\n".join(install_lines) + "\n", encoding="utf-8")
    guide_doc("EasyStudy User Guide", user_lines, USER_GUIDE)
    guide_doc("EasyStudy Installation Guide", install_lines, INSTALL_GUIDE)


SCRIPT_PARTS = [
    ("OU Qixi / 歐啟熙", "Slide 1-5", "大家好，我哋係第一組。今日介紹 Final 版 EasyStudy。EasyStudy 係一個俾學生搵公共圖書館自修室、登記自己而家坐緊嘅位、釋放座位、排隊同完成交接嘅 mobile prototype。因為呢個 project 同時對應 ITP4229M、ITP4231 同 ITP4213，所以今次我哋唔只講 app 功能，亦會講點樣將 UI/UX、mobile cloud/backend、同 AI project management 嘅課程內容用返喺系統入面。"),
    ("OU Qixi / 歐啟熙", "Slide 6-8", "Final 版嘅核心功能包括 Aulama ID login、study room search、favourite、最近排序、student verification、seat registration、release queue、handover record、report appeal、notifications、Ask AI、Admin dashboard、settings language switch，同新加入嘅 Focus tools。Focus tools 入面有 25/5 Pomodoro timer，同 Silent、Library ambience、Rain focus 三個 study-sound option；Library ambience 同 Rain focus 會播放本機短循環音訊。呢部分係本機狀態，唔影響 backend，所以 demo 風險低。"),
    ("LAU Wai Shing / 劉煒承", "Slide 9-10 + Demo", "而家我哋會做 live demo。正式登入入口係 Aulama ID email/password，同下面嘅 Google account option；如果現場 native Google account setup 卡住，我哋會清楚標明 Firebase native proof 未完成，而唔會當成已經登入成功。Demo 會展示 study-room search、定位排序、release queue、accept handover、profile record、Settings 語言切換、Ask AI affordance 同 Focus tools。"),
    ("CHAN Chun Hei / 陳俊熹", "Slide 11-14", "系統設計方面，mobile app 用 React Native、Expo 同 TypeScript；backend 用 FastAPI；資料庫用 MySQL 儲存 users、seat sessions、release offers、handovers、reports 同 notifications。ITP4231 嘅 FastAPI、CRUD API、JSON response、Android client 連 backend、Docker、VPS deployment 同 MySQL database 概念，對應到我哋嘅 backend API、admin/review API、health check、emulator 連 10.0.2.2、aulama.org/easystudy web deployment 同 database setup。ERD 同 DFD 就對應 ITP4229M 嘅 problem analysis 要求。"),
    ("AU Chun Ngai / 歐駿毅", "Slide 15-17", "工具同 boundary 要講清楚。ITP4213 嘅 Figma、sign-in experience、App Icon Design 同 larger-screen design，反映喺我哋嘅 Aulama ID login UI、logo/icon、bottom navigation、centre Ask AI、Settings 語言切換同英文 screenshot。Backend AI 用 DashScope/Qwen-VL 做學生證同交接證據初步判斷；Firebase Google Sign-In 目前 native Android app 可以開到 Google Play Services account setup，但未完成真 Google account token exchange，所以唔寫 completed。Android local verifier 方面，native module 係 callable，但 emulator 回傳 AICore unsupported，所以只能寫 rollback-safe fallback。"),
    ("AU Chun Ngai / 歐駿毅", "Slide 18-19", "測試方面，我哋用 verify-demo.sh 跑 backend flow tests、mobile TypeScript check、design token check；另外補咗 /api/health evidence。Critical evaluation 主要係 native dependency、official data source、physical seat enforcement、identity proof limitation，同三科要求同時整合嘅範圍控制。總結嚟講，EasyStudy Final 版已經可以展示完整 core product workflow，但 native Firebase 同 supported-device AI proof 會誠實寫成下一步。多謝大家，歡迎提問。"),
]


def build_script() -> None:
    lines = ["# EasyStudy Final Presentation Script", "", "語言：中文；每位組員都有 present 部分。", ""]
    doc = Document()
    style_document(doc, "EasyStudy Final Presentation Script")
    doc.add_heading("EasyStudy Final Presentation Script", level=1)
    p(doc, "語言：中文；每位組員都有 present 部分。Demo 預留約 5-6 分鐘，整體 presentation 目標為 20-22 分鐘，之後留 3-5 分鐘 QA。")
    for speaker, slides, text in SCRIPT_PARTS:
        lines.extend([f"## {speaker} ({slides})", text, ""])
        doc.add_heading(f"{speaker} ({slides})", level=2)
        p(doc, text)
    SCRIPT_MD.write_text("\n".join(lines), encoding="utf-8")
    doc.save(SCRIPT_DOCX)


def build_peer_reviews() -> None:
    PEER_REVIEW_DIR.mkdir(parents=True, exist_ok=True)
    scores = [
        ("Attendance and communication", "4/5", "Participated in project coordination and follow-up."),
        ("Technical / design contribution", "4/5", "Helped complete the assigned area and integrate with the project flow."),
        ("Documentation and evidence", "4/5", "Supported final report, testing, or evidence preparation."),
        ("Teamwork and reliability", "4/5", "Contributed to a shared deliverable and responded to project needs."),
    ]
    for name, zh, contribution in GROUP:
        slug = PEER_REVIEW_SLUGS[name]
        summary = (
            f"{name} contributed to {contribution}. Their work supported the current core "
            "product workflow, report evidence, and presentation package."
        )
        closing = (
            f"{name} made a meaningful contribution to the EasyStudy group project. The work helped "
            "connect the mobile app, backend workflow, UI/UX evidence, and presentation materials. "
            "The member showed teamwork by supporting the group objective and helping prepare a project "
            "that can be demonstrated and explained honestly in the final report."
        )
        md_lines = [
            f"# Peer Review Draft - {name} / {zh}",
            "",
            "This is a draft peer review for Group 1. Edit the ratings if the real classroom peer-review form uses different scales or if the group wants to adjust contribution wording.",
            "",
            "## Reviewer / Reviewee",
            "",
            f"- Reviewee: {name} / {zh}",
            "- Project: EasyStudy",
            "- Group: 1",
            "",
            "## Contribution Summary",
            "",
            summary,
            "",
            "## Suggested Scores",
            "",
            "| Criteria | Suggested score | Notes |",
            "| --- | --- | --- |",
        ]
        md_lines.extend(f"| {criterion} | {score} | {note} |" for criterion, score, note in scores)
        md_lines.extend(["", "## Closing Summary", "", closing, ""])
        (PEER_REVIEW_DIR / f"Peer_Review_{slug}.md").write_text("\n".join(md_lines), encoding="utf-8")

        doc = Document()
        style_document(doc, f"Peer Review Draft - {name}")
        doc.add_heading(f"Peer Review Draft - {name} / {zh}", level=1)
        p(doc, "This is a draft peer review for Group 1. Edit the ratings if the real classroom peer-review form uses different scales or if the group wants to adjust contribution wording.")
        doc.add_heading("Reviewer / Reviewee", level=2)
        bullets(doc, [f"Reviewee: {name} / {zh}", "Project: EasyStudy", "Group: 1"])
        doc.add_heading("Contribution Summary", level=2)
        p(doc, summary)
        doc.add_heading("Suggested Scores", level=2)
        table(doc, ["Criteria", "Suggested score", "Notes"], scores, [2.3, 1.15, 3.0])
        doc.add_heading("Closing Summary", level=2)
        p(doc, closing)
        doc.save(PEER_REVIEW_DIR / f"Peer_Review_{slug}.docx")


def build_markdown_summary() -> None:
    lines = [
        "# EasyStudy Final Report",
        "",
        "Canonical DOCX: `deliverables/EasyStudy_Final_Report.docx`",
        "",
        "Required sections included:",
        "",
        "1. Abstract",
        "2. Introduction",
        "3. Functional Requirements",
        "4. Problem Analysis",
        "5. Detailed Design",
        "6. Test Plan and Test Results",
        "7. Critical Evaluation",
        "8. Initial Project Plan vs Final Project Plan",
        "9. References",
        "10. Appendices",
        "",
        "Boundary wording: Aulama ID email/password is the current user-facing sign-in route. Google/Firebase remains a native account-flow boundary until token exchange is completed; Android local AI verifier is callable but AICore unsupported on emulator. Shared app data is handled by the FastAPI backend with MySQL persistence rather than Firebase/Firestore.",
        "",
        "Current diagrams: regenerated architecture, ERD, DFD Context, DFD Level 0, auth flow, seat handover flow, verification/admin flow, and UI journey are stored under `docs/current-diagrams/` and replace the older Visual Paradigm exports.",
        "",
        "Course integration added: ITP4213 UI/UX design content, ITP4231 mobile cloud/API worksheets, and ITP4229M project/AI/testing materials are mapped into the final report, guides, PPT, and script.",
    ]
    FINAL_REPORT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    build_final_report()
    build_markdown_summary()
    build_guides()
    build_script()
    build_peer_reviews()
    for output in [FINAL_REPORT, USER_GUIDE, INSTALL_GUIDE, SCRIPT_DOCX]:
        print(output.relative_to(ROOT))


if __name__ == "__main__":
    main()
