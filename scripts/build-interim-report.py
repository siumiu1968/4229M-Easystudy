#!/usr/bin/env python3
from __future__ import annotations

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
DOCX_OUT = OUT / "EasyStudy_Interim_Report.docx"
MD_OUT = OUT / "EasyStudy_Interim_Report.md"

SCHOOL_LOGO = OUT / "assets" / "hkiit-logo.png"
DIAGRAMS = ROOT / "docs" / "diagrams"
VP_EXPORTS = ROOT / "docs" / "visual-paradigm" / "exports"
SCREENSHOTS = ROOT / "docs" / "screenshots"


GROUP_CONTACTS = [
    ("Leader", "250345400", "AU Chun Ngai", "歐駿毅", "51789601", "250345400@stu.vtc.edu.hk"),
    ("Member", "250047027", "OU Qixi", "歐啟熙", "56423298", "250047027@stu.vtc.edu.hk"),
    ("Member", "250103331", "CHAN Chun Hei", "陳俊熹", "91096812", "250103331@stu.vtc.edu.hk"),
    ("Member", "250235930", "LAU Wai Shing", "劉煒承", "55899269", "250235930@stu.vtc.edu.hk"),
]

CONTENTS = [
    ("Abstract", 3),
    ("Introduction", 3),
    ("Requirements", 4),
    ("Documentation for Problem Analysis", 5),
    ("Documentation for Detailed Design", 14),
    ("Critical Evaluation", 16),
    ("Detailed Project Plan", 17),
    ("References", 18),
    ("Appendices", 19),
]


def rgb(hex_color: str) -> RGBColor:
    return RGBColor.from_string(hex_color.replace("#", ""))


def set_run_font(run, *, size: float = 11, bold: bool = False, color: str = "1F2937", italic: bool = False) -> None:
    run.font.name = "Calibri"
    run._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    run._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = rgb(color)


def set_cell_shading(cell, fill: str) -> None:
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), fill.replace("#", ""))
    cell._tc.get_or_add_tcPr().append(shading)


def set_cell_width(cell, width_in: float) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_w = tc_pr.first_child_found_in("w:tcW")
    if tc_w is None:
        tc_w = OxmlElement("w:tcW")
        tc_pr.append(tc_w)
    tc_w.set(qn("w:w"), str(int(width_in * 1440)))
    tc_w.set(qn("w:type"), "dxa")
    cell.width = Inches(width_in)


def style_document(doc: Document) -> None:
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
    normal.font.color.rgb = rgb("1F2937")
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.10

    heading_specs = {
        "Heading 1": (16, "2E74B5", 16, 8),
        "Heading 2": (13, "2E74B5", 12, 6),
        "Heading 3": (12, "1F4D78", 8, 4),
    }
    for style_name, (size, color, before, after) in heading_specs.items():
        style = styles[style_name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = rgb(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    for style_name in ["List Bullet", "List Number"]:
        style = styles[style_name]
        style.font.name = "Calibri"
        style.font.size = Pt(11)
        style.paragraph_format.space_after = Pt(4)
        style.paragraph_format.line_spacing = 1.167

    footer = section.footer.paragraphs[0]
    footer.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), WD_TAB_ALIGNMENT.RIGHT)
    set_run_font(footer.add_run("EasyStudy Interim Report"), size=9.5, color="667085")
    set_run_font(footer.add_run("\tPage "), size=9.5, color="667085")
    add_page_field(footer.add_run())


def add_page_field(run) -> None:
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


def add_page_break(doc: Document) -> None:
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)


def add_paragraph(doc: Document, text: str, *, bold_prefix: str | None = None) -> None:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    if bold_prefix and text.startswith(bold_prefix):
        run = p.add_run(bold_prefix)
        set_run_font(run, bold=True)
        run = p.add_run(text[len(bold_prefix):])
        set_run_font(run)
    else:
        set_run_font(p.add_run(text))


def add_bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        set_run_font(p.add_run(item))


def add_numbered(doc: Document, items: list[str]) -> None:
    for item in items:
        p = doc.add_paragraph(style="List Number")
        set_run_font(p.add_run(item))


def add_table(doc: Document, headers: list[str], rows: list[tuple[str, ...]], widths: list[float]) -> None:
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    table.autofit = False
    for i, header in enumerate(headers):
        cell = table.rows[0].cells[i]
        set_cell_width(cell, widths[i])
        set_cell_shading(cell, "E8EEF5")
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_run_font(p.add_run(header), size=10, bold=True, color="1F4D78")
    for row in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row):
            cell = cells[i]
            set_cell_width(cell, widths[i])
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            set_run_font(p.add_run(value), size=9.5)
    doc.add_paragraph()


def add_figure(doc: Document, image_path: Path, caption: str, *, width: float = 6.0) -> None:
    if not image_path.exists():
        p = doc.add_paragraph()
        set_run_font(p.add_run(f"[Missing figure: {image_path.relative_to(ROOT)}]"), color="9B1C1C", italic=True)
        return
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next = True
    p.add_run().add_picture(str(image_path), width=Inches(width))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_after = Pt(10)
    set_run_font(cap.add_run(caption), size=9.5, color="667085", italic=True)


def add_phone_screenshot_row(doc: Document, figures: list[tuple[Path, str]]) -> None:
    table = doc.add_table(rows=2, cols=len(figures))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for col, (path, caption) in enumerate(figures):
        img_cell = table.rows[0].cells[col]
        cap_cell = table.rows[1].cells[col]
        set_cell_width(img_cell, 2.05)
        set_cell_width(cap_cell, 2.05)
        img_cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        cap_cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        p = img_cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        if path.exists():
            p.add_run().add_picture(str(path), width=Inches(1.85))
        else:
            set_run_font(p.add_run("Missing image"), size=9.5, color="9B1C1C")
        p = cap_cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_run_font(p.add_run(caption), size=8.5, color="667085", italic=True)
    doc.add_paragraph()


def add_cover(doc: Document) -> None:
    if SCHOOL_LOGO.exists():
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(18)
        p.add_run().add_picture(str(SCHOOL_LOGO), width=Inches(2.0))

    for text, size, bold, after in [
        ("Hong Kong Institute of Information Technology", 18, True, 2),
        ("at Hong Kong Institute of Vocational Education (Sha Tin)", 13, False, 18),
        ("IT114118 AI and Mobile Applications Development", 12, False, 2),
        ("ITP4229M / ITP4231 / ITP4213 Integrated Group Project", 12, False, 20),
        ("Project Title: EasyStudy", 14, True, 8),
        ("Interim Report", 26, True, 18),
        ("Academic Year: 2026", 12, False, 16),
    ]:
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(after)
        set_run_font(p.add_run(text), size=size, bold=bold, color="0B4F82" if bold else "1F2937")

    add_table(
        doc,
        ["Role", "Student ID", "Name", "Chinese Name", "Phone", "Email"],
        GROUP_CONTACTS,
        [0.75, 0.95, 1.25, 0.9, 0.8, 1.85],
    )

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(8)
    set_run_font(p.add_run("Submission date: 5 June 2026"), size=11, bold=True)
    add_page_break(doc)


def add_toc(doc: Document) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(16)
    set_run_font(p.add_run("Table of Contents"), size=18, bold=True, color="0B4F82")
    for i, (title, page) in enumerate(CONTENTS, start=1):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.15)
        p.paragraph_format.space_after = Pt(5)
        p.paragraph_format.tab_stops.add_tab_stop(Inches(6.35), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
        set_run_font(p.add_run(f"{i}. {title}"), size=11.5)
        set_run_font(p.add_run(f"\t{page}"), size=11.5)
    add_page_break(doc)


def add_abstract(doc: Document) -> None:
    doc.add_heading("1. Abstract", level=1)
    add_paragraph(
        doc,
        "EasyStudy is a mobile application prototype that helps students find public-library study rooms, "
        "understand occupancy before travelling, and complete a more orderly seat handover when a seated user is leaving. "
        "The project is shared across 4229M, 4231, and 4213, so the interim work combines system analysis, mobile/backend implementation, "
        "and UI/UX evidence rather than treating the app as a single-course exercise.",
    )
    add_paragraph(
        doc,
        "This interim report updates the initial report according to the current app. The project has moved beyond a simple availability idea: "
        "it now includes Firebase Google Sign-In integration boundaries, study-room discovery, favourite study rooms, "
        "student-card verification, seat-photo verification waiver, release queues, queue acceptance, handover confirmation, notification records, "
        "profile evidence, English/Traditional Chinese settings, and an Android local-verifier contract that can be rolled back safely.",
    )
    add_paragraph(
        doc,
        "The report also records what is not yet claimed as complete. Real Google Sign-In requires a native development or production build with the Firebase OAuth clients and SHA fingerprints configured. "
        "The Android on-device AI verifier is intentionally treated as an Android-native boundary, while Expo Go and unsupported devices fall back safely instead of breaking the core demo.",
    )


def add_introduction(doc: Document) -> None:
    doc.add_heading("2. Introduction", level=1)
    add_paragraph(
        doc,
        "Students often depend on public library study rooms during examination periods, after school, or between classes. "
        "The practical difficulty is that a student normally has to arrive first before knowing whether a usable seat is available. "
        "If another student is leaving, there is no structured handover channel, and the seat may be taken randomly rather than through a clear queue.",
    )
    add_paragraph(
        doc,
        "EasyStudy addresses this information gap with a mobile workflow. Students can search study rooms, check app-reported occupancy, register a current seat privately, release a seat with an expected leaving time, join or accept a queue, and confirm the handover. "
        "Verified students can receive a more trusted experience because student-card verification waives later seat-photo checks and supports earlier release visibility for favourite study rooms.",
    )
    add_paragraph(doc, "This interim report is organised as follows:")
    add_bullets(
        doc,
        [
            "Requirements defines the updated scope, functions, and data handled by the system.",
            "Problem Analysis provides the ERD and Data Flow Diagrams required for the midterm submission.",
            "Detailed Design explains the data design, software/hardware architecture, and UI design decisions.",
            "Critical Evaluation identifies blockers, schedule changes, limitations, and the suggested progression route.",
            "Detailed Project Plan summarises completed work and remaining tasks until final submission.",
            "References and Appendices provide source links, screenshots, testing evidence, and group information.",
        ],
    )


def add_requirements(doc: Document) -> None:
    doc.add_heading("3. Requirements", level=1)
    doc.add_heading("3.1 Scope of the Proposed System", level=2)
    add_paragraph(
        doc,
        "The proposed system is an assistive study-room discovery and handover app. It is not an official reservation platform and does not replace LCSD/HKPL admission-card or on-site rules. "
        "The current scope is a classroom-ready prototype running through Expo Go on the Android Studio emulator, connected to a local FastAPI backend and local JSON storage. "
        "The design keeps Firebase Auth/Firestore and Android on-device AI verification as clear deployment boundaries.",
    )
    add_table(
        doc,
        ["Area", "Included in Current Scope", "Out of Scope at Midterm"],
        [
            ("Study-room discovery", "Search, district/region filter, sort by occupancy, favourite study rooms, English/Traditional Chinese labels.", "Official live seat sensor data and official booking replacement."),
            ("Seat handover", "Private seat registration, release offer, queue entry, active claim, accept/cancel, both-side confirmation, completed profile record.", "Physical enforcement that prevents a non-app user from taking a seat."),
            ("Verification", "Student-card verification, seat-photo verification fallback, Android local-verifier interface, rollback-safe unsupported mode.", "Full production-grade identity proof or anti-fraud system."),
            ("Authentication", "Firebase Google Sign-In code boundary prepared for a native Android build.", "Real Firebase Google Sign-In without a native build."),
        ],
        [1.2, 2.7, 2.45],
    )
    doc.add_heading("3.2 Functions Provided", level=2)
    add_table(
        doc,
        ["Function", "Current Completion", "Notes"],
        [
            ("Firebase Google Sign-In", "Boundary implemented", "Requires native Android build and Firebase/Google OAuth configuration before live proof."),
            ("Study-room discovery", "Implemented", "Search, filter, sort, card summaries, and favourite study rooms are available."),
            ("Language settings", "Implemented", "Language switching is in Settings and supports Traditional Chinese and English."),
            ("Student-card verification", "Implemented", "Verified student status is stored in profile and enables seat-photo waiver."),
            ("Seat registration", "Implemented", "User selects a private seat and uploads verification if not already student verified."),
            ("Release queue", "Implemented", "Seat owner releases; queue student sees the release, accepts, cancels, or confirms."),
            ("Handover record", "Implemented", "Completed handover updates current seat, successful claim count, and record history."),
            ("Notifications", "Implemented", "Release/queue/handover notices are stored and shown in-app."),
            ("Android local verifier", "Prototype boundary", "Native module and feature flag exist; Expo Go safely returns unsupported."),
        ],
        [1.7, 1.35, 3.4],
    )
    doc.add_heading("3.3 Data Processed by the System", level=2)
    add_table(
        doc,
        ["Data Entity", "Main Fields", "Purpose"],
        [
            ("User", "user_id, display_name, email, student_id, trust_score, verification state", "Authentication, profile, reporting, and handover responsibility."),
            ("StudyRoom", "room_id, name, district, address, capacity, favourite state", "Searchable public study-room catalogue."),
            ("SeatSession", "session_id, room_id, seat_number, user_id, verification_status", "Private current-seat registration and occupancy calculation."),
            ("ReleaseOffer", "release_id, session_id, expected_release_at, status, priority_until", "Public signal that a seat will be released."),
            ("QueueEntry", "queue_id, release_id, user_id, position, status", "Fair queue order and active claim state."),
            ("Handover", "handover_id, queue_id, confirmed_at, result", "Evidence that the owner and queue student completed the handover."),
            ("Notification", "notification_id, user_id, type, body, read_state", "Alerts for favourite study-room releases and handover events."),
            ("AvailabilityReport", "report_id, room_id, user_id, level, timestamp", "Crowd-level study-room occupancy evidence."),
        ],
        [1.35, 2.55, 2.55],
    )


def add_problem_analysis(doc: Document) -> None:
    doc.add_heading("4. Documentation for Problem Analysis", level=1)
    add_paragraph(
        doc,
        "The analysis model separates student users, public study rooms, seat sessions, releases, queue entries, handovers, notifications, and availability reports. "
        "This separation is important because exact seat ownership is private while queue and handover state must be visible enough for a fair workflow.",
    )
    add_figure(doc, VP_EXPORTS / "easystudy-erd-final.png", "Figure 1. Entity Relationship Diagram for the EasyStudy data model.", width=6.2)
    add_figure(doc, VP_EXPORTS / "easystudy-dfd-context-vp-final.png", "Figure 2. Data Flow Diagram: Context diagram exported from Visual Paradigm Online.", width=6.2)
    add_figure(doc, VP_EXPORTS / "easystudy-dfd-level0-vp-final.png", "Figure 3. Data Flow Diagram: Level 0 diagram exported from Visual Paradigm Online.", width=6.15)
    add_paragraph(
        doc,
        "The Level 1 diagrams below decompose the major Level 0 processes: authentication, study-room search, seat registration, release queue management, handover confirmation, and availability reporting.",
    )
    add_page_break(doc)
    add_figure(doc, VP_EXPORTS / "easystudy-dfd-level1-authentication-vp-final.png", "Figure 4. Data Flow Diagram: Level 1 authentication workflow exported from Visual Paradigm Online.", width=6.45)
    add_page_break(doc)
    add_figure(doc, VP_EXPORTS / "easystudy-dfd-level1-search-rooms-vp-final.png", "Figure 5. Data Flow Diagram: Level 1 study-room search workflow exported from Visual Paradigm Online.", width=6.45)
    add_page_break(doc)
    add_figure(doc, VP_EXPORTS / "easystudy-dfd-level1-seat-registration-vp-final.png", "Figure 6. Data Flow Diagram: Level 1 seat registration workflow exported from Visual Paradigm Online.", width=6.45)
    add_page_break(doc)
    add_figure(doc, VP_EXPORTS / "easystudy-dfd-level1-release-queue-vp-final.png", "Figure 7. Data Flow Diagram: Level 1 release and queue workflow exported from Visual Paradigm Online.", width=6.45)
    add_page_break(doc)
    add_figure(doc, VP_EXPORTS / "easystudy-dfd-level1-handover-vp-final.png", "Figure 8. Data Flow Diagram: Level 1 handover workflow exported from Visual Paradigm Online.", width=6.45)
    add_page_break(doc)
    add_figure(doc, VP_EXPORTS / "easystudy-dfd-level1-availability-report-vp-final.png", "Figure 9. Data Flow Diagram: Level 1 availability report workflow exported from Visual Paradigm Online.", width=6.45)
    add_page_break(doc)


def add_detailed_design(doc: Document) -> None:
    doc.add_heading("5. Documentation for Detailed Design", level=1)
    doc.add_heading("5.1 Data Design", level=2)
    add_paragraph(
        doc,
        "The interim prototype uses local JSON storage through the backend so the classroom demo can be reproduced and rolled back quickly. "
        "The same domain objects are designed to fit Firestore collections later: users, studyRooms, seatSessions, releases, queueEntries, handovers, notifications, and availabilityReports. "
        "This keeps the persistence boundary simple while still proving the mobile workflow.",
    )
    add_bullets(
        doc,
        [
            "SeatSession is private to the user and backend; other users only see calculated occupancy or an available release.",
            "ReleaseOffer exposes expected release time and queue state without revealing exact seat details before acceptance.",
            "QueueEntry controls fairness by giving one active claim right at a time.",
            "VerificationResult records whether student-card or seat-photo verification is verified, waived, pending, unsupported, or rejected.",
        ],
    )
    doc.add_heading("5.2 Software and Hardware Architectural Design", level=2)
    add_table(
        doc,
        ["Layer", "Technology", "Current Role"],
        [
            ("Mobile app", "React Native, Expo Go, TypeScript", "Main user interface, settings, study-room search, seat registration, release queue, and profile evidence."),
            ("Backend API", "FastAPI on 127.0.0.1:8016", "Authentication bridge, room data, queue rules, demo seed, handover completion, and local storage access."),
            ("Storage", "Local JSON now; Firestore boundary later", "Reproducible classroom state with a future cloud deployment path."),
            ("Authentication", "Firebase Auth / Google Sign-In boundary", "Real Google sign-in requires a native build and Firebase OAuth setup."),
            ("AI verification", "Android native module boundary", "Feature-flagged local verifier can connect to Android AICore/Gemma; unsupported devices fall back safely."),
            ("Hardware", "Android Studio emulator / Android phone", "Android emulator is used for current proof; iOS support is future work for a different verifier path."),
        ],
        [1.2, 2.0, 3.25],
    )
    doc.add_heading("5.3 User Interface Design", level=2)
    add_paragraph(
        doc,
        "The UI was adjusted for a clearer light-mode experience: the palette uses library blue, teal accents, white surfaces, and readable grey text instead of the earlier weak light-mode colour mix. "
        "The language switch was also moved into Settings so the login screen stays focused on authentication and demo entry.",
    )
    add_phone_screenshot_row(
        doc,
        [
            (SCREENSHOTS / "00-auth-settings.png", "Figure 10. Login screen with Settings entry."),
            (SCREENSHOTS / "01-home-current.png", "Figure 11. English study-room discovery screen."),
            (SCREENSHOTS / "08-settings-language.png", "Figure 12. Settings screen for language and appearance."),
        ],
    )
    add_phone_screenshot_row(
        doc,
        [
            (SCREENSHOTS / "05-release-queue.png", "Figure 13. English release queue and active claim."),
            (SCREENSHOTS / "07-profile-result.png", "Figure 14. Completed handover profile record."),
        ],
    )


def add_critical_evaluation(doc: Document) -> None:
    doc.add_heading("6. Critical Evaluation", level=1)
    doc.add_heading("6.1 Problems and Difficulties Encountered", level=2)
    add_bullets(
        doc,
        [
            "Firebase Google Sign-In cannot be fully proven in the standard classroom runtime because the Google Sign-In package is a native module. The interim report therefore treats Google sign-in as a native-build boundary.",
            "Android local AI verification is device and build dependent. Expo Go cannot load the custom verifier module, so the app must return unsupported and continue with the main workflow.",
            "The first language toggle position was visually weak because it appeared as a direct login-page control. It has been moved into Settings to match normal mobile app structure.",
            "DFD redrawing in Visual Paradigm Online took extra manual work. The context, Level 0, and Level 1 VP exports have now been inserted into the report; the editable VP project/source should still be kept for final submission evidence.",
            "Student-card verification improves trust but is still a prototype. It does not connect to an official student identity database.",
        ],
    )
    doc.add_heading("6.2 Changes Since the Initial Report", level=2)
    add_table(
        doc,
        ["Area", "Initial Direction", "Current Midterm Update"],
        [
            ("Core idea", "General study-room availability support.", "Study-room discovery plus seat registration, release queue, queue acceptance, and handover record."),
            ("Verification", "AI seat-photo verification concept.", "Student-card verification added; verified students can waive later seat-photo checks."),
            ("Login", "Google/Firebase planned.", "Firebase boundary exists, but native-build proof remains pending because Google Sign-In requires native OAuth configuration."),
            ("UI", "Early visual prototype.", "New logo, improved light/dark palette, bottom Settings tab, language and appearance settings."),
            ("AI", "Local mobile AI explored.", "Android-native local verifier boundary with rollback-safe unsupported path; iOS deferred."),
            ("Documentation", "Initial background report.", "Updated interim report with ERD, DFDs, detailed design, current screenshots, evaluation, and plan."),
        ],
        [1.1, 2.2, 3.15],
    )
    doc.add_heading("6.3 Limitations and Progression Route", level=2)
    add_bullets(
        doc,
        [
            "The prototype cannot guarantee physical seat ownership in a real public study room.",
            "Live official HKPL availability data is not integrated; current room data is catalogue/demo based.",
            "Real Firebase Google Sign-In still needs a native Android build, OAuth client verification, SHA-1/SHA-256 fingerprints, and a signed package.",
            "Android AICore/Gemma verification should be tested on a supported physical Android device before it is claimed as production-ready.",
            "iOS support should not reuse the Android AICore assumption; a separate iOS local model or server-assisted verifier route is required.",
        ],
    )


def add_project_plan(doc: Document) -> None:
    doc.add_heading("7. Detailed Project Plan", level=1)
    add_table(
        doc,
        ["Period", "Work Package", "Status", "Evidence / Next Action"],
        [
            ("Feb - Mar 2026", "Problem study, initial report, public study-room background, first requirement scope.", "Completed", "Initial report material preserved and updated in this interim report."),
            ("Apr 2026", "Backend data model, room catalogue, user/session/release/queue API.", "Completed", "FastAPI backend and demo flow tests."),
            ("May 2026", "React Native Expo app, UI redesign, study-room search, seat workflow.", "Completed", "Android emulator screenshots and TypeScript check."),
            ("Late May 2026", "Student-card verification, seat-photo waiver, favourite study rooms, notification records.", "Completed", "Current app profile and release queue screenshots."),
            ("Early Jun 2026", "Firebase configuration, Android local verifier boundary, rollback-safe Expo Go behaviour.", "Partly completed", "Code boundary exists; native proof remains pending."),
            ("Jun 2026", "Visual Paradigm diagrams, midterm report, PPT, presentation script, peer-review drafts.", "In progress", "Final VP diagram exports are inserted; this new report plus generated presentation files are in deliverables/."),
            ("Jun - Jul 2026", "Native Firebase sign-in proof, Android verifier proof, final UAT, final report and final presentation.", "Remaining", "Build development APK, test on real Android where possible, update final screenshots."),
        ],
        [1.0, 2.2, 1.0, 2.25],
    )
    doc.add_heading("7.1 Immediate Next Tasks", level=2)
    add_numbered(
        doc,
        [
            "Keep the Visual Paradigm source/project file with the final context, Level 0, and Level 1 diagrams for editable evidence.",
            "Create an Android development build to verify Firebase Google Sign-In outside Expo Go.",
            "Run the Android local verifier on a supported Android device or explicitly document the unsupported-device fallback.",
            "Complete final UAT with at least two accounts to prove owner and queue-student actions separately.",
            "Update final report, PPT, and screenshots after the software is frozen.",
        ],
    )


def add_references(doc: Document) -> None:
    doc.add_heading("8. References", level=1)
    refs = [
        "Hong Kong Public Libraries. (2026). Notes on Application for Students' Study Room Admission Card. https://www.hkpl.gov.hk/mobile/en/library-notices/locat_hour_loh_ssroh2026_ocrdg8ihpdtkk6llrj0dthdop.html",
        "The Government of the Hong Kong SAR. (2003). LCQ18: Study room facilities. https://www.info.gov.hk/gia/general/200303/12/0312134.htm",
        "The Government of the Hong Kong SAR. (2024). LCQ5: Public library services. https://www.info.gov.hk/gia/general/202402/28/P2024022800220.htm",
        "HK01. (2023). DSE: 221 free study rooms across Hong Kong. https://www.hk01.com/",
        "Android Developers Blog. Gemma 4: The new standard for local agentic intelligence on Android. https://developer.android.com/blog/posts/gemma-4-the-new-standard-for-local-agentic-intelligence-on-android",
        "Firebase Documentation. Authenticate with Google on Android. https://firebase.google.com/docs/auth/android/google-signin",
        "Expo Documentation. Expo Go and development builds. https://docs.expo.dev/develop/development-builds/introduction/",
        "FastAPI Documentation. https://fastapi.tiangolo.com/",
    ]
    for ref in refs:
        p = doc.add_paragraph(style="List Number")
        set_run_font(p.add_run(ref), size=10.5)


def add_appendices(doc: Document) -> None:
    doc.add_heading("9. Appendices", level=1)
    doc.add_heading("Appendix A: Current App Screenshots", level=2)
    add_paragraph(
        doc,
        "The screenshots in this report were retaken from the Android Studio emulator using the English UI after the Settings-based language switch was implemented.",
    )
    doc.add_heading("Appendix B: Verification Commands", level=2)
    add_table(
        doc,
        ["Check", "Command / Evidence"],
        [
            ("Mobile TypeScript", "cd mobile && ./node_modules/.bin/tsc --noEmit"),
            ("Backend demo flow", "./scripts/verify-demo.sh or backend pytest flow tests"),
            ("Expo Go emulator", "npm run android, using exp://10.0.2.2:8082 and API http://10.0.2.2:8016/api"),
            ("Demo seed", "POST /api/admin/demo-seed"),
            ("Demo completion", "POST /api/admin/demo-complete or the in-app demo screenshot helper"),
        ],
        [1.5, 4.95],
    )
    doc.add_heading("Appendix C: Group Contribution Summary", level=2)
    add_paragraph(
        doc,
        "AU Chun Ngai / 歐駿毅 focused on Firebase/auth coordination, backend review, and demo verification support. "
        "OU Qixi / 歐啟熙 handled integration, Expo Go workflow, UI/logo polish, documentation, and GitHub packaging. "
        "CHAN Chun Hei / 陳俊熹 supported API/data-flow testing, handover workflow checks, and report evidence. "
        "LAU Wai Shing / 劉煒承 supported UI/UX review, usability evidence, presentation, and peer-review preparation.",
    )


def build_markdown_summary() -> None:
    lines = [
        "# EasyStudy Interim Report",
        "",
        "Canonical DOCX: `deliverables/EasyStudy_Interim_Report.docx`",
        "",
        "This new interim report follows the required midterm sections:",
        "",
    ]
    lines += [f"{i}. {title}" for i, (title, _) in enumerate(CONTENTS, start=1)]
    lines += [
        "",
        "Updated midterm content includes student-card verification, favourite study rooms, Settings-based language switching, Firebase Google Sign-In native-build boundary, Android local verifier boundary, and current English emulator screenshots.",
        "",
    ]
    MD_OUT.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    doc = Document()
    style_document(doc)
    add_cover(doc)
    add_toc(doc)
    add_abstract(doc)
    add_introduction(doc)
    add_requirements(doc)
    add_problem_analysis(doc)
    add_detailed_design(doc)
    add_critical_evaluation(doc)
    add_project_plan(doc)
    add_references(doc)
    add_appendices(doc)
    doc.save(DOCX_OUT)
    build_markdown_summary()
    print(DOCX_OUT)


if __name__ == "__main__":
    main()
