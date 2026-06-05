#!/usr/bin/env python3
from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "deliverables"
PEER_DIR = OUT / "peer-reviews"


GROUP = [
    ("AU Chun Ngai", "歐駿毅", "Firebase/auth coordination, backend review, demo verification support"),
    ("OU Qixi", "歐啟熙", "integration lead, Expo Go workflow, UI/logo polish, documentation, GitHub packaging"),
    ("CHAN Chun Hei", "陳俊熹", "API/data-flow testing, handover workflow checks, report evidence support"),
    ("LAU Wai Shing", "劉煒承", "UI/UX review, usability evidence, presentation and peer-review preparation"),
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
    "Group 1 Members",
    "Executive Summary",
    "Project Scope At Midterm",
    "Problem And Objectives",
    "Implementation Progress Matrix",
    "System Design",
    "Course Content Mapping",
    "Testing And Evidence So Far",
    "Risks And Remaining Work",
    "Next Milestones",
    "Conclusion",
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
    feature_rows = "\n".join(f"| {a} | {b} | {c} |" for a, b, c in FEATURES)
    course_rows = "\n".join(f"| {a} | {b} | {c} |" for a, b, c in COURSE_MAPPING)
    members = "\n".join(f"| {a} | {b} | {c} |" for a, b, c in GROUP)
    toc = "\n".join(f"{i}. {section}" for i, section in enumerate(REPORT_TOC, start=1))
    return f"""
# EasyStudy Midterm Report

## Table of Contents

{toc}

## Group 1 Members

| English name | Chinese name | Main contribution draft |
| --- | --- | --- |
{members}

## Executive Summary

EasyStudy is a React Native Expo + FastAPI prototype for public library study-room seat discovery and responsible seat handover. This midterm report records the current checkpoint: the Expo Go demo path is working, the main seat-handover workflow is implemented, and the project now has repeatable backend/mobile/design verification evidence. Native Firebase Google Sign-In and on-device AI verification are documented as next-stage work instead of being overclaimed as fully proven features.

## Project Scope At Midterm

The midterm scope is to prove the product concept, core mobile workflow, backend API contract, UI direction, and rollback-safe technical boundaries. The project currently prioritizes a classroom-ready Expo Go demo because it can be repeated on the Android Studio emulator without requiring a custom native build or a real Google account during presentation.

## Problem And Objectives

Students often need study spaces during peak periods, but public study-room availability is uncertain. EasyStudy aims to reduce wasted search time and make seat handover fairer by letting a leaving student release a seat to a queue student while avoiding public exposure of exact occupied seats.

Project objectives:

- Build a mobile-first study-room workflow that can run in Expo Go.
- Provide a backend API for users, rooms, sessions, queues, reports, notifications, and handovers.
- Support a Firebase Google Sign-In path while keeping Expo Go fallback honest.
- Prototype local AI verification without forcing unsupported devices to fail.
- Produce UI/UX evidence, Figma handoff assets, and repeatable submission checks.

## Implementation Progress Matrix

| Feature / optimization | Status | Evidence |
| --- | --- | --- |
{feature_rows}

## System Design

The system has four boundaries:

- Mobile app: Expo React Native UI, login, room discovery, seat flows, profile, and reports.
- Backend API: FastAPI service providing authentication, room data, seat sessions, releases, queues, handovers, reports, notifications, and admin demo seed/reset.
- Storage: local JSON for classroom demo; Firebase/Firestore boundary documented for configured deployment.
- Native integrations: Firebase Google Sign-In and Android local AI verification require native/development builds, not Expo Go.

## Course Content Mapping

| Course | Applied classroom concepts | Evidence in project |
| --- | --- | --- |
{course_rows}

## Testing And Evidence So Far

The project currently includes `./scripts/verify-demo.sh`, which runs:

- backend demo-flow tests using FastAPI TestClient;
- mobile TypeScript compilation;
- design token JSON validation;
- Figma preview asset existence check.

The evidence checklist in `docs/submission-evidence-checklist.md` also defines the screenshot order and zip rules, following the same approach used in previous lab submissions: live proof first, package second. Two current emulator screenshots are kept under `docs/screenshots/`: the release queue screen and the completed profile result.

## Risks And Remaining Work

- Expo Go proves the main product workflow, but it does not prove real Firebase Google Sign-In.
- Real Google Sign-In requires native build, configured OAuth client ID, Android package `com.easystudy.app`, SHA-1/SHA-256 fingerprints, and a real Google account.
- Android on-device AI verification is a prototype contract. iOS currently returns `unsupported` and uses backend fallback.
- Figma MCP was blocked by Education plan limits, so the project provides an importable SVG board, PNG preview, design brief, and brand tokens as a rollback-safe handoff.

## Next Milestones

- Build a development or production Android build to test real Firebase Google Sign-In.
- Confirm Firebase project settings, OAuth client IDs, and SHA fingerprints with the project owner account.
- Expand the UI handoff into a real editable Figma file if Figma MCP or manual import becomes available.
- Decide whether the later submission should keep Expo Go as the main demo path or include a native Android build as additional evidence.
- Refine report screenshots and presentation flow after the software demo is frozen.

## Conclusion

At midterm, EasyStudy has moved from concept into a working Expo Go prototype with backend evidence, UI handoff assets, and a clear technical roadmap. The next phase should focus on native Firebase verification, optional Android AI verification, screenshot polish, and presentation refinement.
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
    style_doc(doc)
    add_title(doc, "EasyStudy Midterm Report", "Group 1 | Midterm checkpoint | 4229M + 4231 + 4213 project")
    doc.add_heading("Table of Contents", level=1)
    add_numbered(doc, REPORT_TOC)
    doc.add_heading("Group Members", level=1)
    add_table(doc, ["English name", "Chinese name", "Main contribution draft"], GROUP, [1.6, 1.2, 4.4])
    doc.add_heading("Executive Summary", level=1)
    doc.add_paragraph("EasyStudy is a React Native Expo + FastAPI prototype for public library study-room seat discovery and responsible seat handover. This midterm report records the current checkpoint: the Expo Go demo path is working, the main seat-handover workflow is implemented, and the project now has repeatable backend/mobile/design verification evidence. Native Firebase Google Sign-In and on-device AI verification are documented as next-stage work instead of being overclaimed as fully proven features.")
    doc.add_heading("Project Scope At Midterm", level=1)
    doc.add_paragraph("The midterm scope is to prove the product concept, core mobile workflow, backend API contract, UI direction, and rollback-safe technical boundaries. The project currently prioritizes a classroom-ready Expo Go demo because it can be repeated on the Android Studio emulator without requiring a custom native build or a real Google account during presentation.")
    doc.add_heading("Problem And Objectives", level=1)
    add_bullets(doc, [
        "Build a mobile-first study-room workflow that runs in Expo Go.",
        "Provide backend APIs for users, rooms, sessions, queues, reports, notifications, and handovers.",
        "Support Firebase Google Sign-In while keeping Expo Go fallback honest.",
        "Prototype local AI verification without forcing unsupported devices to fail.",
        "Produce UI/UX evidence, Figma handoff assets, and repeatable submission checks.",
    ])
    doc.add_heading("Implementation Progress Matrix", level=1)
    add_table(doc, ["Feature / optimization", "Status", "Evidence"], FEATURES, [1.8, 1.1, 4.4])
    doc.add_section(WD_SECTION.NEW_PAGE)
    doc.add_heading("System Design", level=1)
    add_bullets(doc, [
        "Mobile app: Expo React Native UI, room discovery, seat flows, profile, and reports.",
        "Backend API: FastAPI service for authentication, room data, seat sessions, releases, queues, handovers, reports, notifications, and admin demo seed/reset.",
        "Storage: local JSON for classroom demo; Firebase/Firestore boundary documented for configured deployment.",
        "Native integrations: Firebase Google Sign-In and Android local AI verification require native/development builds, not Expo Go.",
    ])
    doc.add_heading("Course Content Mapping", level=1)
    add_table(doc, ["Course", "Applied classroom concepts", "Evidence in project"], COURSE_MAPPING, [0.8, 2.6, 3.8])
    doc.add_heading("Testing And Evidence So Far", level=1)
    add_bullets(doc, [
        "`./scripts/verify-demo.sh` runs backend demo-flow tests, mobile TypeScript, design token validation, and preview-asset checks.",
        "`docs/submission-evidence-checklist.md` defines screenshot order and zip rules.",
        "`scripts/package-submission.sh` packages tracked files only and excludes secrets, dependency folders, local data, and generated caches.",
    ])
    doc.add_heading("Risks And Remaining Work", level=1)
    add_bullets(doc, [
        "Expo Go proves the product workflow but not real Firebase Google Sign-In.",
        "Real Google Sign-In needs native build, OAuth client ID, Android SHA fingerprints, and a real Google account.",
        "Android on-device AI verification is a feature-flagged prototype; iOS currently uses unsupported/fallback behavior.",
        "Figma MCP was blocked, so the fallback handoff is SVG + PNG + brand tokens + design brief.",
    ])
    doc.add_heading("Next Milestones", level=1)
    add_bullets(doc, [
        "Build a development or production Android build to test real Firebase Google Sign-In.",
        "Confirm Firebase project settings, OAuth client IDs, and SHA fingerprints with the project owner account.",
        "Expand the UI handoff into a real editable Figma file if Figma MCP or manual import becomes available.",
        "Decide whether the later submission should keep Expo Go as the main demo path or include a native Android build as additional evidence.",
        "Refine report screenshots and presentation flow after the software demo is frozen.",
    ])
    doc.add_heading("Conclusion", level=1)
    doc.add_paragraph("At midterm, EasyStudy has moved from concept into a working Expo Go prototype with backend evidence, UI handoff assets, and a clear technical roadmap. The next phase should focus on native Firebase verification, optional Android AI verification, screenshot polish, and presentation refinement.")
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
