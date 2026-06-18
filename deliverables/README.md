# EasyStudy Coursework Deliverables

This folder contains the editable submission materials for Group 1.

## Final files

- `EasyStudy_Final_Report.docx` / `.md`: editable Final Report following the teacher's required structure.
- `EasyStudy_User_Guide.docx` / `.md`: short step-by-step end-user guide.
- `EasyStudy_Installation_Guide.docx` / `.md`: short local setup and verification guide.
- `EasyStudy_Group1_Final_Presentation.pptx`: editable final presentation deck, kept within the 20-slide limit.
- `EasyStudy_Group1_Final_Presentation_Contact_Sheet.png`: slide overview for visual review.
- `EasyStudy_Final_Presentation_Script.docx` / `.md`: Chinese speaking script with all four members assigned.

## Supporting files

- `peer-reviews/`: one peer-review draft per group member.
- `assets/`: school/report assets used by the generated DOCX files.
- `../docs/screenshots/`: emulator screenshots and native-boundary proof used as software evidence.

## Final notes

- The Final Report separates the proven core product workflow from native-build boundaries.
- The Final Report and PPT include the latest UI changes: nearest-first study-room sorting, simplified four-tab bottom navigation, and the refreshed EasyStudy launcher/icon evidence.
- Firebase Google Sign-In is documented as native account-flow reachable, not completed token exchange.
- Android local AI verification is documented as native module callable with AICore unsupported fallback on the emulator, not completed Gemma.
- Qwen and Hugging Face remain future model evaluation items.
- Code-only submission ZIPs are generated separately under `../submission-packages/` and intentionally exclude Word, PPT, PDF, screenshots, local env files, Firebase config, dependencies, and build caches.

Regenerate the final files with:

```bash
python3 scripts/capture-final-evidence.py
python3 scripts/build-final-documents.py
/Users/ouqixi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/build-final-presentation.mjs
```
