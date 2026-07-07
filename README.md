# EasyStudy Demo

EasyStudy is a React Native + Python demo based on the initial report. The prototype focuses on study-room seat visibility, seat handover queues, availability reporting, Aulama ID sign-in, Ask AI support, admin review, and AI-assisted photo verification.

This repository is treated as an integrated final project for ITP4229M,
ITP4231, and ITP4213: project management / AI proof boundaries, mobile
cloud/API implementation, and UI/UX design evidence are documented together.

The final demo branch also includes a local `Focus` tab with a 25/5 Pomodoro
timer and short local foreground study-sound playback. These tools are
frontend-only demo features and do not write to the backend or change seat
handover data.

## Project Group

Group 1 members and GitHub identities:

| English name | Chinese name | GitHub / commit identity | Notes |
| --- | --- | --- | --- |
| AU Chun Ngai | 歐駿毅 | `@siumiu1968` | Original repository owner / early commits |
| OU Qixi | 歐啟熙 | `@miku233333` | Current Codex and local development commits |
| CHAN Chun Hei | 陳俊熹 | `@kris-svg-cmd` | Group member; no commits in this repo yet |
| LAU Wai Shing | 劉煒承 | `@Tommy-51` | Group member; no commits in this repo yet |

Historical commits authored as `Ryan` are OU Qixi's previous local Git author
label for commits pushed through `@miku233333`; they should be counted under OU
Qixi, not as a separate group member identity.

## Public Release Status

This repository is currently the group coursework and submission workspace. Do
not switch the existing `main` branch to public directly.

If a public version is needed, create a clean public branch or a separate public
repository that contains only reviewed source code and approved assets. Keep
private coursework artifacts out of the public source release unless they have
been explicitly reviewed and redacted.

Before publishing any branch publicly:

- rotate or restrict historical Firebase/Web API keys that appeared in old
  commits;
- remove personal contact details, student identifiers, school emails, demo
  credentials, and hardcoded admin identifiers;
- exclude peer reviews, generated ZIP packages, database exports, Word/PDF/PPT
  deliverables, and raw evidence screenshots unless they are approved for
  public release;
- keep `.env`, `.env.local`, Firebase service-account JSON,
  `google-services.json`, `GoogleService-Info.plist`, dependency folders, build
  outputs, and Expo cache out of Git;
- run a fresh secret and personal-data scan on the exact branch that will be
  made public.

The current `main` branch remains the private collaboration and submission
branch for Group 1.

## Structure

- `mobile/` - Expo React Native app for the student mobile demo.
- `backend/` - FastAPI API with MySQL storage mode, Aulama/Firebase token endpoints, admin review APIs, local fallback storage, and optional DashScope/Qwen image checks.
- `docs/screenshots/` - emulator and command evidence screenshots for the final report and PPT.
- `docs/current-diagrams/` - current-state ERD, DFD, architecture, auth, handover, verification/admin, and UI journey diagrams used in the final report.
- `docs/handoffs/` - agent handoff notes for group coordination and future maintenance.
- `design/` - Figma import board, PNG preview, brand tokens, and design brief.
- `deliverables/` - private coursework submission artifacts, including final report, user guide, installation guide, final presentation deck, and speaking script.
- `submission-packages/` - generated code-only/source packages for submission; rebuild from scripts instead of editing archives manually.

## Collaboration For Group Members And Agents

Before making changes, read `AGENTS.md` and `CONTRIBUTING.md`.

Important conventions:

- Edit source files or generator scripts, then regenerate outputs; do not edit
  ZIP internals manually.
- Run `./scripts/verify-demo.sh` before packaging or pushing.
- Keep Firebase config, `.env` files, service accounts, `node_modules`, `.venv`,
  build folders, and Expo cache out of Git.
- Keep proof boundaries honest: Firebase Google Sign-In and Android local AI
  should only be marked completed after live
  evidence is captured.

## Run The App For UI Smoke Checks

Docker Compose local demo:

```bash
# Optional: only needed when testing Firebase, Turnstile, SMTP, or DashScope.
cp backend/.env.docker.example backend/.env.docker

docker compose up --build
```

Then open:

- Web app: `http://localhost:8080`
- Backend health check: `http://localhost:8016/api/health`

The Docker setup starts three services: `mysql` for persistent storage, `api`
for the FastAPI backend, and `web` for the exported React Native Web app served
by nginx. MySQL data is stored in a Docker volume named
`easystudy-mysql-data`, so app data survives container restarts. Local secret
files such as `.env.local`, `.env.docker`, Firebase
credentials, and DashScope keys are excluded from Docker build contexts and Git.

Backend:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8016
```

Android Studio emulator quick check:

```bash
cd mobile
npm install
npm run android
```

`npm run android` launches Expo Go instead of building a custom native APK. It
uses Metro port `8082`; by default the app talks to the Japan VPS backend at
`https://aulama.org/easystudy-api/api`. Expo Go is suitable for UI smoke
checks, but it cannot load the native Google Sign-In module. Use
`npm run android:native` when testing Firebase Google Sign-In or the Android
AICore verifier.

Mobile web preview:

```bash
cd mobile
npm run web
```

Local-only backend testing is still available with `npm run android:local` or
`npm run web:local`. `10.0.2.2` is only the Android emulator route back to a Mac
backend and should not be used for physical-phone demo builds.

## Optional Android On-Device Verification

Android local photo verification is scaffolded behind a feature flag:

```bash
EXPO_PUBLIC_LOCAL_VERIFIER=1
```

The flag is off by default. Without a native `EasyStudyLocalVerifier` module,
the app falls back to the existing backend demo verification. iOS and web also
use that fallback in this prototype. See `docs/on-device-verification.md` for
the Android native module contract and rollback steps.

## Aulama ID And Firebase Google Boundary

User-facing sign-in is routed through Aulama ID. The mobile app supports Aulama
ID email/password sign-in and a Google sign-in option. The Aulama/Firebase ID
token is sent to `POST /api/auth/aulama-token` and linked to an EasyStudy user.
The legacy `/api/auth/firebase` and `/api/auth/google` endpoints remain available
for direct Firebase proof work.

Native Google sign-in requires an Expo development build or a production build;
Expo Go cannot load the native Google Sign-In module. The sign-in screen shows
Aulama ID email/password fields first, then a Google account option underneath.
It no longer shows the old Expo Go development fallback action.

The real sign-in chain has four separate checkpoints:

1. Android Google Play Services is available and has a signed-in Google account.
2. `@react-native-google-signin/google-signin` returns a Google ID token.
3. Firebase Auth exchanges that Google credential for a Firebase ID token.
4. The EasyStudy backend accepts that token at `/api/auth/aulama-token` or the
   direct Firebase proof endpoint `/api/auth/firebase`.

The app now times out the native Google Play Services/account step after 90
seconds by default and shows a diagnostic message. If the emulator is still on
the Google account add/sign-in screen, treat that as a blocked system account
flow, not an EasyStudy crash. To adjust the local timeout while testing:

```bash
EXPO_PUBLIC_GOOGLE_SIGN_IN_TIMEOUT_MS=120000
```

Minimum local setup:

```bash
firebase login
node scripts/setup-firebase-local.js

cd mobile
npm run android
```

Use `npm run android` for Expo Go checks. Use `npm run android:native` when
testing Google Sign-In or the local Android verifier, because those flows need
the generated native Android app rather than Expo Go.

Firebase project values are not hardcoded in the source. Set
`EXPO_PUBLIC_FIREBASE_*`, `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, and backend
`FIREBASE_WEB_API_KEY` from the same Firebase/Google Cloud project before
testing real Google Sign-In. Do not leave copied `.env.example` placeholders
such as `your-project-id` or `your-web-client-id.apps.googleusercontent.com` in
`.env.local`; the app checks for those before launching Google Sign-In.
For Android development builds, register an Android app in the same
Firebase/Google Cloud project with package `com.easystudy.app` unless
`EXPO_ANDROID_PACKAGE` is overridden. Add the debug/release SHA fingerprints
from the machine that builds the APK, then download `google-services.json` and
set `EXPO_GOOGLE_SERVICES_JSON`. For iOS, set
`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` and `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME`, or
provide `EXPO_GOOGLE_SERVICES_PLIST`.

Backend and mobile must point at the same Firebase project. App and web builds
default to the Japan VPS API. If the Android emulator must use a local FastAPI
backend, run:

```bash
npm run android:local
```

Real Firebase/Google sign-in is not verified until a person completes the Google
Play Services account flow with a real Google account on the emulator/device and
the backend accepts the returned token.

## Backend AI And Admin Review

When a valid backend DashScope key is configured, EasyStudy can use Qwen-VL for
student-card and handover-evidence review. If no valid key is available, keep
`DASHSCOPE_REQUIRE_AI=0` and document the feature as a configured boundary. The
admin dashboard lets permitted users review student-verification cases, reports,
appeals, users, active sessions, and occupancy trends.

## Verify Before Submission

Run the grouped local checks from the repository root:

```bash
./scripts/verify-demo.sh
```

The script runs the FastAPI demo-flow tests, the mobile TypeScript check, the
design token JSON check, and confirms the Figma preview PNG exists.

For the final coursework package, follow
`docs/submission-evidence-checklist.md`, then run:

```bash
./scripts/package-code-only.sh
```
