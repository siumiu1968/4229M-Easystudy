# EasyStudy Coursework Deliverables

This folder contains the editable submission materials for Group 1.

## Main files

- `EasyStudy_Midterm_Report.docx`: canonical editable midterm report, rebuilt from the original initial-report DOCX template and updated with current app progress.
- `EasyStudy_Midterm_Report.md`: short companion note for GitHub readers; the DOCX is the submission source of truth.
- `EasyStudy_Group1_Presentation.pptx`: editable presentation deck.
- `EasyStudy_Group1_Presentation_Contact_Sheet.png`: slide overview for quick visual review.
- `EasyStudy_Presentation_Script.docx` / `.md`: presenter speaking script.
- `peer-reviews/`: one peer-review draft per group member.
- `assets/`: school/report assets used by the generated DOCX files.
- `../docs/screenshots/`: current emulator screenshots used as software evidence.

## Notes before submission

- Peer reviews are drafted from the current project contribution split. Each member should confirm their own score and comments before uploading.
- The report preserves the original initial-report structure, school cover/logo placement, problem analysis, and source background, then updates changed functions, constraints, evidence, and interim evaluation.
- The report and slides intentionally separate Expo Go demo evidence from native-only Firebase Google Sign-In and Android local AI verification proof.
- The latest screenshots were captured after the screenshot-ready demo flow was added, so the profile evidence shows completed handover status instead of a pending half-finished state.
- The Midterm Report generator now requires final DFD PNGs exported from native Visual Paradigm Online `DataFlowDiagram` pages. Use `../scripts/import-vp-exports.py` after manually exporting the VP diagrams.
- Regenerate these files with:

```bash
python3 scripts/generate-coursework-deliverables.py
node scripts/build-presentation.mjs
```
