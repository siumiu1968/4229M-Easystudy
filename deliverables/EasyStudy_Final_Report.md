# EasyStudy Final Report

Canonical DOCX: `deliverables/EasyStudy_Final_Report.docx`

Required sections included:

1. Abstract
2. Introduction
3. Functional Requirements
4. Problem Analysis
5. Detailed Design
6. Test Plan and Test Results
7. Critical Evaluation
8. Initial Project Plan vs Final Project Plan
9. References
10. Appendices

Boundary wording: Aulama ID email/password is the current user-facing sign-in route. Google/Firebase remains a native account-flow boundary until token exchange is completed; Android local AI verifier is callable but AICore unsupported on emulator. Shared app data is handled by the FastAPI backend with MySQL persistence rather than Firebase/Firestore.

Current diagrams: regenerated architecture, ERD, DFD Context, DFD Level 0, auth flow, seat handover flow, verification/admin flow, and UI journey are stored under `docs/current-diagrams/` and replace the older Visual Paradigm exports.

Course integration added: ITP4213 UI/UX design content, ITP4231 mobile cloud/API worksheets, and ITP4229M project/AI/testing materials are mapped into the final report, guides, PPT, and script.
