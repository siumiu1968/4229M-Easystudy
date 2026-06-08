# EasyStudy Coursework Deliverables

This folder contains the editable submission materials for Group 1.

## Main files

- `EasyStudy_Interim_Report.docx`: canonical editable interim/midterm report for this submission, built as a new file using the required interim-report section list and current app evidence.
- `EasyStudy_Interim_Report.md`: short companion note for GitHub readers; the DOCX is the submission source of truth.
- `EasyStudy_Midterm_Report.docx`: previous generated report kept for traceability; use `EasyStudy_Interim_Report.docx` for the current submission.
- `EasyStudy_Group1_Midterm_Presentation.pptx`: current editable 22-slide interim/midterm presentation deck aligned to `EasyStudy_Interim_Report.docx`, with a live demo slot reserved.
- `EasyStudy_Group1_Midterm_Presentation_Contact_Sheet.png`: slide overview for quick visual review.
- `EasyStudy_Presentation_Script.docx` / `.md`: Chinese presenter speaking script aligned to the current midterm deck.
- `EasyStudy_Presentation_Script_Updated.pdf`: rendered shareable copy of the updated Chinese speaking script.
- `peer-reviews/`: one peer-review draft per group member.
- `assets/`: school/report assets used by the generated DOCX files.
- `archive/`: old shorter presentation files kept only for traceability; do not submit these instead of the midterm deck.
- `../docs/screenshots/`: current emulator screenshots used as software evidence.

## Notes before submission

- Peer reviews are drafted from the current project contribution split. Each member should confirm their own score and comments before uploading.
- The current interim report keeps relevant background from the initial report but is reorganised into the required sections: Abstract, Introduction, Requirements, Problem Analysis, Detailed Design, Critical Evaluation, Detailed Project Plan, References, and Appendices.
- The report and slides intentionally separate Expo Go demo evidence from native-only Firebase Google Sign-In and Android local AI verification proof.
- The latest screenshots are English Android emulator captures. They show the Settings-based language switch, release queue, and completed handover profile evidence instead of a pending half-finished state.
- The Midterm Report generator now requires final DFD PNGs exported from native Visual Paradigm Online `DataFlowDiagram` pages. Use `../scripts/import-vp-exports.py` after manually exporting the VP diagrams.
- Regenerate these files with:

```bash
python3 scripts/build-interim-report.py
node scripts/build-presentation.mjs
```
