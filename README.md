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

## Firebase Google Sign-In

Google sign-in is routed through Firebase Auth. The mobile app signs in with
Google, exchanges that credential for a Firebase ID token, and sends the token
to `POST /api/auth/google`.

Native Google sign-in requires an Expo development build or a production build;
Expo Go cannot load the native Google Sign-In module.

When the Android Emulator gets stuck in the Google Play Services account flow,
you can bypass only the local development login step:

```bash
EXPO_PUBLIC_BYPASS_GOOGLE_SIGN_IN=1
```

With that flag, the mobile Google button creates or logs in a fixed local
development user through the normal EasyStudy API. Leave it unset for real
Firebase Google sign-in.

Minimum local setup:

```bash
cd mobile
cp .env.example .env.local
# Fill EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID with the Firebase/Google Cloud Web OAuth client ID.
# For Android builds, set EXPO_GOOGLE_SERVICES_JSON to google-services.json.
```

By default the demo targets Firebase project `auvps-670b7`; override
`EXPO_PUBLIC_FIREBASE_*` and `FIREBASE_WEB_API_KEY` to use a different project.
For Android development builds, register an Android app in the same
Firebase/Google Cloud project with package `com.easystudy.app` unless
`EXPO_ANDROID_PACKAGE` is overridden. Add the debug/release SHA fingerprints
from the machine that builds the APK, then download `google-services.json` and
set `EXPO_GOOGLE_SERVICES_JSON`. For iOS, set
`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` and `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME`, or
provide `EXPO_GOOGLE_SERVICES_PLIST`.
