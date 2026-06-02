# EasyStudy Demo

EasyStudy is a React Native + Python demo based on the initial report. The prototype focuses on study-room seat visibility, seat handover queues, availability reporting, and AI-assisted photo verification.

## Structure

- `mobile/` - Expo React Native app for the student mobile demo.
- `backend/` - FastAPI demo API with in-memory Firebase-style data.
- `docs/easystudy-mobile-concept.png` - generated visual concept used as the UI reference.

## Run The Demo

Backend:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Mobile web preview:

```bash
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://localhost:8000/api npm run web
```

Android Studio emulator:

```bash
cd mobile
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api npm run android -- --localhost
```

`10.0.2.2` is the Android emulator route back to the Mac backend. For a physical phone, replace the host with the Mac's local network IP.

## Optional Android On-Device Verification

Android local photo verification is scaffolded behind a feature flag:

```bash
EXPO_PUBLIC_LOCAL_VERIFIER=1
```

The flag is off by default. Without a native `EasyStudyLocalVerifier` module,
the app falls back to the existing backend demo verification. iOS and web also
use that fallback in this prototype. See `docs/on-device-verification.md` for
the Android native module contract and rollback steps.
