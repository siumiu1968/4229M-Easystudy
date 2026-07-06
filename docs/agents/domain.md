# Agent Domain Notes

EasyStudy is one integrated coursework repository for three modules:

- ITP4229M: final project management, functional requirements, ERD/DFD,
  Firebase/AI proof boundaries, testing, source packaging, peer review.
- ITP4231: mobile cloud/backend/API evidence, FastAPI, Docker, storage notes,
  contribution report, demo video backup.
- ITP4213: UI/UX design progress, Figma-importable source, screen mockups,
  icon board, app-store style promotion material, prototype video.

## Runtime Architecture

- `mobile/`: Expo React Native app.
- `backend/`: FastAPI backend.
- Active storage: MySQL through the FastAPI backend when
  `EASYSTUDY_STORAGE_BACKEND=mysql` is configured.
- Database submission: MySQL schema plus state export.
- Firebase Auth: authentication provider boundary.
- Firestore: legacy optional path; do not present it as the final storage
  backend unless runtime credentials and proof are added.
- Android local AI: native verifier boundary unless a supported device proof is
  captured.

## Important Proof Rule

Do not upgrade a feature from "boundary" to "completed" just because code or a
console setting exists. Upgrade only after live proof is captured and saved in
`docs/` or `deliverables/final-submission/`.

Examples:

- Firebase completed means Google/Firebase token exchange plus backend token
  acceptance has been proven.
- Android local AI completed means a supported Android runtime returned a real
  native verifier result.
- Docker completed means image build and health endpoint were proven; cloud
  deployment is a separate claim.

## Regeneration Rules

- Source of final documents: `scripts/build-final-documents.py`
- Source of final PPT: `scripts/build-final-presentation.mjs`
- Source of final submission package layout:
  `scripts/build-final-submission-packages.py`
- Source of demo video: `scripts/build-final-demo-video.py`

Prefer editing these sources, then regenerating outputs.
