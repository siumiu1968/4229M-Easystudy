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
    ("Expo Go demo path", "Complete", "npm run android launches Expo Go on Metro 8082; Android emulator uses 10.0.2.2:8016."),
    ("Local/demo login", "Complete", "Expo Go button uses local login so the main workflow is not blocked by native Google modules."),
    ("Demo seed", "Complete", "One-tap endpoint creates seat owner, queue student, releasing seat, queue state, and notifications."),
    ("Room discovery", "Complete", "Search, district/region filtering, sorting, favorite rooms, and live occupancy summary."),
    ("Seat registration", "Complete", "Seat map, selected seat, student verification waiver, and photo verification fallback."),
    ("Release and queue", "Complete", "Seat owner releases a seat; queue student joins, accepts, and confirms handover."),
    ("Screenshot-ready demo helper", "Complete", "POST /api/admin/demo-complete lets one emulator capture a completed handover profile without switching accounts."),
    ("Handover records", "Complete", "Profiles show completed handover records, successful claims, and shared-seat counts."),
    ("Availability report", "Complete", "Users can report low/medium/high occupancy and room cards reflect live report data."),
    ("Notifications", "Complete", "Release, queue, promotion, expiry, and handover notifications are modeled in the API."),
    ("Firebase Google Sign-In", "Configured boundary", "Firebase Auth flow is implemented, but real sign-in needs native build, OAuth client, SHA fingerprints, and a real Google account."),
    ("On-device AI verifier", "Prototype boundary", "Android AICore/Gemma-style verifier contract exists behind a feature flag; Expo Go returns unsupported and uses backend demo fallback."),
    ("Figma/UI handoff", "Complete fallback", "Figma MCP quota was blocked, so SVG import board, PNG preview, brand tokens, and design brief are provided."),
    ("Submission verification", "Complete", "./scripts/verify-demo.sh checks 4 backend flow tests, TypeScript, design tokens, and Figma preview asset."),
]


COURSE_MAPPING = [
    ("4229M", "SDLC, DFD/system boundaries, testing, version control, AI verification boundaries", "README, manual flow, Git commits, local verifier contract, backend tests, rollback-safe feature flag."),
    ("4231", "Mobile app + cloud/backend API, Firebase Auth, CRUD/data persistence, API validation", "React Native Expo app, FastAPI endpoints, local JSON/Firebase storage boundary, Firebase Google Sign-In configuration."),
    ("4213", "UX/UI design, usability, visual design system, prototype evidence, accessibility", "Figma import board, logo/color tokens, readable states, fallback login, screenshot checklist, mobile flows."),
]


SLIDE_SCRIPT = [
    ("1. Title", "Good morning. We are Group 1, and our project is EasyStudy, a mobile prototype for public library study-room seat discovery and seat handover."),
    ("2. Problem", "The problem is that students waste time walking to study rooms without knowing whether seats are available, and when someone leaves, there is no fair handover process."),
    ("3. Solution", "EasyStudy combines room discovery, private seat registration, release queues, handover confirmation, and availability reports into one mobile workflow."),
    ("4. User Journey", "The demo journey starts from Expo Go login, then room search, seat registration, release, queue acceptance, handover confirmation, and profile evidence."),
    ("5. System Architecture", "The mobile app talks to the FastAPI backend through the emulator route 10.0.2.2. The backend stores local JSON for demo and can switch to Firebase when credentials are configured."),
    ("6. Feature Completion", "For the classroom demo, the core product flow is complete: demo seed, room discovery, release queue, handover, profile, reports, and notifications."),
    ("7. Firebase Boundary", "Google Sign-In is implemented through Firebase Auth, but Expo Go cannot prove it because the native Google Sign-In module requires a development or production build."),
    ("8. AI Verification Boundary", "The local AI verifier is designed as a safe contract. Android can use AICore or Gemma-style local verification in a native build; Expo Go returns unsupported and falls back to backend demo verification."),
    ("9. UI/UX Design", "We redesigned the logo and light-mode UI with a modern blue-teal system, clear status colors, Figma-importable assets, and a readable mobile workflow."),
("10. Testing Evidence", "The verification script runs four backend tests, TypeScript checks, design token validation, and preview asset checks. The emulator screenshots now show translated queue status and a completed profile result."),
    ("11. Course Mapping", "The project combines 4229M planning and AI boundaries, 4231 mobile backend and Firebase work, and 4213 UI/UX prototype and usability evidence."),
    ("12. Close", "In conclusion, EasyStudy is ready for Expo Go demonstration and Figma/report presentation. Native Firebase and device AI remain honest future work, not overclaimed demo results."),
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


def save_markdown(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.strip() + "\n", encoding="utf-8")


def build_report_md() -> str:
    feature_rows = "\n".join(f"| {a} | {b} | {c} |" for a, b, c in FEATURES)
    course_rows = "\n".join(f"| {a} | {b} | {c} |" for a, b, c in COURSE_MAPPING)
    members = "\n".join(f"| {a} | {b} | {c} |" for a, b, c in GROUP)
    return f"""
# EasyStudy Final Report

## Group 1 Members

| English name | Chinese name | Main contribution draft |
| --- | --- | --- |
{members}

## Executive Summary

EasyStudy is a React Native Expo + FastAPI prototype for public library study-room seat discovery and responsible seat handover. The current submission focuses on an Expo Go classroom demo that can be repeated without depending on native Firebase or device AI availability. The app includes local/demo login, room discovery, seat registration, release queues, handover confirmation, availability reporting, notifications, profile evidence, a rollback-safe local AI verifier contract, and a Figma/UI handoff package.

## Problem And Objectives

Students often need study spaces during peak periods, but public study-room availability is uncertain. EasyStudy aims to reduce wasted search time and make seat handover fairer by letting a leaving student release a seat to a queue student while avoiding public exposure of exact occupied seats.

Project objectives:

- Build a mobile-first study-room workflow that can run in Expo Go.
- Provide a backend API for users, rooms, sessions, queues, reports, notifications, and handovers.
- Support a Firebase Google Sign-In path while keeping Expo Go fallback honest.
- Prototype local AI verification without forcing unsupported devices to fail.
- Produce UI/UX evidence, Figma handoff assets, and repeatable submission checks.

## Feature Completion Matrix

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

## Testing And Evidence

The project now includes `./scripts/verify-demo.sh`, which runs:

- backend demo-flow tests using FastAPI TestClient;
- mobile TypeScript compilation;
- design token JSON validation;
- Figma preview asset existence check.

The evidence checklist in `docs/submission-evidence-checklist.md` also defines the screenshot order and final zip rules, following the same approach used in previous lab submissions: live proof first, package second. Two current emulator screenshots are kept under `docs/screenshots/`: the release queue screen and the completed profile result.

## Limitations And Future Work

- Expo Go proves the main product workflow, but it does not prove real Firebase Google Sign-In.
- Real Google Sign-In requires native build, configured OAuth client ID, Android package `com.easystudy.app`, SHA-1/SHA-256 fingerprints, and a real Google account.
- Android on-device AI verification is a prototype contract. iOS currently returns `unsupported` and uses backend fallback.
- Figma MCP was blocked by Education plan limits, so the project provides an importable SVG board, PNG preview, design brief, and brand tokens as a rollback-safe handoff.

## Conclusion

EasyStudy is ready for an Expo Go classroom demo and project presentation. The product flow is complete enough to show the core user journey and backend interaction, while the report and evidence package clearly separate proven demo functionality from native-build future work.
"""


def build_script_md() -> str:
    rows = "\n".join(f"## {title}\n\n{script}" for title, script in SLIDE_SCRIPT)
    return f"""
# EasyStudy Presentation Script

Use this as the speaking script for the final presentation. The full deck is `deliverables/EasyStudy_Group1_Presentation.pptx`.

{rows}

## Timing Guide

- Target length: 6 to 8 minutes.
- Suggested split: around 30 to 40 seconds per slide.
- If time is short, skip slide 7 details and keep the Firebase boundary to one sentence.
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

{name} contributed to {role}. Their work supported the final Expo Go demo, report evidence, and presentation package.

## Suggested Scores

| Criteria | Suggested score | Notes |
| --- | --- | --- |
| Attendance and communication | 4/5 | Participated in project coordination and follow-up. |
| Technical / design contribution | 4/5 | Helped complete the assigned area and integrate with the project flow. |
| Documentation and evidence | 4/5 | Supported final report, testing, or demo evidence preparation. |
| Teamwork and reliability | 4/5 | Contributed to a shared deliverable and responded to project needs. |
| Overall contribution | 4/5 | Solid contribution; final wording should be adjusted by the team if needed. |

## Written Comment

{name} made a meaningful contribution to the EasyStudy group project. The work helped connect the mobile app, backend workflow, UI/UX evidence, and final presentation materials. The member showed teamwork by supporting the group objective and helping prepare a project that can be demonstrated through Expo Go and explained honestly in the report.
"""


def build_report_docx(path: Path) -> None:
    doc = Document()
    style_doc(doc)
    add_title(doc, "EasyStudy Final Report", "Group 1 | 4229M + 4231 + 4213 project")
    doc.add_heading("Group Members", level=1)
    add_table(doc, ["English name", "Chinese name", "Main contribution draft"], GROUP, [1.6, 1.2, 4.4])
    doc.add_heading("Executive Summary", level=1)
    doc.add_paragraph("EasyStudy is a React Native Expo + FastAPI prototype for public library study-room seat discovery and responsible seat handover. The current submission focuses on an Expo Go classroom demo that can be repeated without depending on native Firebase or device AI availability.")
    doc.add_heading("Problem And Objectives", level=1)
    add_bullets(doc, [
        "Build a mobile-first study-room workflow that runs in Expo Go.",
        "Provide backend APIs for users, rooms, sessions, queues, reports, notifications, and handovers.",
        "Support Firebase Google Sign-In while keeping Expo Go fallback honest.",
        "Prototype local AI verification without forcing unsupported devices to fail.",
        "Produce UI/UX evidence, Figma handoff assets, and repeatable submission checks.",
    ])
    doc.add_heading("Feature Completion Matrix", level=1)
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
    doc.add_heading("Testing And Evidence", level=1)
    add_bullets(doc, [
        "`./scripts/verify-demo.sh` runs backend demo-flow tests, mobile TypeScript, design token validation, and preview-asset checks.",
        "`docs/submission-evidence-checklist.md` defines screenshot order and final zip rules.",
        "`scripts/package-submission.sh` packages tracked files only and excludes secrets, dependency folders, local data, and generated caches.",
    ])
    doc.add_heading("Limitations And Future Work", level=1)
    add_bullets(doc, [
        "Expo Go proves the product workflow but not real Firebase Google Sign-In.",
        "Real Google Sign-In needs native build, OAuth client ID, Android SHA fingerprints, and a real Google account.",
        "Android on-device AI verification is a feature-flagged prototype; iOS currently uses unsupported/fallback behavior.",
        "Figma MCP was blocked, so the fallback handoff is SVG + PNG + brand tokens + design brief.",
    ])
    doc.add_heading("Conclusion", level=1)
    doc.add_paragraph("EasyStudy is ready for an Expo Go classroom demo and final project presentation. The report clearly separates proven demo functionality from native-build future work.")
    doc.save(path)


def build_script_docx(path: Path) -> None:
    doc = Document()
    style_doc(doc)
    add_title(doc, "EasyStudy Presentation Script", "Speaker notes for Group 1 final presentation")
    for title, script in SLIDE_SCRIPT:
        doc.add_heading(title, level=1)
        doc.add_paragraph(script)
    doc.add_heading("Timing Guide", level=1)
    add_bullets(doc, ["Target length: 6 to 8 minutes.", "Suggested split: around 30 to 40 seconds per slide.", "If time is short, shorten the Firebase and AI boundary slides."])
    doc.save(path)


def build_peer_docx(path: Path, name: str, zh: str, role: str) -> None:
    doc = Document()
    style_doc(doc)
    add_title(doc, f"Peer Review Draft - {name}", f"{zh} | EasyStudy Group 1")
    doc.add_heading("Reviewee", level=1)
    add_bullets(doc, [f"Name: {name} / {zh}", "Project: EasyStudy", "Group: 1"])
    doc.add_heading("Contribution Summary", level=1)
    doc.add_paragraph(f"{name} contributed to {role}. Their work supported the final Expo Go demo, report evidence, and presentation package.")
    doc.add_heading("Suggested Scores", level=1)
    add_table(
        doc,
        ["Criteria", "Score", "Notes"],
        [
            ("Attendance and communication", "4/5", "Participated in project coordination and follow-up."),
            ("Technical / design contribution", "4/5", "Helped complete the assigned area and integrate with the project flow."),
            ("Documentation and evidence", "4/5", "Supported final report, testing, or demo evidence preparation."),
            ("Teamwork and reliability", "4/5", "Contributed to a shared deliverable and responded to project needs."),
            ("Overall contribution", "4/5", "Solid contribution; final wording should be adjusted by the team if needed."),
        ],
        [2.0, 0.8, 4.5],
    )
    doc.add_heading("Written Comment", level=1)
    doc.add_paragraph(f"{name} made a meaningful contribution to the EasyStudy group project. The work helped connect the mobile app, backend workflow, UI/UX evidence, and final presentation materials. The member showed teamwork by supporting the group objective and helping prepare a project that can be demonstrated through Expo Go and explained honestly in the report.")
    doc.save(path)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    PEER_DIR.mkdir(parents=True, exist_ok=True)
    save_markdown(OUT / "EasyStudy_Final_Report.md", build_report_md())
    save_markdown(OUT / "EasyStudy_Presentation_Script.md", build_script_md())
    for name, zh, role in GROUP:
        slug = name.lower().replace(" ", "_")
        save_markdown(PEER_DIR / f"Peer_Review_{slug}.md", build_peer_md(name, zh, role))
    build_report_docx(OUT / "EasyStudy_Final_Report.docx")
    build_script_docx(OUT / "EasyStudy_Presentation_Script.docx")
    for name, zh, role in GROUP:
        slug = name.lower().replace(" ", "_")
        build_peer_docx(PEER_DIR / f"Peer_Review_{slug}.docx", name, zh, role)
    print(f"Generated coursework docs in {OUT}")


if __name__ == "__main__":
    main()
