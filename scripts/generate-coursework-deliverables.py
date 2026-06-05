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
    ("Local/demo login", "Verified", "Expo Go button uses local login so the main workflow is not blocked by native Google modules."),
    ("Demo seed", "Verified", "One-tap endpoint creates seat owner, queue student, releasing seat, queue state, and notifications."),
    ("Room discovery", "Implemented", "Search, district/region filtering, sorting, favorite rooms, and live occupancy summary."),
    ("Seat registration", "Implemented", "Seat map, selected seat, student verification waiver, and photo verification fallback."),
    ("Release and queue", "Implemented", "Seat owner releases a seat; queue student joins, accepts, and confirms handover."),
    ("Screenshot-ready demo helper", "Implemented", "POST /api/admin/demo-complete lets one emulator capture a completed handover profile without switching accounts."),
    ("Handover records", "Implemented", "Profiles show completed handover records, successful claims, and shared-seat counts."),
    ("Availability report", "Implemented", "Users can report low/medium/high occupancy and room cards reflect live report data."),
    ("Notifications", "Implemented", "Release, queue, promotion, expiry, and handover notifications are modeled in the API."),
    ("Firebase Google Sign-In", "In progress", "Firebase Auth flow is implemented, but real sign-in still needs native build, OAuth client, SHA fingerprints, and a real Google account."),
    ("On-device AI verifier", "Prototype boundary", "Android AICore/Gemma-style verifier contract exists behind a feature flag; Expo Go returns unsupported and uses backend demo fallback."),
    ("Figma/UI handoff", "Fallback ready", "Figma MCP quota was blocked, so SVG import board, PNG preview, brand tokens, and design brief are provided."),
    ("Submission verification", "Checkpoint ready", "./scripts/verify-demo.sh checks 4 backend flow tests, TypeScript, design tokens, and Figma preview asset."),
]


COURSE_MAPPING = [
    ("4229M", "SDLC, DFD/system boundaries, testing, version control, AI verification boundaries", "README, manual flow, Git commits, local verifier contract, backend tests, rollback-safe feature flag."),
    ("4231", "Mobile app + cloud/backend API, Firebase Auth, CRUD/data persistence, API validation", "React Native Expo app, FastAPI endpoints, local JSON/Firebase storage boundary, Firebase Google Sign-In configuration."),
    ("4213", "UX/UI design, usability, visual design system, prototype evidence, accessibility", "Figma import board, logo/color tokens, readable states, fallback login, screenshot checklist, mobile flows."),
]


REPORT_TOC = [
    ("Title and Overview", 3),
    ("Problem Statement", 5),
    ("Objectives", 6),
    ("Target Audience", 7),
    ("Technical Approach", 8),
    ("Implementation Progress", 9),
    ("Testing and Evidence", 12),
    ("Challenges and Next Steps", 14),
]


SLIDE_SCRIPT = [
    ("1. 開場", "大家好，我哋係第一組。今日介紹嘅 project 叫 EasyStudy，係一個幫學生搵公共圖書館自修室座位、排隊同交接座位嘅手機 prototype。"),
    ("2. 問題背景", "我哋想解決嘅問題係：學生去自修室之前通常唔知道現場仲有冇位，可能白行一趟；而有人準備離開時，座位交接又主要靠口頭或即場碰運氣，唔夠公平亦難以驗證。"),
    ("3. 解決方案", "EasyStudy 將自修室搜尋、座位登記、釋出座位、輪候、交接確認、現場佔用率回報同通知整合成一個 mobile workflow，令學生可以更有秩序咁搵位同交接。"),
    ("4. 使用流程", "Demo 流程會由 Expo Go 本地登入開始，然後載入 demo seed、搜尋自修室、查看釋出座位、接受輪候、完成交接，最後在個人頁看到新座位同已完成嘅交接紀錄。"),
    ("5. 系統架構", "系統分成 mobile app、FastAPI backend、storage 同 native integration 幾個部分。Android emulator 透過 10.0.2.2:8016 連到 Mac 上嘅 backend；課堂 demo 用 local JSON 儲存狀態，而 Firebase/Firestore 係可配置嘅部署邊界。"),
    ("6. 功能完成度", "現時 Expo Go demo 可以展示核心功能：demo seed、房間搜尋、篩選排序、座位登記、釋出與輪候、接受座位、完成交接、profile record、通知同現場回報。為咗避免截圖停留在半成品狀態，我哋亦加入咗 Demo 截圖助手去完成一部 emulator 嘅交接證據。"),
    ("7. Firebase 登入邊界", "Google 登入係按 Firebase Auth flow 設計：mobile 取得 Google credential，再換 Firebase ID token，最後交俾 backend 驗證。不過 Expo Go 不能載入 native Google Sign-In module，所以課堂 demo 用本地登入；真正 Google 登入要用 development build 或 production build 再驗證。"),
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

## 1. Title and Overview

### Project Name

The project name is EasyStudy. It is a React Native Expo mobile application with a FastAPI backend for students who need to find public library study-room seats and manage seat handover in a fairer way.

### Brief Description

EasyStudy helps a user search study rooms, check availability signals, register a current seat privately, release a seat, join a queue, accept a seat offer, confirm handover, and review the completed record in the profile page.

The midterm version focuses on a repeatable Expo Go demonstration. The app can run on the Android Studio emulator through Metro and connect to the local backend through `10.0.2.2:8016`. Native Firebase Google Sign-In and local device AI are treated as technical boundaries that need a development or production build before final verification.

## 2. Problem Statement

### Real-World Need

Students often need a quiet study space during peak periods, but public study-room availability is uncertain before they arrive. A student may spend time travelling to a room and only discover that seats are full after reaching the location.

### App Response

EasyStudy responds by turning seat availability and handover into a simple mobile workflow. Instead of showing every occupied seat publicly, the app focuses on room-level availability, private seat registration, release queues, and handover confirmation.

## 3. Objectives

### Main Goals

The main goal is to prove that a mobile app can reduce wasted search time and make study-room seat handover more organised.

### Feature Objectives

- Let users search and filter public library study rooms.
- Let a current user register a seat without exposing unnecessary private details.
- Let a leaving user release a seat to a queue student.
- Let a queue student accept and confirm the handover.
- Keep notifications, profile records, and availability reports visible for demo evidence.
- Keep Firebase and local AI verification honest by documenting what Expo Go can and cannot prove.

## 4. Target Audience

### Primary Users

The primary users are students who use public libraries, school study rooms, or similar shared study spaces during busy periods.

### Secondary Users

Secondary users include classmates and project assessors who need to test the demo workflow through Expo Go without preparing native build credentials.

### User Characteristics

The expected user prefers short mobile actions, clear status labels, readable room cards, and predictable navigation. The UI is designed around quick scanning rather than long forms.

## 5. Technical Approach

### Tools and Frameworks

The mobile app is built with React Native, Expo, and TypeScript. The backend is built with FastAPI and tested with pytest. The project also includes Firebase Auth integration code, design tokens, local verifier scaffolding, and scripts for repeatable verification.

### API and Storage

The backend provides API endpoints for authentication, rooms, seat sessions, releases, queues, handovers, reports, notifications, and admin demo setup. The classroom demo uses local JSON storage so the flow can be repeated without cloud setup. Firebase and Firestore remain documented deployment boundaries.

### Navigation and Design

The app flow includes login, room discovery, room detail, seat registration, release queue, reports, notifications, and profile evidence. The UI uses a modern library-blue and teal visual system, updated logo assets, and a fallback Figma handoff package.

## 6. Implementation Progress

### Current Workflow

At midterm, the Expo Go workflow is working from login to completed handover evidence. The demo seed creates a seat owner, queue student, releasing seat, queue state, and notifications. A screenshot-ready helper can also complete the handover state on one emulator so the profile page shows completed evidence.

### Completed and In-Progress Features

- Verified: Expo Go demo path, local/demo login, backend demo seed, and Android emulator route.
- Implemented: room discovery, seat registration, release and queue, handover records, availability reports, and notifications.
- In progress: real Firebase Google Sign-In, because Expo Go cannot load the native Google Sign-In module.
- Prototype boundary: Android local AI verification behind a feature flag; Expo Go and unsupported platforms use fallback verification.

Figure 1. Release queue evidence is stored in `docs/screenshots/05-release-queue.png`.

Figure 2. Completed profile evidence is stored in `docs/screenshots/07-profile-result.png`.

## 7. Testing and Evidence

### Testing Method

The project includes `./scripts/verify-demo.sh`. This script runs backend demo-flow tests, mobile TypeScript checking, design-token validation, and Figma preview asset checking.

### Evidence Package

The deliverables folder includes the midterm report, presentation deck, Chinese speaking script, and peer-review drafts. The docs folder includes manual test flow, screenshot checklist, local verification notes, and emulator evidence screenshots.

### Course Content Mapping

- 4229M: SDLC, system boundaries, testing, version control, rollback-safe feature flags, and AI verification limits.
- 4231: mobile app workflow, backend API, Firebase Auth boundary, CRUD-style state changes, and API validation.
- 4213: UI/UX flow, visual system, prototype evidence, accessibility, and design handoff.

## 8. Challenges and Next Steps

### Potential Roadblocks

The main technical roadblock is that Expo Go proves the product workflow but does not prove native Firebase Google Sign-In. Real Google Sign-In still needs a native build, OAuth client configuration, SHA fingerprints, and a real Google account. Local AI verification is also platform-specific and needs native runtime testing.

### Solutions

The project keeps these risky parts behind safe boundaries. The demo uses local login and backend verification fallback, while the native Firebase and local AI paths remain documented future work. This keeps the midterm demo stable and allows rollback if native modules fail.

### Next Steps

- Build an Android development or production build for Firebase Google Sign-In testing.
- Confirm Firebase project settings, OAuth client IDs, package name, and SHA fingerprints.
- Expand the Figma handoff into a real editable Figma file if tooling access becomes available.
- Refine final screenshots and presentation flow after the software demo is frozen.
"""


def build_script_md() -> str:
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
    doc = Document()
    style_report_doc(doc)
    build_report_cover(doc)
    doc.add_page_break()
    build_report_toc_docx(doc)
    doc.add_page_break()

    doc.add_heading("1. Title and Overview", level=1)
    doc.add_heading("Project Name", level=2)
    add_report_paragraph(doc, "The project name is EasyStudy. It is a React Native Expo mobile application with a FastAPI backend for students who need to find public library study-room seats and manage seat handover in a fairer way.")
    doc.add_heading("Brief Description", level=2)
    add_report_paragraph(doc, "EasyStudy helps a user search study rooms, check availability signals, register a current seat privately, release a seat, join a queue, accept a seat offer, confirm handover, and review the completed record in the profile page.")
    add_report_paragraph(doc, "The midterm version focuses on a repeatable Expo Go demonstration. The app can run on the Android Studio emulator through Metro and connect to the local backend through 10.0.2.2:8016. Native Firebase Google Sign-In and local device AI are treated as technical boundaries that need a development or production build before final verification.")
    add_report_picture(doc, ROOT / "docs/easystudy-demo-mobile-full.png", "Figure 1. EasyStudy mobile concept screen used to guide the current app workflow.", width=2.25)
    doc.add_page_break()

    doc.add_heading("2. Problem Statement", level=1)
    doc.add_heading("Real-World Need", level=2)
    add_report_paragraph(doc, "Students often need a quiet study space during peak periods, but public study-room availability is uncertain before they arrive. A student may spend time travelling to a room and only discover that seats are full after reaching the location.")
    add_report_paragraph(doc, "The problem is also about handover. When one student leaves, another student may not know which seat is becoming available. Without a queue or confirmation process, the result depends on luck, informal messages, or standing near the correct place at the correct time.")
    doc.add_heading("App Response", level=2)
    add_report_paragraph(doc, "EasyStudy responds by turning seat availability and handover into a simple mobile workflow. Instead of showing every occupied seat publicly, the app focuses on room-level availability, private seat registration, release queues, and handover confirmation.")
    add_report_paragraph(doc, "This approach protects the user from sharing too much real-time location detail while still making the handover process more organised. The app also keeps profile evidence so the completed flow can be shown clearly during the midterm presentation.")
    doc.add_page_break()

    doc.add_heading("3. Objectives", level=1)
    doc.add_heading("Main Goals", level=2)
    add_report_paragraph(doc, "The main goal is to prove that a mobile app can reduce wasted search time and make study-room seat handover more organised. The midterm checkpoint is not only about showing screens. It also needs to prove that the frontend, backend, demo data, and evidence workflow can work together.")
    doc.add_heading("Feature Objectives", level=2)
    add_report_bullets(doc, [
        "Let users search and filter public library study rooms.",
        "Let a current user register a seat without exposing unnecessary private details.",
        "Let a leaving user release a seat to a queue student.",
        "Let a queue student accept and confirm the handover.",
        "Keep notifications, profile records, and availability reports visible for demo evidence.",
        "Keep Firebase and local AI verification honest by documenting what Expo Go can and cannot prove.",
    ])
    add_report_paragraph(doc, "These objectives are deliberately practical. If the app can show the release queue, handover confirmation, and profile record in the emulator, then the project has a strong midterm proof of the core concept.")
    doc.add_page_break()

    doc.add_heading("4. Target Audience", level=1)
    doc.add_heading("Primary Users", level=2)
    add_report_paragraph(doc, "The primary users are students who use public libraries, school study rooms, or similar shared study spaces during busy periods. These users may have limited time between lessons, part-time work, and revision sessions.")
    doc.add_heading("Secondary Users", level=2)
    add_report_paragraph(doc, "Secondary users include classmates and project assessors who need to test the demo workflow through Expo Go without preparing native build credentials. The demo therefore needs to be repeatable and not depend on one personal Google account.")
    doc.add_heading("User Characteristics", level=2)
    add_report_paragraph(doc, "The expected user prefers short mobile actions, clear status labels, readable room cards, and predictable navigation. The UI is designed around quick scanning rather than long forms.")
    add_report_paragraph(doc, "The user also needs trust in the queue process. For this reason, EasyStudy uses visible queue status, notifications, and completed profile records to show whether a handover is still pending or already completed.")
    doc.add_page_break()

    doc.add_heading("5. Technical Approach", level=1)
    doc.add_heading("Tools and Frameworks", level=2)
    add_report_paragraph(doc, "The mobile app is built with React Native, Expo, and TypeScript. The backend is built with FastAPI and tested with pytest. The project also includes Firebase Auth integration code, design tokens, local verifier scaffolding, and scripts for repeatable verification.")
    doc.add_heading("API and Storage", level=2)
    add_report_paragraph(doc, "The backend provides API endpoints for authentication, rooms, seat sessions, releases, queues, handovers, reports, notifications, and admin demo setup. The classroom demo uses local JSON storage so the flow can be repeated without cloud setup.")
    add_report_paragraph(doc, "Firebase and Firestore remain documented deployment boundaries. This is important because Expo Go can prove the product workflow, but it cannot prove a native Google Sign-In module without a development or production build.")
    doc.add_heading("Navigation and Design", level=2)
    add_report_paragraph(doc, "The app flow includes login, room discovery, room detail, seat registration, release queue, reports, notifications, and profile evidence. The UI uses a modern library-blue and teal visual system, updated logo assets, and a fallback Figma handoff package.")
    doc.add_page_break()

    doc.add_heading("6. Implementation Progress", level=1)
    doc.add_heading("Current Workflow", level=2)
    add_report_paragraph(doc, "At midterm, the Expo Go workflow is working from login to completed handover evidence. The demo seed creates a seat owner, queue student, releasing seat, queue state, and notifications.")
    add_report_paragraph(doc, "A screenshot-ready helper can also complete the handover state on one emulator so the profile page shows completed evidence. This solves the earlier problem where screenshots could look like a half-finished queue state.")
    doc.add_heading("Completed and In-Progress Features", level=2)
    add_report_bullets(doc, [
        "Verified: Expo Go demo path, local/demo login, backend demo seed, and Android emulator route.",
        "Implemented: room discovery, seat registration, release and queue, handover records, availability reports, and notifications.",
        "In progress: real Firebase Google Sign-In, because Expo Go cannot load the native Google Sign-In module.",
        "Prototype boundary: Android local AI verification behind a feature flag; Expo Go and unsupported platforms use fallback verification.",
    ])
    add_report_picture(doc, ROOT / "docs/screenshots/05-release-queue.png", "Figure 2. Android emulator evidence showing the release queue workflow.", width=2.35)
    add_report_picture(doc, ROOT / "docs/screenshots/07-profile-result.png", "Figure 3. Android emulator evidence showing completed handover in the profile page.", width=2.35)
    doc.add_page_break()

    doc.add_heading("7. Testing and Evidence", level=1)
    doc.add_heading("Testing Method", level=2)
    add_report_paragraph(doc, "The project includes ./scripts/verify-demo.sh. This script runs backend demo-flow tests, mobile TypeScript checking, design-token validation, and Figma preview asset checking.")
    add_report_paragraph(doc, "The backend tests cover the important demo flow rather than only checking that the server starts. This helps prove that the release, queue, handover, report, and profile evidence can be reproduced.")
    doc.add_heading("Evidence Package", level=2)
    add_report_paragraph(doc, "The deliverables folder includes the midterm report, presentation deck, Chinese speaking script, and peer-review drafts. The docs folder includes manual test flow, screenshot checklist, local verification notes, and emulator evidence screenshots.")
    add_report_picture(doc, ROOT / "design/easystudy-figma-import-preview.png", "Figure 4. Figma handoff preview used when direct Figma MCP editing was unavailable.", width=5.8)
    doc.add_heading("Course Content Mapping", level=2)
    add_report_bullets(doc, [
        "4229M: SDLC, system boundaries, testing, version control, rollback-safe feature flags, and AI verification limits.",
        "4231: mobile app workflow, backend API, Firebase Auth boundary, CRUD-style state changes, and API validation.",
        "4213: UI/UX flow, visual system, prototype evidence, accessibility, and design handoff.",
    ])
    doc.add_page_break()

    doc.add_heading("8. Challenges and Next Steps", level=1)
    doc.add_heading("Potential Roadblocks", level=2)
    add_report_paragraph(doc, "The main technical roadblock is that Expo Go proves the product workflow but does not prove native Firebase Google Sign-In. Real Google Sign-In still needs a native build, OAuth client configuration, SHA fingerprints, and a real Google account.")
    add_report_paragraph(doc, "Local AI verification is also platform-specific and needs native runtime testing. Android can be tested through an AICore or Gemma-style verifier path, while iOS currently needs a separate future verifier design or unsupported fallback.")
    doc.add_heading("Solutions", level=2)
    add_report_paragraph(doc, "The project keeps these risky parts behind safe boundaries. The demo uses local login and backend verification fallback, while the native Firebase and local AI paths remain documented future work. This keeps the midterm demo stable and allows rollback if native modules fail.")
    doc.add_heading("Next Steps", level=2)
    add_report_bullets(doc, [
        "Build an Android development or production build for Firebase Google Sign-In testing.",
        "Confirm Firebase project settings, OAuth client IDs, package name, and SHA fingerprints.",
        "Expand the Figma handoff into a real editable Figma file if tooling access becomes available.",
        "Refine final screenshots and presentation flow after the software demo is frozen.",
    ])
    add_report_paragraph(doc, "At midterm, EasyStudy has a working demonstration path and a clear evidence package. The next phase should focus on proving the native-only features and polishing the final submission materials.")
    doc.save(path)


def build_script_docx(path: Path) -> None:
    doc = Document()
    style_doc(doc)
    add_title(doc, "EasyStudy 中文 Present 講稿", "第一組 midterm presentation speaker notes")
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
