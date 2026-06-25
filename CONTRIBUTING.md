# Contributing to EasyStudy

This guide is for Group 1 members and their coding agents.

## Quick Start

```bash
git pull origin main
./scripts/verify-demo.sh
```

For app work:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8016
```

```bash
cd mobile
npm install
npm run android
```

## What to Edit

- Backend API: `backend/main.py`, `backend/tests/`
- Mobile app: `mobile/App.tsx`, `mobile/src/`, `mobile/assets/`
- Final docs source: `scripts/build-final-documents.py`
- Final PPT source: `scripts/build-final-presentation.mjs`
- Submission package source: `scripts/build-final-submission-packages.py`
- Demo video source: `scripts/build-final-demo-video.py`

## What Not to Commit

Never commit:

- `.env`, `.env.local`, real API keys, Firebase service account files
- `mobile/android/app/google-services.json`
- `GoogleService-Info.plist`
- `node_modules/`, `.venv/`, `.expo/`, build folders, cache folders
- personal email addresses outside approved school examples

## Regenerate Deliverables

After changing final report/user guide/installation guide/peer reviews:

```bash
python3 scripts/build-final-documents.py
```

After changing the final presentation:

```bash
node scripts/build-final-presentation.mjs
```

After changing final-submission contents:

```bash
python3 scripts/build-final-submission-packages.py
```

After changing source code and committing it:

```bash
./scripts/package-code-only.sh
python3 scripts/build-final-submission-packages.py
```

## Required Checks Before Push

```bash
./scripts/verify-demo.sh
unzip -t deliverables/final-submission/ITP4213_EA_UIUX_Package.zip
unzip -t deliverables/final-submission/ITP4229M_Final_Package.zip
unzip -t deliverables/final-submission/ITP4231_EA_Package.zip
unzip -t submission-packages/EasyStudy_Group1_CodeOnly_*.zip
```

Also run this before committing:

```bash
git diff --cached --name-only | rg '(^|/)(\\.env|\\.env\\.|google-services\\.json|GoogleService-Info\\.plist|node_modules|\\.venv|\\.expo|outputs/|\\.pytest_cache)' || true
```

That command should print nothing.

## Git Notes

- `main` is the current submission branch.
- Keep commit messages direct, for example `Update final report evidence`.
- Do not rewrite history unless the group agrees.
- If two agents edit the same generated package, regenerate from the latest
  source instead of merging ZIP internals.

