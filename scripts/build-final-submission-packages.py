#!/usr/bin/env python3
"""Build the three Moodle submission lanes for EasyStudy.

This script is intentionally the source of truth for the generated
`deliverables/final-submission/` folder. Classmates or agents should update the
course folder rules here, then rerun the script, instead of manually editing ZIP
contents. The generated packages intentionally keep source code, UI/UX evidence,
Docker proof, database notes, and report documents separated by course.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
DELIVERABLES = ROOT / "deliverables"
FINAL_SUBMISSION = DELIVERABLES / "final-submission"
SCREENSHOTS = ROOT / "docs" / "screenshots"
DESIGN = ROOT / "design"
FIGMA_HANDOFF = DESIGN / "figma"
FIGMA_SCREENS = FIGMA_HANDOFF / "screens"
MOBILE_ASSETS = ROOT / "mobile" / "assets"
SUBMISSION_PACKAGES = ROOT / "submission-packages"
BACKEND_DATA = ROOT / "backend" / "data" / "easystudy_state.json"
FINAL_EVIDENCE = ROOT / "docs" / "final-evidence"
CURRENT_DIAGRAMS = ROOT / "docs" / "current-diagrams"
ITP4231_PROPOSAL = DELIVERABLES / "EasyStudy_ITP4231_Project_Proposal.pdf"

COURSE_4229 = FINAL_SUBMISSION / "ITP4229M"
COURSE_4231 = FINAL_SUBMISSION / "ITP4231"
COURSE_4213 = FINAL_SUBMISSION / "ITP4213"

BLUE = "0B63A5"
TEAL = "008C95"
INK = "172033"
MUTED = "5B6B7C"
PALE = "EEF8FA"
LINE = "C8D8E4"
GOLD = "FFF3B8"

GROUP = [
    ("AU Chun Ngai", "歐駿毅", 25, "Firebase/auth coordination, backend review, demo verification support"),
    ("OU Qixi", "歐啟熙", 35, "Integration lead, Expo workflow, UI/logo polish, documentation, GitHub packaging"),
    ("CHAN Chun Hei", "陳俊熹", 20, "API/data-flow testing, handover workflow checks, report evidence support"),
    ("LAU Wai Shing", "劉煒承", 20, "UI/UX review, usability evidence, presentation and peer-review preparation"),
]

SCREEN_SET = [
    ("01-home-current.png", "Home and study-room search"),
    ("02-student-verification.png", "Student verification"),
    ("05-release-queue.png", "Release queue"),
    ("06-handover-completed.png", "Handover completed"),
    ("07-profile-result.png", "Profile record"),
    ("08-settings-language.png", "Settings language"),
    ("09-focus-tools.png", "Focus tools"),
    ("10-native-google-login-release-emulator.png", "Native login boundary"),
    ("11-google-play-services-account-setup.png", "Google Play setup"),
    ("android-local-verifier-aicore-unsupported-fallback.png", "AI fallback"),
    ("android-native-profile-verified.png", "Native profile proof"),
    ("firebase-native-google-signin-proof.png", "Firebase proof UI"),
]

FIGMA_SCREEN_SET = [
    ("01-firebase-login.png", "Aulama ID login"),
    ("02-search-home.png", "Study-room search home"),
    ("03-room-detail-register.png", "Room detail: register seat"),
    ("04-room-detail-find.png", "Room detail: find/report"),
    ("05-release-queue.png", "Release queue"),
    ("06-focus-tools.png", "Focus tools"),
    ("07-profile.png", "Profile"),
    ("08-settings.png", "Settings"),
]

ICON_LABELS = [
    ("Home", "house"),
    ("Study Rooms", "building"),
    ("Search", "magnifier"),
    ("Favourite", "star"),
    ("Verify", "shield"),
    ("Release", "arrow-up"),
    ("Queue", "users"),
    ("Ask AI", "handshake"),
    ("Focus", "timer"),
    ("Settings", "gear"),
]


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/SFNS.ttf",
        "/Library/Fonts/Arial.ttf",
    ]
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size=size)
        except OSError:
            continue
    return ImageFont.load_default()


def clean_dir(path: Path) -> None:
    if path.exists():
        shutil.rmtree(path)
    path.mkdir(parents=True, exist_ok=True)


def copy_if_exists(src: Path, dst: Path) -> bool:
    if not src.exists():
        return False
    dst.parent.mkdir(parents=True, exist_ok=True)
    if src.is_dir():
        if dst.exists():
            shutil.rmtree(dst)
        shutil.copytree(src, dst)
    else:
        shutil.copy2(src, dst)
    return True


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.rstrip() + "\n", encoding="utf-8")


def latest_code_zip() -> Path | None:
    zips = sorted(SUBMISSION_PACKAGES.glob("EasyStudy_Group1_CodeOnly_*.zip"), key=lambda p: p.stat().st_mtime)
    return zips[-1] if zips else None


def zip_dir(source: Path, target: Path) -> None:
    if target.exists():
        target.unlink()
    with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for path in sorted(source.rglob("*")):
            if path == target:
                continue
            zf.write(path, path.relative_to(source.parent))


def convert_docx_to_pdf(path: Path) -> None:
    """Convert a generated Word document to PDF when LibreOffice is available."""
    soffice = shutil.which("soffice") or shutil.which("libreoffice")
    if not soffice or not path.exists():
        return
    subprocess.run(
        [
            soffice,
            "--headless",
            "--convert-to",
            "pdf",
            "--outdir",
            str(path.parent),
            str(path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def rgb(hex_value: str) -> tuple[int, int, int]:
    value = hex_value.strip("#")
    return int(value[0:2], 16), int(value[2:4], 16), int(value[4:6], 16)


def add_title(draw: ImageDraw.ImageDraw, xy: tuple[int, int], text: str, size: int, fill: str = INK) -> None:
    draw.text(xy, text, fill=rgb(fill), font=font(size, True))


def add_text(draw: ImageDraw.ImageDraw, xy: tuple[int, int], text: str, size: int, fill: str = MUTED) -> None:
    draw.text(xy, text, fill=rgb(fill), font=font(size))


def fit_image(path: Path, box: tuple[int, int]) -> Image.Image:
    image = Image.open(path).convert("RGB")
    image.thumbnail(box, Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", box, "white")
    x = (box[0] - image.width) // 2
    y = (box[1] - image.height) // 2
    canvas.paste(image, (x, y))
    return canvas


def draw_card(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], fill: str = "FFFFFF", outline: str = LINE) -> None:
    draw.rounded_rectangle(box, radius=22, fill=rgb(fill), outline=rgb(outline), width=2)


def make_screen_contact_sheet(out: Path) -> None:
    thumb_w, thumb_h = 250, 420
    label_h = 56
    cols = 4
    rows = 2
    margin = 42
    gap = 28
    title_h = 116
    width = margin * 2 + cols * thumb_w + (cols - 1) * gap
    height = margin * 2 + title_h + rows * (thumb_h + label_h) + (rows - 1) * gap
    canvas = Image.new("RGB", (width, height), rgb("F7FBFC"))
    draw = ImageDraw.Draw(canvas)
    add_title(draw, (margin, 30), "EasyStudy Final Screen Mockups", 42, BLUE)
    add_text(draw, (margin, 78), "Editable current-app screens exported from the final Figma handoff.", 22)
    for index, (filename, label) in enumerate(FIGMA_SCREEN_SET):
        row, col = divmod(index, cols)
        x = margin + col * (thumb_w + gap)
        y = margin + title_h + row * (thumb_h + label_h + gap)
        draw_card(draw, (x - 8, y - 8, x + thumb_w + 8, y + thumb_h + label_h), "FFFFFF")
        path = FIGMA_SCREENS / filename
        if path.exists():
            canvas.paste(fit_image(path, (thumb_w, thumb_h)), (x, y))
        else:
            add_text(draw, (x + 18, y + 180), f"Missing: {filename}", 18, "9B1C1C")
        add_text(draw, (x + 4, y + thumb_h + 14), label, 18, INK)
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out, quality=95)


def draw_simple_icon(draw: ImageDraw.ImageDraw, center: tuple[int, int], icon_type: str, color: str) -> None:
    x, y = center
    c = rgb(color)
    if icon_type == "house":
        draw.polygon([(x - 28, y + 4), (x, y - 26), (x + 28, y + 4)], outline=c, width=5)
        draw.rounded_rectangle((x - 20, y, x + 20, y + 32), radius=4, outline=c, width=5)
    elif icon_type == "building":
        draw.rounded_rectangle((x - 24, y - 30, x + 24, y + 34), radius=4, outline=c, width=5)
        for dx in [-12, 8]:
            for dy in [-18, -2, 14]:
                draw.rectangle((x + dx, y + dy, x + dx + 7, y + dy + 7), fill=c)
    elif icon_type == "magnifier":
        draw.ellipse((x - 26, y - 26, x + 16, y + 16), outline=c, width=5)
        draw.line((x + 10, y + 10, x + 30, y + 30), fill=c, width=6)
    elif icon_type == "star":
        pts = [(x, y - 34), (x + 9, y - 10), (x + 34, y - 10), (x + 14, y + 5), (x + 22, y + 31), (x, y + 15), (x - 22, y + 31), (x - 14, y + 5), (x - 34, y - 10), (x - 9, y - 10)]
        draw.line(pts + [pts[0]], fill=c, width=5, joint="curve")
    elif icon_type == "shield":
        draw.polygon([(x, y - 34), (x + 28, y - 22), (x + 22, y + 20), (x, y + 36), (x - 22, y + 20), (x - 28, y - 22)], outline=c, width=5)
        draw.line((x - 13, y, x - 2, y + 11, x + 17, y - 13), fill=c, width=5)
    elif icon_type == "arrow-up":
        draw.line((x, y + 30, x, y - 28), fill=c, width=6)
        draw.line((x, y - 28, x - 19, y - 9), fill=c, width=6)
        draw.line((x, y - 28, x + 19, y - 9), fill=c, width=6)
    elif icon_type == "users":
        draw.ellipse((x - 16, y - 32, x + 16, y), outline=c, width=5)
        draw.arc((x - 32, y - 2, x + 32, y + 48), 200, 340, fill=c, width=5)
        draw.ellipse((x - 45, y - 22, x - 21, y + 2), outline=c, width=4)
        draw.ellipse((x + 21, y - 22, x + 45, y + 2), outline=c, width=4)
    elif icon_type == "handshake":
        draw.line((x - 40, y - 4, x - 10, y + 18), fill=c, width=6)
        draw.line((x + 40, y - 4, x + 10, y + 18), fill=c, width=6)
        draw.rounded_rectangle((x - 18, y - 10, x + 18, y + 18), radius=8, outline=c, width=5)
    elif icon_type == "timer":
        draw.ellipse((x - 28, y - 20, x + 28, y + 36), outline=c, width=5)
        draw.rectangle((x - 10, y - 33, x + 10, y - 22), outline=c, width=4)
        draw.line((x, y + 8, x, y - 10), fill=c, width=5)
        draw.line((x, y + 8, x + 14, y + 16), fill=c, width=5)
    else:
        draw.ellipse((x - 28, y - 28, x + 28, y + 28), outline=c, width=5)
        for angle in range(0, 360, 45):
            import math

            r1, r2 = 34, 44
            a = math.radians(angle)
            draw.line((x + r1 * math.cos(a), y + r1 * math.sin(a), x + r2 * math.cos(a), y + r2 * math.sin(a)), fill=c, width=5)


def make_icon_sheet(out: Path) -> None:
    width, height = 1400, 820
    canvas = Image.new("RGB", (width, height), rgb("F7FBFC"))
    draw = ImageDraw.Draw(canvas)
    add_title(draw, (64, 44), "EasyStudy In-App Icon Board", 42, BLUE)
    add_text(draw, (64, 94), "Ten core icons used for navigation and feature communication.", 22)
    cols = 5
    card_w, card_h = 230, 230
    gap_x, gap_y = 32, 42
    start_x, start_y = 70, 170
    for index, (label, icon_type) in enumerate(ICON_LABELS):
        row, col = divmod(index, cols)
        x = start_x + col * (card_w + gap_x)
        y = start_y + row * (card_h + gap_y)
        draw_card(draw, (x, y, x + card_w, y + card_h), "FFFFFF")
        draw_simple_icon(draw, (x + card_w // 2, y + 86), icon_type, TEAL if index % 2 else BLUE)
        tw = draw.textlength(label, font=font(21, True))
        draw.text((x + (card_w - tw) / 2, y + 158), label, fill=rgb(INK), font=font(21, True))
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out, quality=95)


def make_promotion_board(out: Path) -> None:
    width, height = 1600, 1000
    canvas = Image.new("RGB", (width, height), rgb("EEF8FA"))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, 0, width, height), fill=rgb("EEF8FA"))
    add_title(draw, (78, 70), "EasyStudy", 82, BLUE)
    add_text(draw, (82, 172), "Find and hand over study-room seats faster.", 34, INK)
    highlights = [
        "Live study-room search with occupancy signals",
        "Seat release queue, reports, appeals, and confirmed handover records",
        "Ask AI support and admin review for verification cases",
        "Focus timer with local study sound playback",
    ]
    y = 260
    for item in highlights:
        draw.rounded_rectangle((84, y, 118, y + 34), radius=17, fill=rgb(TEAL))
        draw.text((94, y + 1), "✓", fill="white", font=font(23, True))
        add_text(draw, (136, y - 2), item, 28, INK)
        y += 72
    logo = MOBILE_ASSETS / "icon.png"
    if logo.exists():
        logo_img = Image.open(logo).convert("RGBA").resize((160, 160), Image.Resampling.LANCZOS)
        canvas.paste(logo_img, (84, 520), logo_img)
        add_text(draw, (272, 555), "Designed for students who need clear seat availability and a faster handover flow.", 28, INK)
    screen_files = ["01-home-current.png", "05-release-queue.png", "07-profile-result.png", "09-focus-tools.png"]
    x0 = 870
    for idx, filename in enumerate(screen_files):
        x = x0 + idx * 170
        y_screen = 130 + (idx % 2) * 80
        path = SCREENSHOTS / filename
        draw_card(draw, (x - 12, y_screen - 12, x + 150 + 12, y_screen + 330 + 12), "FFFFFF")
        if path.exists():
            canvas.paste(fit_image(path, (150, 330)), (x, y_screen))
    draw.rounded_rectangle((82, 800, 610, 874), radius=37, fill=rgb(BLUE))
    draw.text((142, 817), "Final prototype demo ready", fill="white", font=font(32, True))
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out, quality=95)


def style_doc(doc: Document, title: str) -> None:
    section = doc.sections[0]
    section.top_margin = Inches(0.8)
    section.bottom_margin = Inches(0.8)
    section.left_margin = Inches(0.85)
    section.right_margin = Inches(0.85)
    styles = doc.styles
    styles["Normal"].font.name = "Calibri"
    styles["Normal"].font.size = Pt(10.5)
    for name, size in [("Heading 1", 18), ("Heading 2", 14), ("Heading 3", 12)]:
        styles[name].font.name = "Calibri"
        styles[name].font.size = Pt(size)
        styles[name].font.color.rgb = RGBColor.from_string(BLUE)
    footer = section.footer.paragraphs[0]
    footer.text = title
    footer.runs[0].font.size = Pt(9)
    footer.runs[0].font.color.rgb = RGBColor.from_string(MUTED)


def p(doc: Document, text: str) -> None:
    para = doc.add_paragraph()
    para.paragraph_format.space_after = Pt(5)
    run = para.add_run(text)
    run.font.name = "Calibri"
    run.font.size = Pt(10.5)
    run.font.color.rgb = RGBColor.from_string(INK)


def bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        para = doc.add_paragraph(style="List Bullet")
        para.paragraph_format.space_after = Pt(3)
        run = para.add_run(item)
        run.font.name = "Calibri"
        run.font.size = Pt(10.2)


def table(doc: Document, headers: list[str], rows: list[tuple[str, ...]], widths: list[float]) -> None:
    tbl = doc.add_table(rows=1, cols=len(headers))
    tbl.style = "Table Grid"
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    for idx, header in enumerate(headers):
        cell = tbl.rows[0].cells[idx]
        cell.width = Inches(widths[idx])
        para = cell.paragraphs[0]
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = para.add_run(header)
        run.font.bold = True
        run.font.color.rgb = RGBColor.from_string(BLUE)
    for row in rows:
        cells = tbl.add_row().cells
        for idx, value in enumerate(row):
            cells[idx].width = Inches(widths[idx])
            run = cells[idx].paragraphs[0].add_run(value)
            run.font.size = Pt(9.4)
    doc.add_paragraph()


def figure(doc: Document, path: Path, caption: str, width: float = 6.5) -> None:
    if not path.exists():
        p(doc, f"Missing figure: {path}")
        return
    para = doc.add_paragraph()
    para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    para.add_run().add_picture(str(path), width=Inches(width))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = cap.add_run(caption)
    run.font.italic = True
    run.font.size = Pt(9)
    run.font.color.rgb = RGBColor.from_string(MUTED)


def build_4213_design_progress(path: Path, exports_dir: Path) -> None:
    doc = Document()
    style_doc(doc, "EasyStudy ITP4213 Design Progress")
    doc.add_heading("EasyStudy ITP4213 Design Progress", level=1)
    p(doc, "This document packages the UI/UX design evidence for ITP4213. It is based on the current EasyStudy final prototype, refreshed logo/icon assets, screenshots, and Figma-importable design sources.")
    doc.add_heading("1. App Concept", level=2)
    p(doc, "EasyStudy helps students sign in with Aulama ID, find public-library study rooms, register current seats, release seats when leaving, join a queue, ask AI for study support, and complete a handover. The design problem is that students often cannot know whether a study-room seat will become available soon, especially during peak study periods.")
    bullets(doc, [
        "Value proposition: reduce wasted travel and waiting time by combining room visibility, queue handover, and trust evidence.",
        "Highlight feature 1: study-room search, favourite rooms, occupancy status, and nearest-first sorting.",
        "Highlight feature 2: release queue and dual-confirmed handover record.",
        "Highlight feature 3: Ask AI, admin review, and Focus tools with Pomodoro timer and local study sound playback.",
    ])
    doc.add_heading("2. Target Audience and Persona", level=2)
    p(doc, "Primary users are VTC and Hong Kong students who study in public libraries and need fast, low-friction seat availability information. The core persona is a student who travels between campus, home, and public libraries and wants to avoid arriving at a full study room.")
    table(doc, ["Persona", "Need", "Design Response"], [
        ("Busy student", "Quickly compare nearby study rooms", "Home cards show status, occupancy, district, and nearest sorting."),
        ("Seat owner", "Release a seat responsibly before leaving", "Release flow records active seat and opens a queue offer."),
        ("Queue student", "Know whether a handover is reliable", "Queue status, confirmation, profile record, and notifications build trust."),
    ], [1.6, 2.1, 3.0])
    doc.add_heading("3. Visual Language", level=2)
    bullets(doc, [
        "Style: clean education utility interface with light gradient background and strong readable contrast.",
        "Colour palette: blue/teal primary colours, pale cyan surfaces, white cards, and limited amber for warnings.",
        "Typography: compact mobile headings and readable form labels, avoiding oversized marketing-style text inside tool screens.",
        "Navigation: streamlined mobile structure with Home, Release, centre Ask AI, Focus, and Me; Settings is opened from the header gear.",
    ])
    figure(doc, exports_dir / "in_app_icons_sheet.png", "Figure 1. In-app icon board with at least ten EasyStudy feature icons.")
    doc.add_heading("4. Screen Mockups and Prototype Journey", level=2)
    p(doc, "The prototype journey starts with Aulama ID sign-in, then study-room search, room detail, student verification, seat release, queue acceptance, handover completion, profile review, Ask AI, settings, admin review when permitted, and focus tools.")
    figure(doc, exports_dir / "screen_mockups_contact_sheet.png", "Figure 2. Eight editable EasyStudy screen mockups exported from the final Figma handoff.", 6.9)
    doc.add_heading("5. User Testing and Iteration", level=2)
    bullets(doc, [
        "The bottom navigation was simplified after review because the previous version was visually crowded; Ask AI is now a single centre action.",
        "The language switch was moved into Settings because it was not a primary daily action.",
        "Study-room sorting now includes nearest-first ordering so the list better matches real user decision making.",
        "The login page now presents Aulama ID email/password with a separate Google option; Expo Go is not used as native Google proof.",
    ])
    doc.add_heading("6. Promotion Material", level=2)
    figure(doc, exports_dir / "app_store_promotion_board.png", "Figure 3. App Store / Google Play style promotion board.", 6.8)
    doc.add_heading("7. Included Design Sources", level=2)
    bullets(doc, [
        "Live editable Figma fallback file: https://www.figma.com/design/u87EqBdjvU8JFpsyN00vZy",
        "Historical screen handoff file: https://www.figma.com/design/Uxi4bnMJPzViN1WEnyFpZm",
        "Figma-importable SVG: source/easystudy-figma-import.svg",
        "Design tokens: source/easystudy-brand-tokens.json",
        "Figma handoff README and preview: source/figma-handoff/",
        "Exported PNG/JPG screens: exports/screens/",
        "App icons and launcher assets: exports/app-icons/",
    ])
    path.parent.mkdir(parents=True, exist_ok=True)
    doc.save(path)


def build_4231_contribution_report(path: Path) -> None:
    doc = Document()
    style_doc(doc, "EasyStudy ITP4231 Contribution Report")
    doc.add_heading("ITP4231 Contribution Report", level=1)
    p(doc, "Project title: EasyStudy")
    p(doc, "This contribution report follows the Moodle template structure: overall contribution percentages must total 100%, and physical signatures can be added before submission.")
    doc.add_heading("Overall Contribution", level=2)
    table(doc, ["Student Name", "Chinese Name", "Contribution (%)", "Signature"], [
        (english, chinese, str(percent), "")
        for english, chinese, percent, _ in GROUP
    ], [2.0, 1.4, 1.3, 2.0])
    p(doc, "Total contribution: 100%")
    doc.add_heading("Task Breakdown", level=2)
    table(doc, ["Task Description", "Assigned To", "Time Spent"], [
        ("FastAPI backend, API flow, and health evidence", "AU Chun Ngai, OU Qixi", "18 hours"),
        ("Docker Compose containerization for FastAPI API and React Native Web nginx service", "OU Qixi, AU Chun Ngai", "6 hours"),
        ("Mobile Expo/React Native client and API integration", "OU Qixi", "24 hours"),
        ("Study-room search, release queue, handover workflow testing", "CHAN Chun Hei, AU Chun Ngai", "12 hours"),
        ("UI/UX review, icon/logo, screenshots, and presentation visuals", "OU Qixi, LAU Wai Shing", "16 hours"),
        ("Final report, user guide, installation guide, and submission packaging", "OU Qixi, CHAN Chun Hei, LAU Wai Shing", "20 hours"),
        ("Final demo rehearsal and QA", "All members", "10 hours"),
    ], [3.2, 2.4, 1.2])
    doc.add_heading("Member Responsibility Notes", level=2)
    for english, chinese, percent, role in GROUP:
        p(doc, f"{english} ({chinese}) - {percent}%: {role}.")
    doc.add_heading("Signature Confirmation", level=2)
    p(doc, "All members should sign the printed or digitally annotated version before uploading to Moodle if the teacher requires signed proof.")
    path.parent.mkdir(parents=True, exist_ok=True)
    doc.save(path)


def build_database_export(dest: Path) -> None:
    db_dir = dest / "database"
    db_dir.mkdir(parents=True, exist_ok=True)
    export_path = db_dir / "database_export.json"
    if BACKEND_DATA.exists():
        data = json.loads(BACKEND_DATA.read_text(encoding="utf-8"))
    else:
        data = {
            "schema_version": 3,
            "note": "No local backend/data/easystudy_state.json was present when this export was generated.",
        }
    export_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    write(db_dir / "DATABASE_README.md", """
# EasyStudy Database Submission Note

EasyStudy final demo uses a FastAPI backend with JSON persistence at `backend/data/easystudy_state.json`.
It is not a production SQL database in the current proof build.

Included files:

- `database_export.json`: current local demo data export, if available at generation time.
- `easystudy_schema.sql`: schema-only SQL mapping of the ERD entities for teacher review if a `.sql` file is required.

Aulama ID/Firebase token auth is used as the authentication provider boundary. The final demo evidence keeps the active storage claim as the VPS/local JSON store. SQL/Postgres or another managed database is the planned production-style storage migration path.
""")
    write(db_dir / "easystudy_schema.sql", """
-- EasyStudy schema-only export for coursework review.
-- Current final demo persistence is JSON via FastAPI, not a deployed SQL database.

CREATE TABLE users (
  user_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT,
  trust_score INTEGER,
  created_at TEXT
);

CREATE TABLE auth_identity (
  auth_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  provider TEXT,
  provider_uid TEXT,
  last_login_at TEXT
);

CREATE TABLE room (
  room_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT,
  district TEXT,
  address TEXT,
  capacity INTEGER,
  opening_hours TEXT,
  latitude REAL,
  longitude REAL,
  cover_image TEXT
);

CREATE TABLE favorite_room (
  fav_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  room_id TEXT REFERENCES room(room_id),
  created_at TEXT
);

CREATE TABLE seat_session (
  session_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  room_id TEXT REFERENCES room(room_id),
  seat_number TEXT,
  start_time TEXT,
  end_time TEXT,
  status TEXT,
  release_id TEXT
);

CREATE TABLE release (
  release_id TEXT PRIMARY KEY,
  session_id TEXT REFERENCES seat_session(session_id),
  owner_user_id TEXT REFERENCES users(user_id),
  room_id TEXT REFERENCES room(room_id),
  seat_number TEXT,
  expected_release_at TEXT,
  status TEXT,
  released_at TEXT,
  expires_at TEXT,
  queue_count INTEGER
);

CREATE TABLE queue_entry (
  queue_id TEXT PRIMARY KEY,
  release_id TEXT REFERENCES release(release_id),
  user_id TEXT REFERENCES users(user_id),
  position INTEGER,
  status TEXT,
  joined_at TEXT
);

CREATE TABLE handover (
  handover_id TEXT PRIMARY KEY,
  release_id TEXT REFERENCES release(release_id),
  queue_id TEXT REFERENCES queue_entry(queue_id),
  owner_user_id TEXT REFERENCES users(user_id),
  receiver_user_id TEXT REFERENCES users(user_id),
  confirmed_at TEXT,
  result TEXT
);

CREATE TABLE verification_result (
  verification_id TEXT PRIMARY KEY,
  session_id TEXT REFERENCES seat_session(session_id),
  handover_id TEXT REFERENCES handover(handover_id),
  engine TEXT,
  status TEXT,
  confidence REAL,
  reason TEXT,
  created_at TEXT
);

CREATE TABLE student_verification_review (
  review_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  student_name TEXT,
  school_name TEXT,
  status TEXT,
  confidence REAL,
  submitted_at TEXT,
  reviewed_at TEXT
);

CREATE TABLE user_report (
  report_id TEXT PRIMARY KEY,
  handover_id TEXT REFERENCES handover(handover_id),
  reporter_user_id TEXT REFERENCES users(user_id),
  reported_user_id TEXT REFERENCES users(user_id),
  reason TEXT,
  ai_verdict TEXT,
  ai_confidence REAL,
  trust_delta INTEGER,
  status TEXT,
  created_at TEXT
);

CREATE TABLE appeal (
  appeal_id TEXT PRIMARY KEY,
  report_id TEXT REFERENCES user_report(report_id),
  user_id TEXT REFERENCES users(user_id),
  reason TEXT,
  status TEXT,
  created_at TEXT
);

CREATE TABLE admin_action (
  action_id TEXT PRIMARY KEY,
  admin_user_id TEXT REFERENCES users(user_id),
  target_type TEXT,
  target_id TEXT,
  decision TEXT,
  created_at TEXT
);

CREATE TABLE notification (
  notification_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  type TEXT,
  message TEXT,
  read_status TEXT,
  created_at TEXT
);

CREATE TABLE availability_report (
  report_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  room_id TEXT REFERENCES room(room_id),
  occupancy_level TEXT,
  reported_at TEXT,
  note TEXT
);

CREATE TABLE demo_robot_state (
  setting_id TEXT PRIMARY KEY,
  enabled INTEGER,
  seed TEXT,
  last_tick TEXT,
  summary TEXT
);
""")


def copy_common_4229(dest: Path) -> None:
    docs = [
        "EasyStudy_Final_Report.docx",
        "EasyStudy_User_Guide.docx",
        "EasyStudy_Installation_Guide.docx",
        "EasyStudy_Group1_Final_Presentation.pptx",
        "EasyStudy_Final_Presentation_Script.docx",
    ]
    for filename in docs:
        copy_if_exists(DELIVERABLES / filename, dest / filename)
    copy_if_exists(CURRENT_DIAGRAMS, dest / "diagrams" / "current-diagrams")
    copy_if_exists(DELIVERABLES / "peer-reviews", dest / "peer-reviews")
    code_zip = latest_code_zip()
    if code_zip:
        copy_if_exists(code_zip, dest / code_zip.name)
    copy_if_exists(ITP4231_PROPOSAL, dest / ITP4231_PROPOSAL.name)
    build_database_export(dest)
    write(dest / "ITP4229M_Submission_Checklist.md", f"""
# ITP4229M Final Submission Checklist

Generated: {datetime.now(timezone.utc).isoformat(timespec="seconds")}

- [x] Final Report
- [x] User Guide
- [x] Installation Guide
- [x] PowerPoint
- [x] Chinese presentation script
- [x] Source code-only ZIP
- [x] Database export/note and schema-only SQL
- [x] Four peer review forms

Notes:

- Aulama ID email/password is documented as the current user-facing sign-in path.
- Native Google/Firebase Sign-In and Android local AI are documented as native proof boundaries unless full token/runtime proof is captured.
- Backend DashScope/Qwen-VL image review is documented as the server-side AI path when a valid backend key is configured.
- The source ZIP is code-only and intentionally excludes Word/PPT/PDF/docs/screenshots/env/Firebase config/dependencies.
""")


def build_4231(dest: Path) -> None:
    code_zip = latest_code_zip()
    if code_zip:
        copy_if_exists(code_zip, dest / code_zip.name)
    evidence = dest / "evidence"
    evidence.mkdir(parents=True, exist_ok=True)
    copy_if_exists(CURRENT_DIAGRAMS, dest / "diagrams" / "current-diagrams")
    for filename in ["01-verify-script.png", "01-verify-script.txt", "02-backend-health.png", "02-backend-health.txt"]:
        copy_if_exists(SCREENSHOTS / filename, evidence / filename)
    for filename in ["docker-build.txt", "docker-run-health.txt", "docker-health.json", "docker-build-and-health.png"]:
        copy_if_exists(FINAL_EVIDENCE / filename, evidence / filename)
    video = FINAL_EVIDENCE / "EasyStudy_Final_Demo_Backup.mp4"
    if video.exists():
        copy_if_exists(video, dest / "demo-video" / video.name)
    build_database_export(dest)
    contribution_docx = dest / "EasyStudy_ITP4231_Contribution_Report.docx"
    build_4231_contribution_report(contribution_docx)
    convert_docx_to_pdf(contribution_docx)
    write(dest / "ITP4231_EA_Checklist.md", """
# ITP4231 EA Checklist

Mapped against the Moodle EA guideline:

- Written proposal: `EasyStudy_ITP4231_Project_Proposal.pdf`.
- Backend service: FastAPI backend in `backend/main.py`.
- API communication: React Native / Expo mobile app calls backend over HTTP.
- Remote/persistent storage concept: current shared demo uses the VPS API backed by JSON state; SQL/Postgres or another managed database is the stated future deployment path.
- Docker/containerization: backend Dockerfile is included under `backend/Dockerfile`; local Compose setup is included in `docker-compose.yml`, with React Native Web served by nginx through `mobile/Dockerfile.web`.
- Docker purpose: the API runtime, Node/Expo web export runtime, nginx static server, ports, environment variables, and persistent JSON demo data volume are packaged so another machine can reproduce the demo with one command.
- Major backend/storage features: Aulama/Firebase token auth, study-room search, availability reports, seat session registration, release queue, handover confirmation, report/appeal review, admin dashboard, and profile records.
- AI/backend evidence: DashScope/Qwen-VL image verification and handover-evidence review are documented as server-side AI when a valid key is configured.
- UI/UX: final mobile UI screenshots and 4213 design package are provided separately.
- Demo video: live presentation is primary; Moodle may require a public/unlisted YouTube link, not only a local MP4 backup.
""")
    write(dest / "BACKEND_API_EVIDENCE.md", """
# Backend / API Evidence

Core endpoints covered by verification:

- `GET /api/health`
- room search and room detail APIs
- student verification prototype path
- seat session registration
- release queue creation and queue acceptance
- handover confirmation
- profile and notification records

Evidence files:

- `evidence/01-verify-script.png` and `.txt`: verification command output.
- `evidence/02-backend-health.png` and `.txt`: health endpoint evidence.

Run `./scripts/verify-demo.sh` from the repository root to refresh the evidence.
""")
    write(dest / "DOCKER_DEPLOYMENT_NOTES.md", """
# Docker Deployment Notes

Docker is used to package the EasyStudy runtime environment, not only the
application code. Without Docker, another machine must install matching Python,
pip packages, Node/Expo tooling, nginx/static hosting, ports, environment
variables, and data folders manually. With Docker Compose, the local demo stack
can be reproduced with one command.

Build backend container:

```bash
docker build -t easystudy-backend ./backend
```

Run backend container:

```bash
docker run --rm -p 8016:8016 easystudy-backend
```

Run local API + web stack:

```bash
docker compose up --build
```

Open:

- Web: `http://localhost:8080`
- API health: `http://localhost:8016/api/health`

Health check:

```bash
curl http://127.0.0.1:8016/api/health
```

Security note:

- `backend/.env`, Firebase configs, local virtual environments, and cache folders are excluded from the Docker build context.
- `docker-compose.yml` mounts API state into the `easystudy-api-data` Docker volume.
- Real Firebase, SMTP, Turnstile, and DashScope secrets are provided through `backend/.env.docker` or secret files; they are not copied into the Docker images.
- The standalone backend image starts an empty local JSON data folder unless a deployment mounts data separately.

Verifier and package note:

- `scripts/verify-backend-flow.py` is included because the source package runs backend flow verification before creating the zip.
- The verifier supports pytest `monkeypatch` tests used by the current one-to-one handover and release-expiry suite.
- The code package scanner allows `demo.com` only for fixed presentation accounts such as `1@demo.com` and `2@demo.com`; these are demo identities, not real personal emails or secrets.
""")
    docker_verified = (FINAL_EVIDENCE / "docker-run-health.txt").exists()
    if docker_verified:
        docker_status = """
# Docker Build Status

Dockerfile status:

- `backend/Dockerfile` is included for the ITP4231 containerization requirement.
- `docker-compose.yml` starts both `api` and `web` services for local smoke checks.
- `mobile/Dockerfile.web` exports React Native Web and serves it with nginx.
- `.dockerignore` and `backend/.dockerignore` exclude local env files, virtual environments, pytest cache, dependencies, and generated outputs.

Local build status on the Codex Mac:

- Docker CLI and Docker Desktop were available.
- `docker build -t easystudy-backend:final ./backend` completed successfully.
- A container was started from the image and `GET /api/health` returned `status: ok`.

Evidence files:

- `evidence/docker-build.txt`
- `evidence/docker-run-health.txt`
- `evidence/docker-health.json`
- `evidence/docker-build-and-health.png`

This package claims Dockerfile readiness and local container health proof, not cloud deployment.
"""
    else:
        docker_status = """
# Docker Build Status

Dockerfile status:

- `backend/Dockerfile` is included for the ITP4231 containerization requirement.
- `docker-compose.yml` starts both `api` and `web` services for local smoke checks.
- `mobile/Dockerfile.web` exports React Native Web and serves it with nginx.
- `.dockerignore` and `backend/.dockerignore` exclude local env files, virtual environments, pytest cache, dependencies, and generated outputs.

Local build status on the Codex Mac:

- Docker evidence was not found in `docs/final-evidence/` when this package was generated.
- Start Docker Desktop, then rerun `docker build -t easystudy-backend:final ./backend` before upload if a screenshot of a successful container build is required.

This package therefore claims Dockerfile readiness, not a live deployed container.
"""
    write(dest / "DOCKER_BUILD_STATUS.md", docker_status)
    if video.exists():
        video_note = f"""
# Demo Video Backup

Included file:

- `demo-video/{video.name}`

The included MP4 is a short visual backup compiled from the current final screenshots and evidence. Live demo is still preferred during presentation.
"""
    else:
        video_note = """
# Demo Video Backup Note

ITP4231 asks for a demo video up to 5 minutes. This folder prepares the evidence and script, but the final MP4/MOV should be recorded from the current app before Moodle upload.

Recommended video route:

1. Open EasyStudy on Android emulator or device.
2. Show Aulama ID login screen and explain native Google/Firebase boundary if Google account setup is blocked.
3. Search a study room and sort/filter the list.
4. Register a seat, release it, accept queue, and complete handover.
5. Show backend `/api/health` and verification command evidence.
6. Show Focus tools briefly.
"""
    write(dest / "DEMO_VIDEO_BACKUP_NOTE.md", video_note)
    write(dest / "DEMO_VIDEO_YOUTUBE_LINK_REQUIRED.md", """
# ITP4231 Demo Video YouTube Link Required

Moodle asks for a demo video link. Upload the final demo backup or live demo
recording to YouTube as Public or Unlisted, then paste the link into the Moodle
field. The local MP4 in this package is useful backup evidence, but it may not
replace the Moodle link field.
""")


def build_4213(dest: Path) -> None:
    exports = dest / "exports"
    screens = exports / "screens"
    app_icons = exports / "app-icons"
    source = dest / "source"
    screens.mkdir(parents=True, exist_ok=True)
    app_icons.mkdir(parents=True, exist_ok=True)
    source.mkdir(parents=True, exist_ok=True)
    for filename, _ in FIGMA_SCREEN_SET:
        copy_if_exists(FIGMA_SCREENS / filename, screens / filename)
    for filename in [
        "icon.png",
        "splash-icon.png",
        "android-icon-foreground.png",
        "android-icon-background.png",
        "android-icon-monochrome.png",
        "easystudy-logo.png",
        "easystudy-logo.svg",
        "easystudy-logo-monochrome.svg",
    ]:
        copy_if_exists(MOBILE_ASSETS / filename, app_icons / filename)
    for filename in ["easystudy-figma-import.svg", "easystudy-brand-tokens.json", "easystudy-design-brief.md", "easystudy-figma-import-preview.png"]:
        copy_if_exists(DESIGN / filename, source / filename)
    for filename in ["README.md", "easystudy-final-ui-handoff-preview.png"]:
        copy_if_exists(FIGMA_HANDOFF / filename, source / "figma-handoff" / filename)
    video = FINAL_EVIDENCE / "EasyStudy_Final_Demo_Backup.mp4"
    if video.exists():
        copy_if_exists(video, dest / "prototype-video" / video.name)
    write(source / "Figma_Source_README.md", """
# Figma Source Note

This package includes `easystudy-figma-import.svg`, which can be imported into Figma as an editable vector reference board, plus brand tokens and app screenshots.

An editable Figma web file has also been created:

- EasyStudy Final UI Handoff 2026-07-05: https://www.figma.com/design/u87EqBdjvU8JFpsyN00vZy
- Historical screen handoff: https://www.figma.com/design/Uxi4bnMJPzViN1WEnyFpZm
- Local preview: `figma-handoff/easystudy-final-ui-handoff-preview.png`

Current live Figma contents:

- Editable current-app mobile screens aligned with the React Native app: Aulama ID login, search home, room detail registration, room detail queue/report, release queue, Focus tools, Profile, and Settings. Add Ask AI/Admin/report screens if the teacher asks for more than the current exported screen set.
- 9 reusable components, 22 local variables, 5 text styles, 8 paint styles, and 1 card-shadow effect style.
- Figma prototype navigation reactions on the main screen frames.
- `exports/screens/` contains Figma-exported mockup PNGs from these editable screens, so the ITP4213 screen mockups do not mix in older runtime screenshots.
- Reference evidence boards for screenshots, icons, promotion, Aulama/Firebase native boundary, backend Qwen evidence, and Android local AI boundary. These are references, not completed-proof claims.

The main mobile screens are intentionally page-level frames because Figma `NAVIGATE` actions require top-level destination frames on the same page. The folder `figma-handoff/` keeps the live-file README and whole-page preview.

If the teacher strictly requires a native `.fig` export, open the live Figma file in the Figma desktop/web UI and choose `File -> Save local copy`. The Figma connector cannot export native `.fig` binaries directly, so the repository package keeps the source in open SVG/JSON/PNG form plus the live Figma link.
""")
    make_screen_contact_sheet(exports / "screen_mockups_contact_sheet.png")
    make_icon_sheet(exports / "in_app_icons_sheet.png")
    make_promotion_board(exports / "app_store_promotion_board.png")
    design_progress_docx = dest / "EasyStudy_ITP4213_Design_Progress.docx"
    build_4213_design_progress(design_progress_docx, exports)
    convert_docx_to_pdf(design_progress_docx)
    write(dest / "ITP4213_EA_Checklist.md", """
# ITP4213 EA UI/UX Checklist

Mapped against the EA Project MAD PDF:

- App concept: included in Design Progress.
- Problem definition and value proposition: included in Design Progress.
- Three highlighted features: search/nearest sorting, handover queue, Ask AI/admin review, and Focus tools.
- Target audience/persona: included in Design Progress.
- Wireframe/style tile: represented by screenshots, brand tokens, icon board, and design source.
- 1 app icon: included under `exports/app-icons/`.
- At least 10 in-app icons: included in `exports/in_app_icons_sheet.png`.
- High-fidelity current-app screen mockups: included under `exports/screens/` and `exports/screen_mockups_contact_sheet.png`; add extra Ask AI/Admin/report frames if the final ITP4213 marker asks for more screens.
- Suggested app flow/prototype journey: included in Design Progress.
- App Store / Google Play promotion material: included in `exports/app_store_promotion_board.png`.
- Exported JPG/PNG and design source package: included.
- Optional <=5 minute voice-over video: record separately if Moodle requires an upload file.
""")
    if video.exists():
        prototype_note = f"""
# Prototype Demo Video

Included file:

- `prototype-video/{video.name}`

The MP4 is a short final prototype backup video created from the current UI screenshots and evidence. If Moodle asks for a spoken voice-over version, record narration over this route before upload.
"""
    else:
        prototype_note = """
# Prototype Demo Video Note

The ITP4213 Moodle instruction asks for a prototype demonstration video. This package prepares the UI/UX source and exported visuals. Before submission, record a short MP4/MOV showing:

1. Aulama ID login screen and language/settings.
2. Home/search/nearest sorting.
3. Study-room detail and release queue.
4. Handover completion and profile record.
5. Focus timer and study-sound selector.

Keep the video below 5 minutes if following the ITP4231 video limit as a shared group backup.
"""
    write(dest / "PROTOTYPE_DEMO_VIDEO_NOTE.md", prototype_note)


def build_root_readme(code_zip: Path | None) -> None:
    write(FINAL_SUBMISSION / "README.md", f"""
# EasyStudy Final Submission Packages

Generated: {datetime.now(timezone.utc).isoformat(timespec="seconds")}

This folder splits EasyStudy final evidence into three Moodle submission lanes:

- `ITP4229M/`: Final Report, User Guide, Installation Guide, PPT, Chinese script, source code-only ZIP, database export/note, and peer reviews.
- `ITP4231/`: EA checklist, source code-only ZIP, backend/API evidence, Docker notes, demo video backup note, database export/note, and contribution report.
- `ITP4213/`: UI/UX design progress document, Figma-importable source, exported screens, icon board, app icon assets, prototype journey, and promotion material.

Current source code ZIP copied into course folders:

- `{code_zip.name if code_zip else "MISSING - run ./scripts/package-code-only.sh after committing source changes"}`

Claim boundaries:

- Active demo database: FastAPI local JSON export plus schema-only SQL note.
- Aulama ID email/password: current user-facing sign-in path.
- Native Google/Firebase Auth: configured/native boundary unless full token exchange is captured.
- Backend DashScope/Qwen-VL: server-side AI path when a valid backend key is configured.
- Android local AI: native module/fallback boundary unless supported AICore device proof is captured.
""")


def zip_all() -> None:
    zip_dir(COURSE_4229, FINAL_SUBMISSION / "ITP4229M_Final_Package.zip")
    zip_dir(COURSE_4231, FINAL_SUBMISSION / "ITP4231_EA_Package.zip")
    zip_dir(COURSE_4213, FINAL_SUBMISSION / "ITP4213_EA_UIUX_Package.zip")
    zip_dir(FINAL_SUBMISSION, DELIVERABLES / "EasyStudy_All_Courses_Final_Submission.zip")


def build_all() -> None:
    clean_dir(FINAL_SUBMISSION)
    COURSE_4229.mkdir(parents=True, exist_ok=True)
    COURSE_4231.mkdir(parents=True, exist_ok=True)
    COURSE_4213.mkdir(parents=True, exist_ok=True)
    code_zip = latest_code_zip()
    build_root_readme(code_zip)
    copy_common_4229(COURSE_4229)
    build_4231(COURSE_4231)
    build_4213(COURSE_4213)
    zip_all()


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--zip-only":
        zip_all()
        print(f"Repacked {FINAL_SUBMISSION}")
    else:
        build_all()
        print(f"Created {FINAL_SUBMISSION}")
