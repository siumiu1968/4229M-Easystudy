#!/usr/bin/env python3
from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "deliverables"
PEER_DIR = OUT / "peer-reviews"
DELIVERABLE_ASSETS = OUT / "assets"
SCHOOL_LOGO = DELIVERABLE_ASSETS / "hkiit-logo.png"
DIAGRAM_DIR = ROOT / "docs" / "diagrams"
VP_EXPORT_DIR = ROOT / "docs" / "visual-paradigm" / "exports"
VP_DFD_IMAGES = {
    "context": VP_EXPORT_DIR / "easystudy-dfd-context-vp-dataflow.png",
    "level0": VP_EXPORT_DIR / "easystudy-dfd-level0-vp-dataflow.png",
    "level1_handover": VP_EXPORT_DIR / "easystudy-dfd-level1-handover-vp-dataflow.png",
}


GROUP = [
    ("AU Chun Ngai", "歐駿毅", "Firebase/auth coordination, backend review, demo verification support"),
    ("OU Qixi", "歐啟熙", "integration lead, Expo Go workflow, UI/logo polish, documentation, GitHub packaging"),
    ("CHAN Chun Hei", "陳俊熹", "API/data-flow testing, handover workflow checks, report evidence support"),
    ("LAU Wai Shing", "劉煒承", "UI/UX review, usability evidence, presentation and peer-review preparation"),
]


GROUP_CONTACTS = [
    ("Leader", "250103331", "CHAN Chun Hei", "陳俊熹", "91096812", "250103331@stu.vtc.edu.hk"),
    ("Member", "250047027", "OU Qixi", "歐啟熙", "56423298", "250047027@stu.vtc.edu.hk"),
    ("", "250345400", "AU Chun Ngai", "歐駿毅", "51789601", "250345400@stu.vtc.edu.hk"),
    ("", "250235930", "LAU Wai Shing", "劉煒承", "55899269", "250235930@stu.vtc.edu.hk"),
]


FEATURES = [
    ("Expo Go demo path", "Verified", "npm run android launches Expo Go on Metro 8082; Android emulator uses 10.0.2.2:8016."),
    ("Firebase Auth sign-in UI", "Boundary", "The sign-in screen shows Firebase account/password fields and a Google account option; the Expo Go fallback is not shown."),
    ("Demo seed", "Verified", "One-tap endpoint creates seat owner, queue student, releasing seat, queue state, and notifications."),
    ("Study-room discovery", "Implemented", "Search, district/region filtering, sorting, favorite study rooms, and live occupancy summary."),
    ("Student identity verification", "Implemented", "Student card photo verification updates the user profile and can waive later seat-photo checks."),
    ("Seat registration", "Implemented", "Seat map, selected seat, student-verification waiver, and photo verification fallback."),
    ("Release and queue", "Implemented", "Seat owner releases a seat; queue student joins, accepts, and confirms handover."),
    ("Screenshot-ready demo helper", "Implemented", "POST /api/admin/demo-complete lets one emulator capture a completed handover profile without switching accounts."),
    ("Handover records", "Implemented", "Profiles show completed handover records, successful claims, and shared-seat counts."),
    ("Availability report", "Implemented", "Users can report low/medium/high occupancy and study-room cards reflect live report data."),
    ("Notifications", "Implemented", "Release, queue, promotion, expiry, and handover notifications are modeled in the API."),
    ("Language and settings", "Implemented", "Settings tab switches Traditional Chinese and English copy and stores the preference on the device."),
    ("Firebase Google Sign-In", "In progress", "Firebase Auth flow is implemented, but real sign-in still needs native build, OAuth client, SHA fingerprints, and a real Google account."),
    ("On-device AI verifier", "Prototype boundary", "Android AICore/Gemma-style verifier contract exists behind a feature flag; Expo Go returns unsupported and uses backend demo fallback."),
    ("Figma/UI handoff", "Fallback ready", "Figma MCP quota was blocked, so SVG import board, PNG preview, brand tokens, and design brief are provided."),
    ("Submission verification", "Checkpoint ready", "./scripts/verify-demo.sh checks 4 backend flow tests, TypeScript, design tokens, and Figma preview asset."),
]


COURSE_MAPPING = [
    ("4229M", "SDLC, DFD/system boundaries, testing, version control, AI verification boundaries", "README, manual flow, Git commits, local verifier contract, backend tests, rollback-safe feature flag."),
    ("4231", "Mobile app + cloud/backend API, Firebase Auth, CRUD/data persistence, API validation", "React Native Expo app, FastAPI endpoints, local JSON/Firebase storage boundary, Firebase Google Sign-In configuration."),
    ("4213", "UX/UI design, usability, visual design system, prototype evidence, accessibility", "Figma import board, logo/color tokens, readable states, bilingual settings, guest mode, screenshot checklist, mobile flows."),
]


REPORT_TOC = [
    ("Abstract", 3),
    ("Introduction", 4),
    ("Requirements", 5),
    ("Problem Analysis", 7),
    ("Detailed Design", 11),
    ("User Interface and Progress", 13),
    ("Testing and Evidence", 16),
    ("Critical Evaluation and Next Steps", 18),
]


SLIDE_SCRIPT = [
    ("1. 開場", "大家好，我哋係第一組。今日介紹嘅 project 叫 EasyStudy，係一個幫學生搵公共圖書館自修室座位、排隊同交接座位嘅手機 prototype。"),
    ("2. 問題背景", "我哋想解決嘅問題係：學生去自修室之前通常唔知道現場仲有冇位，可能白行一趟；而有人準備離開時，座位交接又主要靠口頭或即場碰運氣，唔夠公平亦難以驗證。"),
    ("3. 解決方案", "EasyStudy 將自修室搜尋、座位登記、釋出座位、輪候、交接確認、現場佔用率回報同通知整合成一個 mobile workflow，令學生可以更有秩序咁搵位同交接。"),
    ("4. 使用流程", "正式登入入口改返 Firebase Google Sign-In；如需課堂 workflow demo，會清楚標示 internal demo seed 只係證明 product flow，然後展示搜尋自修室、查看釋出座位、接受輪候、完成交接同 profile record。"),
    ("5. 系統架構", "系統分成 mobile app、FastAPI backend、storage 同 native integration 幾個部分。Android emulator 透過 10.0.2.2:8016 連到 Mac 上嘅 backend；課堂 demo 用 local JSON 儲存狀態，而 Firebase/Firestore 係可配置嘅部署邊界。"),
    ("6. 功能完成度", "現時 Expo Go demo 可以展示核心功能：demo seed、自修室搜尋、篩選排序、座位登記、釋出與輪候、接受座位、完成交接、profile record、通知同現場回報。為咗避免截圖停留在半成品狀態，我哋亦加入咗 Demo 截圖助手去完成一部 emulator 嘅交接證據。"),
    ("7. Firebase 登入邊界", "Google 登入係按 Firebase Auth flow 設計：mobile 取得 Google credential，再換 Firebase ID token，最後交俾 backend 驗證。Expo Go 不能載入 native Google Sign-In module，所以真正 Google 登入要用 development build 或 production build 再驗證。"),
    ("8. 本地 AI 驗證邊界", "本地 AI 驗證用 feature flag 控制。Android native build 可以接 AICore 或 Gemma-style verifier；Expo Go、iOS 或未支援嘅裝置會回傳 unsupported，然後用 backend demo verification fallback。這樣可以做到 rollback-safe，不會因為 native module 問題令主流程壞掉。"),
    ("9. UI / UX 設計", "UI 方面我哋重新設計咗 logo，同時改善 light mode 配色，用 library blue、teal accent 同清楚嘅 status colour。Figma MCP quota 有限制，所以我哋提供 SVG import board、PNG preview、brand tokens 同 design brief 作為可回檔嘅 Figma handoff。"),
    ("10. 測試與證據", "測試方面，verify-demo.sh 會跑四個 backend flow tests、mobile TypeScript check、design token JSON check 同 Figma preview asset check。Android emulator 亦已實測 release queue 同 completed profile 截圖，證明交接結果不是 pending 或半成品。"),
    ("11. 課程對應", "呢個 project 對應三科內容：4229M 主要係 SDLC、系統邊界、測試同 AI verifier limitation；4231 主要係 mobile app、backend API、Firebase Auth 同資料驗證；4213 主要係 UX/UI flow、prototype、visual system 同 usability evidence。"),
    ("12. 總結", "總括而言，EasyStudy 已經可以用 Expo Go 做中期 presentation demo，亦有 midterm report、PPT、中文講稿、peer review draft 同 evidence package。未來工作會集中在 real Firebase Google Sign-In、native Android AICore/Gemma 測試，以及 iOS verifier 方案。"),
]


def set_run(run, bold=False, size=10.5, color="17202B"):
    run.bold = bold
    run.font.name = "Arial"
    run.font.size = Pt(size)
    run.font.color.rgb = RGBColor.from_string(color)


def style_doc(doc: Document) -> None:
    section = doc.sections[0]
    section.top_margin = Inches(0.75)
    section.bottom_margin = Inches(0.75)
    section.left_margin = Inches(0.8)
    section.right_margin = Inches(0.8)
    styles = doc.styles
    styles["Normal"].font.name = "Arial"
    styles["Normal"].font.size = Pt(10.5)
    for name, size, color in [
        ("Heading 1", 17, "064E8C"),
        ("Heading 2", 13, "087A8D"),
        ("Heading 3", 11.5, "17202B"),
    ]:
        styles[name].font.name = "Arial"
        styles[name].font.size = Pt(size)
        styles[name].font.bold = True
        styles[name].font.color.rgb = RGBColor.from_string(color)


def add_title(doc: Document, title: str, subtitle: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run(title)
    set_run(run, bold=True, size=24, color="064E8C")
    p = doc.add_paragraph()
    run = p.add_run(subtitle)
    set_run(run, size=11, color="526170")


def add_page_number_field(run) -> None:
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = "PAGE"
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.extend([fld_begin, instr, fld_sep, fld_end])


def style_report_doc(doc: Document) -> None:
    section = doc.sections[0]
    section.top_margin = Inches(0.72)
    section.bottom_margin = Inches(0.72)
    section.left_margin = Inches(0.82)
    section.right_margin = Inches(0.82)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Arial"
    normal.font.size = Pt(15)
    normal.font.color.rgb = RGBColor.from_string("14233B")
    normal.paragraph_format.space_after = Pt(8)

    for name, size in [("Heading 1", 19), ("Heading 2", 16.5), ("Heading 3", 14.5)]:
        styles[name].font.name = "Arial"
        styles[name].font.size = Pt(size)
        styles[name].font.bold = True
        styles[name].font.color.rgb = RGBColor.from_string("14233B")
        styles[name].paragraph_format.space_before = Pt(18 if name == "Heading 1" else 10)
        styles[name].paragraph_format.space_after = Pt(8)

    for name in ["List Bullet", "List Number"]:
        styles[name].font.name = "Arial"
        styles[name].font.size = Pt(15)
        styles[name].font.color.rgb = RGBColor.from_string("14233B")

    footer = section.footer.paragraphs[0]
    footer.paragraph_format.tab_stops.add_tab_stop(Inches(6.85), WD_TAB_ALIGNMENT.RIGHT)
    left = footer.add_run("EasyStudy Midterm Report")
    set_run(left, size=10.5, color="5B6B82")
    set_run(footer.add_run("\tPage "), size=10.5, color="5B6B82")
    add_page_number_field(footer.add_run())


def add_center_line(doc: Document, text: str, size: float = 15, bold: bool = False, space_after: float = 8) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(space_after)
    run = p.add_run(text)
    set_run(run, bold=bold, size=size, color="14233B")


def add_report_paragraph(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(10)
    set_run(p.add_run(text), size=15, color="14233B")


def add_report_bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(4)
        set_run(p.add_run(item), size=15, color="14233B")


def add_report_picture(doc: Document, image_path: Path, caption: str, width: float = 5.8) -> None:
    if not image_path.exists():
        return
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    run.add_picture(str(image_path), width=Inches(width))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_after = Pt(14)
    set_run(cap.add_run(caption), size=10.5, color="5B6B82")


def require_vp_dfd_images() -> dict[str, Path]:
    missing = [path for path in VP_DFD_IMAGES.values() if not path.exists()]
    if missing:
        formatted = "\n".join(f"- {path.relative_to(ROOT)}" for path in missing)
        raise FileNotFoundError(
            "Midterm Report DFD figures must be exported from native Visual Paradigm "
            f"DataFlowDiagram pages before generating deliverables:\n{formatted}"
        )
    return VP_DFD_IMAGES


def _diagram_font(size: int, bold: bool = False):
    from PIL import ImageFont

    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Supplemental/Helvetica Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Helvetica.ttf",
        "/Library/Fonts/Arial Bold.ttf" if bold else "/Library/Fonts/Arial.ttf",
    ]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size=size)
    return ImageFont.load_default()


def _wrap_text(draw, text: str, font, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = word if not current else f"{current} {word}"
        if draw.textbbox((0, 0), trial, font=font)[2] <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def _center_text(draw, box: tuple[int, int, int, int], text: str, font, fill: str = "#14233B") -> None:
    x1, y1, x2, y2 = box
    lines = _wrap_text(draw, text, font, x2 - x1 - 24)
    line_h = font.size + 5
    y = y1 + ((y2 - y1) - line_h * len(lines)) / 2
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font)
        draw.text((x1 + ((x2 - x1) - (bbox[2] - bbox[0])) / 2, y), line, font=font, fill=fill)
        y += line_h


def _draw_box(draw, xy: tuple[int, int, int, int], title: str, body: list[str] | None = None, fill: str = "#FFFFFF", outline: str = "#94A3B8") -> None:
    draw.rounded_rectangle(xy, radius=18, fill=fill, outline=outline, width=3)
    x1, y1, x2, y2 = xy
    title_font = _diagram_font(28, bold=True)
    body_font = _diagram_font(20)
    if body:
        draw.text((x1 + 18, y1 + 16), title, font=title_font, fill="#064E8C")
        y = y1 + 58
        for item in body:
            for line in _wrap_text(draw, item, body_font, x2 - x1 - 36):
                draw.text((x1 + 18, y), line, font=body_font, fill="#14233B")
                y += 28
    else:
        _center_text(draw, xy, title, title_font)


def _draw_arrow(draw, start: tuple[int, int], end: tuple[int, int], label: str = "", color: str = "#0F766E") -> None:
    import math

    draw.line([start, end], fill=color, width=5)
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    size = 16
    left = (end[0] - size * math.cos(angle - math.pi / 7), end[1] - size * math.sin(angle - math.pi / 7))
    right = (end[0] - size * math.cos(angle + math.pi / 7), end[1] - size * math.sin(angle + math.pi / 7))
    draw.polygon([end, left, right], fill=color)
    if label:
        font = _diagram_font(18)
        mx = (start[0] + end[0]) / 2
        my = (start[1] + end[1]) / 2
        bbox = draw.textbbox((0, 0), label, font=font)
        pad = 5
        draw.rounded_rectangle((mx - (bbox[2] - bbox[0]) / 2 - pad, my - 18, mx + (bbox[2] - bbox[0]) / 2 + pad, my + 10), radius=8, fill="#F8FAFC")
        draw.text((mx - (bbox[2] - bbox[0]) / 2, my - 16), label, font=font, fill="#334155")


def _draw_dfd_process(draw, xy: tuple[int, int, int, int], number: str, label: str) -> None:
    x1, y1, x2, y2 = xy
    draw.rounded_rectangle(xy, radius=20, fill="#F8EFA1", outline="#111111", width=3)
    header_h = 34
    footer_h = 28
    draw.rectangle((x1 + 3, y1 + header_h, x2 - 3, y2 - footer_h), fill="#FFFFFF")
    draw.line((x1, y1 + header_h, x2, y1 + header_h), fill="#111111", width=3)
    draw.line((x1, y2 - footer_h, x2, y2 - footer_h), fill="#111111", width=3)
    draw.line((x1 + 46, y1, x1 + 46, y1 + header_h), fill="#111111", width=3)
    num_font = _diagram_font(20)
    text_font = _diagram_font(24)
    draw.text((x1 + 12, y1 + 5), number, font=num_font, fill="#111111")
    _center_text(draw, (x1 + 8, y1 + header_h, x2 - 8, y2 - footer_h), label, text_font, fill="#111111")


def _draw_dfd_entity(draw, xy: tuple[int, int, int, int], label: str) -> None:
    draw.rectangle(xy, fill="#F8EFA1", outline="#111111", width=3)
    _center_text(draw, xy, label, _diagram_font(23), fill="#111111")


def _draw_dfd_store(draw, xy: tuple[int, int, int, int], store_id: str, label: str) -> None:
    x1, y1, x2, y2 = xy
    id_w = 70
    draw.rectangle((x1, y1, x1 + id_w, y2), fill="#D3D3D3", outline="#111111", width=3)
    draw.rectangle((x1 + id_w, y1, x2, y2), fill="#F8EFA1", outline="#111111", width=3)
    _center_text(draw, (x1, y1, x1 + id_w, y2), store_id, _diagram_font(23), fill="#111111")
    _center_text(draw, (x1 + id_w, y1, x2, y2), label, _diagram_font(23), fill="#111111")


def _draw_dfd_flow(draw, points: list[tuple[int, int]], label: str = "", label_at: float = 0.5) -> None:
    import math

    if len(points) < 2:
        return
    draw.line(points, fill="#111111", width=3, joint="curve")
    start, end = points[-2], points[-1]
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    size = 18
    left = (end[0] - size * math.cos(angle - math.pi / 7), end[1] - size * math.sin(angle - math.pi / 7))
    right = (end[0] - size * math.cos(angle + math.pi / 7), end[1] - size * math.sin(angle + math.pi / 7))
    draw.polygon([end, left, right], fill="#111111")
    if not label:
        return

    lengths = []
    total = 0.0
    for a, b in zip(points, points[1:]):
        seg = math.dist(a, b)
        lengths.append(seg)
        total += seg
    target = max(0.0, min(1.0, label_at)) * total
    walked = 0.0
    lx, ly = points[0]
    for (a, b), seg in zip(zip(points, points[1:]), lengths):
        if walked + seg >= target:
            ratio = 0 if seg == 0 else (target - walked) / seg
            lx = a[0] + (b[0] - a[0]) * ratio
            ly = a[1] + (b[1] - a[1]) * ratio
            break
        walked += seg
    font = _diagram_font(18)
    bbox = draw.textbbox((0, 0), label, font=font)
    pad_x = 8
    pad_y = 4
    w = bbox[2] - bbox[0]
    h = bbox[3] - bbox[1]
    draw.rectangle((lx - w / 2 - pad_x, ly - h / 2 - pad_y, lx + w / 2 + pad_x, ly + h / 2 + pad_y), fill="#FFFFFF")
    draw.text((lx - w / 2, ly - h / 2 - 1), label, font=font, fill="#111111")


def ensure_report_diagrams() -> None:
    from textwrap import dedent

    from PIL import Image, ImageDraw

    DIAGRAM_DIR.mkdir(parents=True, exist_ok=True)
    sources = {
        "erd.mmd": """
            erDiagram
              USER ||--o{ SEAT_SESSION : creates
              USER ||--o{ QUEUE_ENTRY : joins
              USER ||--o{ NOTIFICATION : receives
              USER ||--o{ AVAILABILITY_REPORT : submits
              ROOM ||--o{ SEAT : contains
              SEAT ||--o{ SEAT_SESSION : has
              SEAT_SESSION ||--|| RELEASE : opens
              RELEASE ||--o{ QUEUE_ENTRY : manages
              QUEUE_ENTRY ||--o| HANDOVER : confirms
        """,
        "dfd-context.mmd": """
            flowchart LR
              Student[Student User] --> System[EasyStudy System]
              System --> Student
              System <--> Auth[Firebase Auth]
              System <--> Store[(Local JSON / Firestore)]
              System <--> Library[Public Library Study-Room Data]
        """,
        "dfd-level0.mmd": """
            flowchart LR
              Student[Student] --> P1[P1 Authentication]
              Student --> P2[P2 Study-Room Discovery]
              Student --> P3[P3 Seat Registration and Report]
              Student --> P4[P4 Release and Queue]
              P4 --> P5[P5 Handover, Profile, Notification]
              P1 <--> D1[(Users)]
              P2 <--> D2[(Study Rooms and Seats)]
              P3 <--> D3[(Seat Sessions and Reports)]
              P4 <--> D4[(Releases and Queues)]
              P5 <--> D5[(Handovers and Notifications)]
        """,
        "dfd-level1-handover.mmd": """
            flowchart LR
              Owner[Seat Owner] --> A[Register Current Seat]
              A --> B[Release Seat]
              Queue[Queue Student] --> C[Join / Accept Queue]
              B --> D[Create Release Offer]
              C --> E[Confirm Handover]
              D --> E
              E --> F[Update Profile Records]
              E --> G[Send Notifications]
        """,
    }
    for filename, source in sources.items():
        (DIAGRAM_DIR / filename).write_text(dedent(source).strip() + "\n", encoding="utf-8")

    w, h = 1600, 950
    title_font = _diagram_font(34, bold=True)

    img = Image.new("RGB", (w, h), "#F8FAFC")
    draw = ImageDraw.Draw(img)
    draw.text((60, 40), "EasyStudy Entity Relationship Diagram", font=title_font, fill="#064E8C")
    boxes = {
        "USER": (70, 135, 380, 285),
        "ROOM": (640, 135, 950, 285),
        "SEAT": (1210, 135, 1520, 285),
        "SEAT_SESSION": (70, 410, 380, 590),
        "RELEASE": (450, 410, 760, 590),
        "QUEUE_ENTRY": (830, 410, 1140, 590),
        "HANDOVER": (1210, 410, 1520, 590),
        "NOTIFICATION": (260, 705, 570, 860),
        "AVAILABILITY_REPORT": (930, 705, 1240, 860),
    }
    bodies = {
        "USER": ["user_id, name, email", "trust_score, role"],
        "ROOM": ["room_id, name, district", "occupancy, address"],
        "SEAT": ["seat_id, room_id", "zone, label, status"],
        "SEAT_SESSION": ["session_id, user_id", "seat_id, verification"],
        "RELEASE": ["release_id, session_id", "status, expires_at"],
        "QUEUE_ENTRY": ["queue_id, release_id", "user_id, position"],
        "HANDOVER": ["handover_id, queue_id", "confirmed_at, result"],
        "NOTIFICATION": ["notification_id, user_id", "type, read_state"],
        "AVAILABILITY_REPORT": ["report_id, user_id", "room_id, level"],
    }
    for key, xy in boxes.items():
        _draw_box(draw, xy, key, bodies[key], fill="#FFFFFF")
    _draw_arrow(draw, (380, 210), (640, 210), "searches")
    _draw_arrow(draw, (950, 210), (1210, 210), "contains")
    _draw_arrow(draw, (225, 285), (225, 410), "creates")
    _draw_arrow(draw, (380, 500), (450, 500), "opens")
    _draw_arrow(draw, (760, 500), (830, 500), "queues")
    _draw_arrow(draw, (1140, 500), (1210, 500), "confirms")
    _draw_arrow(draw, (300, 590), (415, 705), "receives")
    _draw_arrow(draw, (1100, 590), (1085, 705), "reports")
    img.save(DIAGRAM_DIR / "erd.png")

    img = Image.new("RGB", (w, h), "#F8FAFC")
    draw = ImageDraw.Draw(img)
    draw.text((60, 40), "DFD Context Diagram", font=title_font, fill="#064E8C")
    _draw_box(draw, (625, 330, 975, 590), "EasyStudy System", fill="#E0F2FE", outline="#0EA5E9")
    _draw_box(draw, (70, 350, 390, 560), "Student User")
    _draw_box(draw, (1210, 145, 1530, 335), "Firebase Auth")
    _draw_box(draw, (1210, 405, 1530, 595), "Local JSON / Firestore")
    _draw_box(draw, (1210, 665, 1530, 855), "Public Library Study-Room Data")
    _draw_arrow(draw, (390, 420), (625, 420), "search, queue, report")
    _draw_arrow(draw, (625, 500), (390, 500), "study-room status, alerts")
    _draw_arrow(draw, (975, 370), (1210, 245), "sign-in token")
    _draw_arrow(draw, (975, 500), (1210, 500), "read/write state")
    _draw_arrow(draw, (975, 565), (1210, 750), "study-room metadata")
    img.save(DIAGRAM_DIR / "dfd-context.png")

    img = Image.new("RGB", (w, h), "#FFFFFF")
    draw = ImageDraw.Draw(img)
    _draw_dfd_entity(draw, (55, 395, 245, 500), "Student User")
    _draw_dfd_entity(draw, (55, 90, 245, 195), "Firebase Auth")
    _draw_dfd_process(draw, (470, 80, 720, 210), "1", "Authenticate User")
    _draw_dfd_process(draw, (470, 275, 720, 420), "2", "Search / Register Seat")
    _draw_dfd_process(draw, (470, 520, 720, 665), "3", "Release / Queue Seat")
    _draw_dfd_process(draw, (470, 750, 720, 895), "4", "Confirm Handover / Update Profile")
    _draw_dfd_store(draw, (1120, 280, 1510, 370), "D1", "Study-Room Catalog")
    _draw_dfd_store(draw, (1120, 420, 1510, 510), "D2", "Seat Sessions")
    _draw_dfd_store(draw, (1120, 565, 1510, 655), "D3", "Queue Records")
    _draw_dfd_store(draw, (1120, 760, 1510, 850), "D4", "User Profile")

    _draw_dfd_flow(draw, [(245, 142), (470, 142)], "Google sign-in request", 0.48)
    _draw_dfd_flow(draw, [(470, 178), (245, 178)], "ID token", 0.52)
    _draw_dfd_flow(draw, [(595, 210), (595, 275)], "authenticated user", 0.48)

    _draw_dfd_flow(draw, [(245, 415), (470, 350)], "search / seat details", 0.42)
    _draw_dfd_flow(draw, [(720, 325), (1120, 325)], "study-room availability", 0.55)
    _draw_dfd_flow(draw, [(720, 390), (1120, 465)], "seat session", 0.55)
    _draw_dfd_flow(draw, [(470, 385), (245, 475)], "study-room status", 0.5)

    _draw_dfd_flow(draw, [(245, 470), (345, 470), (345, 595), (470, 595)], "release / queue request", 0.52)
    _draw_dfd_flow(draw, [(720, 595), (1120, 610)], "queue record", 0.55)
    _draw_dfd_flow(draw, [(595, 665), (595, 750)], "accepted offer", 0.48)
    _draw_dfd_flow(draw, [(245, 500), (315, 500), (315, 825), (470, 825)], "handover confirmation", 0.62)
    _draw_dfd_flow(draw, [(720, 820), (1120, 805)], "profile / progress data", 0.52)
    _draw_dfd_flow(draw, [(470, 875), (245, 875), (245, 500)], "notification", 0.22)
    img.save(DIAGRAM_DIR / "dfd-level0.png")

    img = Image.new("RGB", (w, h), "#F8FAFC")
    draw = ImageDraw.Draw(img)
    draw.text((60, 40), "DFD Level 1 Diagram: Seat Handover", font=title_font, fill="#064E8C")
    nodes = [
        ((70, 175, 360, 345), "Seat Owner"),
        ((70, 595, 360, 765), "Queue Student"),
        ((485, 145, 805, 315), "1. Register Current Seat"),
        ((485, 375, 805, 545), "2. Release Seat"),
        ((485, 615, 805, 785), "3. Join / Accept Queue"),
        ((930, 315, 1250, 505), "4. Confirm Handover"),
        ((930, 615, 1250, 785), "5. Update Profile"),
        ((1325, 315, 1540, 505), "Notifications"),
        ((1325, 615, 1540, 785), "Handovers Store"),
    ]
    for xy, title in nodes:
        _draw_box(draw, xy, title, fill="#FFFFFF")
    _draw_arrow(draw, (360, 260), (485, 230), "seat details")
    _draw_arrow(draw, (645, 315), (645, 375), "active session")
    _draw_arrow(draw, (360, 680), (485, 700), "accept offer")
    _draw_arrow(draw, (805, 460), (930, 405), "release offer")
    _draw_arrow(draw, (805, 700), (930, 430), "queue acceptance")
    _draw_arrow(draw, (1090, 505), (1090, 615), "completed")
    _draw_arrow(draw, (1250, 410), (1325, 410), "alert")
    _draw_arrow(draw, (1250, 700), (1325, 700), "record")
    img.save(DIAGRAM_DIR / "dfd-level1-handover.png")


def build_report_cover(doc: Document) -> None:
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(72)
    if SCHOOL_LOGO.exists():
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run().add_picture(str(SCHOOL_LOGO), width=Inches(2.25))
        p.paragraph_format.space_after = Pt(20)

    add_center_line(doc, "Hong Kong Institute of Information Technology", 19, True, 3)
    add_center_line(doc, "at Hong Kong Institute of Vocational Education (Sha Tin)", 15, False, 18)
    add_center_line(doc, "4229M + 4231 + 4213", 15, False, 4)
    add_center_line(doc, "Integrated Group Project", 15, False, 16)
    add_center_line(doc, "Academic Year: 2026", 14, False, 14)
    add_center_line(doc, "Project Title: EasyStudy", 14, False, 14)
    add_center_line(doc, "Midterm Report", 26, True, 22)
    add_center_line(doc, "Class / Group: Group 1", 12.5, True, 12)

    for role, sid, name, zh, phone, email in GROUP_CONTACTS:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.25)
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.tab_stops.add_tab_stop(Inches(1.05))
        set_run(p.add_run(role + ":" if role else ""), bold=bool(role), size=11.2, color="14233B")
        set_run(p.add_run(f"\t{sid}  {name} / {zh}  | {phone} | {email}"), size=11.2, color="14233B")

    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.25)
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.tab_stops.add_tab_stop(Inches(1.05))
    set_run(p.add_run("Date:"), bold=True, size=11.2, color="14233B")
    set_run(p.add_run("\t5 June 2026"), size=11.2, color="14233B")


def build_report_toc_docx(doc: Document) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(170)
    p.paragraph_format.space_after = Pt(34)
    run = p.add_run("Table of Contents")
    set_run(run, bold=True, size=24, color="14233B")
    run.underline = True

    for i, (title, page) in enumerate(REPORT_TOC, start=1):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.35)
        p.paragraph_format.right_indent = Inches(0.15)
        p.paragraph_format.space_after = Pt(14)
        p.paragraph_format.tab_stops.add_tab_stop(Inches(6.35), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
        set_run(p.add_run(f"{i}. {title}"), size=18, color="14233B")
        set_run(p.add_run(f"\t{page}"), size=18, color="14233B")


def add_table(doc: Document, headers: list[str], rows: list[tuple[str, ...]], widths: list[float] | None = None) -> None:
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        if widths:
            cell.width = Inches(widths[i])
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_run(p.add_run(h), bold=True, size=9.5, color="FFFFFF")
        cell._tc.get_or_add_tcPr().append(parse_shading("064E8C"))
    for row in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row):
            cells[i].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            if widths:
                cells[i].width = Inches(widths[i])
            p = cells[i].paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT if i != 1 else WD_ALIGN_PARAGRAPH.CENTER
            set_run(p.add_run(value), size=8.8 if len(value) > 90 else 9.2)


def parse_shading(hex_color: str):
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn

    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), hex_color)
    return shading


def add_bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        set_run(p.add_run(item), size=10.2)


def add_numbered(doc: Document, items: list[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Number")
        set_run(p.add_run(item), size=10.2)


def save_markdown(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.strip() + "\n", encoding="utf-8")


def build_report_md() -> str:
    vp_dfd_images = require_vp_dfd_images()
    context_dfd = vp_dfd_images["context"].relative_to(ROOT).as_posix()
    level0_dfd = vp_dfd_images["level0"].relative_to(ROOT).as_posix()
    level1_dfd = vp_dfd_images["level1_handover"].relative_to(ROOT).as_posix()
    contacts = "\n".join(
        f"- {role or 'Member'}: {sid} {name} / {zh} | {phone} | {email}"
        for role, sid, name, zh, phone, email in GROUP_CONTACTS
    )
    toc = "\n".join(f"{i}. {title} ...... {page}" for i, (title, page) in enumerate(REPORT_TOC, start=1))
    return f"""
# EasyStudy Midterm Report

Hong Kong Institute of Information Technology at Hong Kong Institute of Vocational Education (Sha Tin)

4229M + 4231 + 4213 Integrated Group Project

Project Title: EasyStudy

Class / Group: Group 1

{contacts}

Date: 5 June 2026

## Table of Contents

{toc}

## 1. Abstract

EasyStudy is a mobile application prototype for students who need to find public library study-room seats and complete seat handover in a fairer way. The system combines study-room discovery, private seat registration, student identity verification, release queues, handover confirmation, notifications, profile records, settings, and availability reports.

The midterm version focuses on a repeatable Expo Go demonstration. It runs on the Android Studio emulator through Metro and connects to the local FastAPI backend through `10.0.2.2:8016`. The latest report screenshots were captured from that emulator run on 5 June 2026, not from the older concept mockup.

## 2. Introduction

Students often need quiet study spaces during peak periods, but public study-room availability is uncertain before they arrive. A student may spend time travelling to a study room and only discover that seats are full after reaching the location. Seat handover is also informal: when one student leaves, another student may not know which seat is becoming available.

EasyStudy responds by turning seat availability and handover into a structured mobile workflow. The app focuses on study-room-level discovery, private seat registration, student verification, release queues, queue acceptance, completed handover evidence, and profile history. The project combines content from 4229M, 4231, and 4213: system analysis and testing, mobile/backend implementation, Firebase boundary planning, and UI/UX design.

## 3. Requirements

### Functional Requirements

- Users can sign in through a local demo path in Expo Go and through Firebase Google Sign-In in the native-build boundary.
- Users can search and filter public library study rooms by area, name, address, and occupancy signal.
- Users can verify their student identity by uploading a student-card photo; verified users can register seats with seat-photo verification waived.
- Users can register their current seat privately and release it to a queue when they are leaving.
- Queue students can view released seats, accept a queue offer, and complete handover confirmation.
- The system records notifications, profile evidence, successful claims, shared seats, and availability reports.
- Admin/demo endpoints can reset and seed a stable demonstration state for midterm screenshots.
- Users can open Settings to switch between Traditional Chinese and English interface copy.

### Non-Functional Requirements

- The Expo Go demo must be repeatable on the Android emulator without a real Google account.
- The backend API must validate state transitions and keep demo data consistent.
- The UI must be readable in light mode, modern enough for 4213 UI/UX evidence, and safe for screenshot submission.
- Native-only features, including Firebase Google Sign-In and Android local AI verification, must be isolated behind rollback-safe boundaries.

### Changes Since Initial Report

- The initial report proposed AI image verification for seat or availability reports; the midterm prototype splits this into seat-photo verification and student-card identity verification.
- The initial report described Firebase and Android as the intended implementation environment; the current report separates the Expo Go classroom demo, local JSON backend state, Firebase Google Sign-In boundary, and Android native verifier boundary.
- The app now includes practical demo support that was not in the initial report: demo seed, one-emulator completed-handover helper, study-room search/filter/sort/favourites, and bilingual settings.

## 4. Problem Analysis

### Entity Relationship Diagram

The ERD models users, study rooms, seats, seat sessions, releases, queue entries, handovers, notifications, and availability reports. The current implementation also extends the user profile with student-verification status, trusted student flags, favourite study rooms, and recent verification evidence. The diagram source is stored in `docs/diagrams/erd.mmd`; the rendered image is `docs/diagrams/erd.png`.

### Data Flow Diagram

The context diagram shows EasyStudy between the student, Firebase Auth, storage, and public library study-room data. The Level 0 DFD follows the classroom Visual Paradigm examples with numbered processes, D1-D4 data stores, external entities, and labelled one-way data flows. The Level 1 DFD focuses on the seat handover workflow from seat owner release to queue student confirmation.

Diagram files:

- `{context_dfd}`
- `{level0_dfd}`
- `{level1_dfd}`

## 5. Detailed Design

### Data Design

The data model is centred on users, study rooms, seats, sessions, releases, queue entries, handovers, reports, notifications, and verification results. The user record now stores student ID, student-verification status, trusted-student state, favourite study rooms, shared-seat counts, claim counts, and profile evidence. The classroom demo uses local JSON storage for repeatable testing, while Firebase/Firestore remains a deployment boundary for the next native-build phase.

### Software and Hardware Architecture

The mobile app is built with React Native, Expo, and TypeScript. The backend is built with FastAPI and tested with pytest. During emulator testing, Expo Go loads the bundle from Metro on port `8082`, and the Android emulator reaches the Mac backend through `10.0.2.2:8016`.

### System Design

The main flow is login, study-room discovery, optional student-card verification, seat registration, release queue, queue acceptance, handover confirmation, notification update, and profile evidence. If a user has passed student verification, the backend can waive seat-photo verification during seat registration; otherwise the app sends a seat-photo verifier result or demo fallback. The demo seed endpoint creates a known state so the presentation can start from a stable queue scenario.

### Local AI and Firebase Boundary

Firebase Google Sign-In is implemented as a native-build path, but Expo Go cannot load the native Google Sign-In module. Android local AI verification is behind a feature flag and remains Android-only for the current prototype. The verifier contract supports both `seat` and `student_card` checks. Unsupported runtimes return a controlled fallback instead of breaking the main workflow.

## 6. User Interface and Progress

### UI Design

The current UI uses a library-blue and teal identity, a simplified modern logo, readable cards, clear status labels, and a bottom-tab structure. The bottom navigation now includes a Settings entry, where users can switch between Traditional Chinese and English and choose the appearance mode. The screenshot set now comes from the latest Android emulator run rather than the previous concept image.

### Implementation Progress

- Verified: Expo Go demo path, local/demo login, backend demo seed, Android emulator route, and completed handover helper.
- Implemented: study-room discovery, student identity verification, seat registration, release and queue, handover records, availability reports, notifications, and bilingual settings.
- In progress: real Firebase Google Sign-In and native Android local AI verification on supported devices.
- Fallback ready: Figma handoff package, design tokens, manual test flow, and screenshot checklist.

Runtime screenshot files:

- `docs/screenshots/01-home-current.png`
- `docs/screenshots/05-release-queue.png`
- `docs/screenshots/07-profile-result.png`

## 7. Testing and Evidence

### Testing Method

The project includes `./scripts/verify-demo.sh`. This script runs backend demo-flow tests, mobile TypeScript checking, design-token validation, and Figma preview asset checking. Manual evidence also checks the student-card and seat-photo verification paths, Expo Go fallback behaviour, language settings, and emulator screenshots captured from the current app screens.

### Evidence Package

The deliverables folder includes the midterm report, presentation deck, Chinese speaking script, and peer-review drafts. The docs folder includes manual test flow, screenshot checklist, local verification notes, diagrams, and emulator evidence screenshots.

### Course Content Mapping

- 4229M: SDLC, system boundaries, DFD, testing, version control, rollback-safe feature flags, and AI verification limits.
- 4231: mobile app workflow, backend API, Firebase Auth boundary, CRUD-style state changes, and API validation.
- 4213: UI/UX flow, visual system, bilingual interface settings, prototype evidence, accessibility, and design handoff.

## 8. Critical Evaluation and Next Steps

### Problems and Difficulties

The main difficulty is separating demo-proven features from native-only features. Expo Go proves the product workflow, but it does not prove native Firebase Google Sign-In. Real Google Sign-In still needs a native build, OAuth client configuration, SHA fingerprints, and a real Google account.

Another difficulty is local AI verification. Android can be tested through an AICore or Gemma-style verifier path, but iOS requires a separate future design. The midterm version therefore keeps Android local verification as a prototype boundary and does not claim iOS parity. The student-card verification also remains a prototype trust feature; it checks a submitted card image in the app flow, but it is not yet connected to an official school identity database.

### Suggested Progression Route

- Build an Android development or production build for Firebase Google Sign-In testing.
- Confirm Firebase project settings, OAuth client IDs, package name, and SHA fingerprints.
- Continue Android local AI verification behind the current feature flag.
- Decide whether student-card verification should stay as AI-assisted photo checking or later connect to a stricter school-account/Firebase rule.
- Add the latest student verification and bilingual settings screenshots before freezing the final report.
- Expand the Figma handoff into a real editable Figma file if tooling access becomes available.
- Freeze final demo screenshots only after the software demo is stable.
"""


def build_script_md() -> str:
    current_script = OUT / "EasyStudy_Presentation_Script.md"
    if current_script.exists():
        return current_script.read_text(encoding="utf-8")
    rows = "\n".join(f"## {title}\n\n{script}" for title, script in SLIDE_SCRIPT)
    return f"""
# EasyStudy 中文 Present 講稿

以下講稿配合 `deliverables/EasyStudy_Group1_Presentation.pptx` 使用，可按每張 slide 30 至 40 秒左右分配。

{rows}

## 時間分配建議

- 目標長度：6 至 8 分鐘。
- 建議每張 slide 約 30 至 40 秒。
- 如果時間不足，可以縮短第 7、8 張關於 Firebase / AI 邊界的技術細節。
"""


def build_peer_md(name: str, zh: str, role: str) -> str:
    return f"""
# Peer Review Draft - {name} / {zh}

This is a draft peer review for Group 1. Edit the ratings if the real classroom peer-review form uses different scales or if the group wants to adjust contribution wording.

## Reviewer / Reviewee

- Reviewee: {name} / {zh}
- Project: EasyStudy
- Group: 1

## Contribution Summary

{name} contributed to {role}. Their work supported the current Expo Go demo, report evidence, and presentation package.

## Suggested Scores

| Criteria | Suggested score | Notes |
| --- | --- | --- |
| Attendance and communication | 4/5 | Participated in project coordination and follow-up. |
| Technical / design contribution | 4/5 | Helped complete the assigned area and integrate with the project flow. |
| Documentation and evidence | 4/5 | Supported midterm report, testing, or demo evidence preparation. |
| Teamwork and reliability | 4/5 | Contributed to a shared deliverable and responded to project needs. |
| Overall contribution | 4/5 | Solid contribution; actual wording should be adjusted by the team if needed. |

## Written Comment

{name} made a meaningful contribution to the EasyStudy group project. The work helped connect the mobile app, backend workflow, UI/UX evidence, and presentation materials. The member showed teamwork by supporting the group objective and helping prepare a project that can be demonstrated through Expo Go and explained honestly in the midterm report.
"""


def build_report_docx(path: Path) -> None:
    vp_dfd_images = require_vp_dfd_images()
    doc = Document()
    style_report_doc(doc)
    build_report_cover(doc)
    doc.add_page_break()
    build_report_toc_docx(doc)
    doc.add_page_break()

    doc.add_heading("1. Abstract", level=1)
    add_report_paragraph(doc, "EasyStudy is a mobile application prototype for students who need to find public library study-room seats and complete seat handover in a fairer way. The system combines study-room discovery, private seat registration, student identity verification, release queues, handover confirmation, notifications, profile records, settings, and availability reports.")
    add_report_paragraph(doc, "The midterm version focuses on a repeatable Expo Go demonstration. It runs on the Android Studio emulator through Metro and connects to the local FastAPI backend through 10.0.2.2:8016. The latest report screenshots were captured from that emulator run on 5 June 2026, not from the older concept mockup.")
    add_report_picture(doc, ROOT / "docs/screenshots/01-home-current.png", "Figure 1. Current Android emulator home screen from the latest EasyStudy Expo Go run.", width=2.25)

    doc.add_heading("2. Introduction", level=1)
    add_report_paragraph(doc, "Students often need a quiet study space during peak periods, but public study-room availability is uncertain before they arrive. A student may spend time travelling to a study room and only discover that seats are full after reaching the location.")
    add_report_paragraph(doc, "Seat handover is also informal. When one student leaves, another student may not know which seat is becoming available. Without a queue or confirmation process, the result depends on luck, informal messages, or standing near the correct place at the correct time.")
    add_report_paragraph(doc, "EasyStudy responds by turning seat availability and handover into a structured mobile workflow. The app focuses on study-room-level discovery, private seat registration, student verification, release queues, queue acceptance, completed handover evidence, and profile history. The project combines content from 4229M, 4231, and 4213: system analysis and testing, mobile/backend implementation, Firebase boundary planning, and UI/UX design.")
    doc.add_page_break()

    doc.add_heading("3. Requirements", level=1)
    doc.add_heading("Functional Requirements", level=2)
    add_report_bullets(doc, [
        "Users can sign in through a local demo path in Expo Go and through Firebase Google Sign-In in the native-build boundary.",
        "Users can search and filter public library study rooms by area, name, address, and occupancy signal.",
        "Users can verify their student identity by uploading a student-card photo; verified users can register seats with seat-photo verification waived.",
        "Users can register their current seat privately and release it to a queue when they are leaving.",
        "Queue students can view released seats, accept a queue offer, and complete handover confirmation.",
        "The system records notifications, profile evidence, successful claims, shared seats, and availability reports.",
        "Admin/demo endpoints can reset and seed a stable demonstration state for midterm screenshots.",
        "Users can open Settings to switch between Traditional Chinese and English interface copy.",
    ])
    doc.add_heading("Non-Functional Requirements", level=2)
    add_report_bullets(doc, [
        "The Expo Go demo must be repeatable on the Android emulator without a real Google account.",
        "The backend API must validate state transitions and keep demo data consistent.",
        "The UI must be readable in light mode, modern enough for 4213 UI/UX evidence, and safe for screenshot submission.",
        "Native-only features, including Firebase Google Sign-In and Android local AI verification, must be isolated behind rollback-safe boundaries.",
    ])
    doc.add_heading("Changes Since Initial Report", level=2)
    add_report_bullets(doc, [
        "The initial report proposed AI image verification for seat or availability reports; the midterm prototype splits this into seat-photo verification and student-card identity verification.",
        "The initial report described Firebase and Android as the intended implementation environment; the current report separates the Expo Go classroom demo, local JSON backend state, Firebase Google Sign-In boundary, and Android native verifier boundary.",
        "The app now includes practical demo support that was not in the initial report: demo seed, one-emulator completed-handover helper, study-room search/filter/sort/favourites, and bilingual settings.",
    ])
    doc.add_page_break()

    doc.add_heading("4. Problem Analysis", level=1)
    doc.add_heading("Entity Relationship Diagram", level=2)
    add_report_paragraph(doc, "The ERD models users, study rooms, seats, seat sessions, releases, queue entries, handovers, notifications, and availability reports. These entities support both the classroom demo and the future Firebase/Firestore deployment boundary. The current implementation also extends the user profile with student-verification status, trusted student flags, favourite study rooms, and recent verification evidence.")
    add_report_picture(doc, DIAGRAM_DIR / "erd.png", "Figure 2. Entity Relationship Diagram for the EasyStudy data model.", width=6.45)
    doc.add_heading("Data Flow Diagram: Context", level=2)
    add_report_paragraph(doc, "The context diagram shows EasyStudy as the central system between students, Firebase Auth, local or cloud storage, and public library study-room data.")
    add_report_picture(doc, vp_dfd_images["context"], "Figure 3. Context diagram showing EasyStudy's external data flows.", width=6.45)
    doc.add_page_break()
    doc.add_heading("Data Flow Diagram: Level 0", level=2)
    add_report_paragraph(doc, "The Level 0 DFD follows the classroom Visual Paradigm examples with numbered processes, D1-D4 data stores, external entities, and labelled one-way data flows.")
    add_report_picture(doc, vp_dfd_images["level0"], "Figure 4. Level 0 DFD for the main EasyStudy processes.", width=6.75)
    doc.add_heading("Data Flow Diagram: Level 1 Handover", level=2)
    add_report_paragraph(doc, "The Level 1 DFD focuses on the release and handover workflow, from the seat owner registering and releasing a seat to the queue student accepting and confirming the handover.")
    add_report_picture(doc, vp_dfd_images["level1_handover"], "Figure 5. Level 1 DFD for the seat handover workflow.", width=6.45)
    doc.add_page_break()

    doc.add_heading("5. Detailed Design", level=1)
    doc.add_heading("Data Design", level=2)
    add_report_paragraph(doc, "The data model is centred on users, study rooms, seats, sessions, releases, queue entries, handovers, reports, notifications, and verification results. The user record now stores student ID, student-verification status, trusted-student state, favourite study rooms, shared-seat counts, claim counts, and profile evidence. The classroom demo uses local JSON storage for repeatable testing, while Firebase/Firestore remains a deployment boundary for the next native-build phase.")
    doc.add_heading("Software and Hardware Architecture", level=2)
    add_report_paragraph(doc, "The mobile app is built with React Native, Expo, and TypeScript. The backend is built with FastAPI and tested with pytest. During emulator testing, Expo Go loads the bundle from Metro on port 8082, and the Android emulator reaches the Mac backend through 10.0.2.2:8016.")
    doc.add_heading("System Design", level=2)
    add_report_paragraph(doc, "The main flow is login, study-room discovery, optional student-card verification, seat registration, release queue, queue acceptance, handover confirmation, notification update, and profile evidence. If a user has passed student verification, the backend can waive seat-photo verification during seat registration; otherwise the app sends a seat-photo verifier result or demo fallback. The demo seed endpoint creates a known state so the presentation can start from a stable queue scenario.")
    doc.add_heading("Local AI and Firebase Boundary", level=2)
    add_report_paragraph(doc, "Firebase Google Sign-In is implemented as a native-build path, but Expo Go cannot load the native Google Sign-In module. Android local AI verification is behind a feature flag and remains Android-only for the current prototype. The verifier contract supports both seat and student-card checks. Unsupported runtimes return a controlled fallback instead of breaking the main workflow.")
    doc.add_page_break()

    doc.add_heading("6. User Interface and Progress", level=1)
    doc.add_heading("UI Design", level=2)
    add_report_paragraph(doc, "The current UI uses a library-blue and teal identity, a simplified modern logo, readable cards, clear status labels, and a bottom-tab structure. The bottom navigation now includes a Settings entry, where users can switch between Traditional Chinese and English and choose the appearance mode. The screenshot set now comes from the latest Android emulator run rather than the previous concept image.")
    doc.add_heading("Implementation Progress", level=2)
    add_report_bullets(doc, [
        "Verified: Expo Go demo path, local/demo login, backend demo seed, Android emulator route, and completed handover helper.",
        "Implemented: study-room discovery, student identity verification, seat registration, release and queue, handover records, availability reports, notifications, and bilingual settings.",
        "In progress: real Firebase Google Sign-In and native Android local AI verification on supported devices.",
        "Fallback ready: Figma handoff package, design tokens, manual test flow, and screenshot checklist.",
    ])
    add_report_picture(doc, ROOT / "docs/screenshots/05-release-queue.png", "Figure 6. Latest Android emulator evidence showing the release queue workflow.", width=2.45)
    add_report_picture(doc, ROOT / "docs/screenshots/07-profile-result.png", "Figure 7. Latest Android emulator evidence showing completed handover in the profile page.", width=2.45)
    doc.add_page_break()

    doc.add_heading("7. Testing and Evidence", level=1)
    doc.add_heading("Testing Method", level=2)
    add_report_paragraph(doc, "The project includes ./scripts/verify-demo.sh. This script runs backend demo-flow tests, mobile TypeScript checking, design-token validation, and Figma preview asset checking.")
    add_report_paragraph(doc, "The backend tests cover the important demo flow rather than only checking that the server starts. Manual evidence also checks the student-card and seat-photo verification paths, Expo Go fallback behaviour, language settings, and emulator screenshots captured from the current app screens.")
    doc.add_heading("Evidence Package", level=2)
    add_report_paragraph(doc, "The deliverables folder includes the midterm report, presentation deck, Chinese speaking script, and peer-review drafts. The docs folder includes manual test flow, screenshot checklist, local verification notes, diagrams, and emulator evidence screenshots.")
    add_report_picture(doc, ROOT / "design/easystudy-figma-import-preview.png", "Figure 8. Figma handoff preview used when direct Figma MCP editing was unavailable.", width=5.8)
    doc.add_heading("Course Content Mapping", level=2)
    add_report_bullets(doc, [
        "4229M: SDLC, system boundaries, DFD, testing, version control, rollback-safe feature flags, and AI verification limits.",
        "4231: mobile app workflow, backend API, Firebase Auth boundary, CRUD-style state changes, and API validation.",
        "4213: UI/UX flow, visual system, bilingual interface settings, prototype evidence, accessibility, and design handoff.",
    ])
    doc.add_page_break()

    doc.add_heading("8. Critical Evaluation and Next Steps", level=1)
    doc.add_heading("Problems and Difficulties", level=2)
    add_report_paragraph(doc, "The main difficulty is separating demo-proven features from native-only features. Expo Go proves the product workflow, but it does not prove native Firebase Google Sign-In. Real Google Sign-In still needs a native build, OAuth client configuration, SHA fingerprints, and a real Google account.")
    add_report_paragraph(doc, "Another difficulty is local AI verification. Android can be tested through an AICore or Gemma-style verifier path, but iOS requires a separate future design. The midterm version therefore keeps Android local verification as a prototype boundary and does not claim iOS parity. The student-card verification also remains a prototype trust feature; it checks a submitted card image in the app flow, but it is not yet connected to an official school identity database.")
    doc.add_heading("Suggested Progression Route", level=2)
    add_report_bullets(doc, [
        "Build an Android development or production build for Firebase Google Sign-In testing.",
        "Confirm Firebase project settings, OAuth client IDs, package name, and SHA fingerprints.",
        "Continue Android local AI verification behind the current feature flag.",
        "Decide whether student-card verification should stay as AI-assisted photo checking or later connect to a stricter school-account/Firebase rule.",
        "Add the latest student verification and bilingual settings screenshots before freezing the final report.",
        "Expand the Figma handoff into a real editable Figma file if tooling access becomes available.",
        "Freeze final demo screenshots only after the software demo is stable.",
    ])
    add_report_paragraph(doc, "At midterm, EasyStudy has a working demonstration path and a clear evidence package. The next phase should focus on proving the native-only features and polishing the final submission materials.")
    doc.save(path)


def build_script_docx(path: Path) -> None:
    doc = Document()
    style_doc(doc)
    add_title(doc, "EasyStudy 中文 Present 講稿", "第一組 midterm presentation speaker notes")
    current_script = OUT / "EasyStudy_Presentation_Script.md"
    if current_script.exists():
        lines = current_script.read_text(encoding="utf-8").splitlines()
        i = 0
        while i < len(lines):
            raw_line = lines[i]
            line = raw_line.strip()
            if not line:
                i += 1
                continue
            if line.startswith("# "):
                i += 1
                continue
            if line.startswith("## "):
                doc.add_heading(line[3:], level=1)
                i += 1
            elif line.startswith("### "):
                doc.add_heading(line[4:], level=2)
                i += 1
            elif line.startswith("|"):
                table_rows = []
                while i < len(lines) and lines[i].strip().startswith("|"):
                    cells = [cell.strip() for cell in lines[i].strip().strip("|").split("|")]
                    is_separator = all(set(cell) <= {"-", ":", " "} for cell in cells)
                    if not is_separator and cells:
                        table_rows.append(tuple(cells))
                    i += 1
                if table_rows:
                    headers = list(table_rows[0])
                    rows = [tuple(row) for row in table_rows[1:]]
                    widths = [1.0, 1.8, 3.9] if len(headers) == 3 else None
                    add_table(doc, headers, rows, widths)
            elif line.startswith("- "):
                add_bullets(doc, [line[2:]])
                i += 1
            else:
                doc.add_paragraph(line)
                i += 1
    else:
        for title, script in SLIDE_SCRIPT:
            doc.add_heading(title, level=1)
            doc.add_paragraph(script)
        doc.add_heading("時間分配建議", level=1)
        add_bullets(doc, ["目標長度：6 至 8 分鐘。", "建議每張 slide 約 30 至 40 秒。", "如果時間不足，可以縮短第 7、8 張關於 Firebase / AI 邊界的技術細節。"])
    doc.save(path)


def build_peer_docx(path: Path, name: str, zh: str, role: str) -> None:
    doc = Document()
    style_doc(doc)
    add_title(doc, f"Peer Review Draft - {name}", f"{zh} | EasyStudy Group 1")
    doc.add_heading("Reviewee", level=1)
    add_bullets(doc, [f"Name: {name} / {zh}", "Project: EasyStudy", "Group: 1"])
    doc.add_heading("Contribution Summary", level=1)
    doc.add_paragraph(f"{name} contributed to {role}. Their work supported the current Expo Go demo, report evidence, and presentation package.")
    doc.add_heading("Suggested Scores", level=1)
    add_table(
        doc,
        ["Criteria", "Score", "Notes"],
        [
            ("Attendance and communication", "4/5", "Participated in project coordination and follow-up."),
            ("Technical / design contribution", "4/5", "Helped complete the assigned area and integrate with the project flow."),
            ("Documentation and evidence", "4/5", "Supported midterm report, testing, or demo evidence preparation."),
            ("Teamwork and reliability", "4/5", "Contributed to a shared deliverable and responded to project needs."),
            ("Overall contribution", "4/5", "Solid contribution; actual wording should be adjusted by the team if needed."),
        ],
        [2.0, 0.8, 4.5],
    )
    doc.add_heading("Written Comment", level=1)
    doc.add_paragraph(f"{name} made a meaningful contribution to the EasyStudy group project. The work helped connect the mobile app, backend workflow, UI/UX evidence, and presentation materials. The member showed teamwork by supporting the group objective and helping prepare a project that can be demonstrated through Expo Go and explained honestly in the midterm report.")
    doc.save(path)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    PEER_DIR.mkdir(parents=True, exist_ok=True)
    ensure_report_diagrams()
    for stale in [OUT / "EasyStudy_Final_Report.md", OUT / "EasyStudy_Final_Report.docx"]:
        stale.unlink(missing_ok=True)
    save_markdown(OUT / "EasyStudy_Midterm_Report.md", build_report_md())
    save_markdown(OUT / "EasyStudy_Presentation_Script.md", build_script_md())
    for name, zh, role in GROUP:
        slug = name.lower().replace(" ", "_")
        save_markdown(PEER_DIR / f"Peer_Review_{slug}.md", build_peer_md(name, zh, role))
    build_report_docx(OUT / "EasyStudy_Midterm_Report.docx")
    build_script_docx(OUT / "EasyStudy_Presentation_Script.docx")
    for name, zh, role in GROUP:
        slug = name.lower().replace(" ", "_")
        build_peer_docx(PEER_DIR / f"Peer_Review_{slug}.docx", name, zh, role)
    print(f"Generated coursework docs in {OUT}")


if __name__ == "__main__":
    main()
