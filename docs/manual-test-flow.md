# EasyStudy Manual Test Flow

This is the demo narrative for the 4229M + 4231 + 4213 group project. It is written for honest evidence capture: Expo Go can prove UI and guest/internal demo paths, while real Firebase/Google sign-in requires a native Android development or production build.

## Project Group

Group 1:

| English name | Chinese name |
| --- | --- |
| AU Chun Ngai | 歐駿毅 |
| OU Qixi | 歐啟熙 |
| CHAN Chun Hei | 陳俊熹 |
| LAU Wai Shing | 劉煒承 |

## Backend And Local API Path

1. Start the API on the Mac:

   ```bash
   cd backend
   source .venv/bin/activate
   uvicorn main:app --reload --host 127.0.0.1 --port 8016
   ```

2. Confirm the API is reachable:

   ```bash
   curl -fsS http://127.0.0.1:8016/api/health
   ```

   Expected evidence: `status` is `ok`, `service` is `EasyStudy API`, and the study-room count is available.

3. Reset local demo state before recording a clean run:

   ```bash
   curl -X POST http://127.0.0.1:8016/api/admin/reset
   ```

Firebase storage is enabled when `FIREBASE_CREDENTIALS` points to a Firebase service-account JSON, or when `FIREBASE_AUTH_MODE=cli` is set with the Firebase CLI login plus `FIREBASE_CLIENT_ID` and `FIREBASE_CLIENT_SECRET` for Firestore REST access. Without either option, the API uses `backend/data/easystudy_state.json` for local testing. Production/demo mobile and web builds should point at the Japan VPS API: `https://aulama.org/easystudy-api/api`. Use `http://10.0.2.2:8016/api` only when an Android emulator must reach a FastAPI backend running on the Mac.

## Automated Local Verification

Before recording evidence or handing the project to another group member, run:

```bash
./scripts/verify-demo.sh
```

This proves the repeatable backend seat-handover flow, mobile TypeScript
compilation, design token JSON, and Figma preview asset are still intact. It
does not prove real Firebase Google Sign-In or native Android AICore, which
remain separate native-build/device checks.

For screenshot order, package rules, and the final honest readiness statement,
use `docs/submission-evidence-checklist.md`.

## Expo Go UI / Guest Path

1. Check `mobile/.env.local` or the launch environment points at the Japan VPS API:

   ```bash
   EXPO_PUBLIC_API_URL=https://aulama.org/easystudy-api/api
   ```

2. Start the app in Expo Go:

   ```bash
   cd mobile
   npm run android
   ```

   The script starts Metro on port `8082` and launches Expo Go. This is useful for UI checks, guest browsing, Focus tools, and quick smoke tests.

3. Confirm the login screen shows Aulama ID email/password fields and a Google account option underneath, with no Expo Go fallback action.
4. Tap guest mode to verify the public study-room list and occupancy UI.
5. Check Settings, language switching, and Focus tools if a quick UI smoke test is needed.

Expo Go cannot load the native Google Sign-In module or the custom Android AICore verifier. Do not use Expo Go as proof of completed native Google/Firebase login.

## Controlled Seeded Test Data Flow

For repeatable QA or screenshot setup, use the local controlled test-data endpoint:

```bash
curl -X POST http://127.0.0.1:8016/api/admin/demo-seed
```

This resets only the local JSON test state by default. If the backend is using Firestore, the endpoint refuses to run unless `EASYSTUDY_DEMO_SEED_ALLOW_FIRESTORE_RESET=1` is set explicitly.

The endpoint prepares this controlled state for QA:

- Seat owner: `demo.owner@stu.vtc.edu.hk` / `DemoOwner123!`
- Queue student: `demo.queue@stu.vtc.edu.hk` / `DemoQueue123!`
- Study room: Kowloon Public Library study room.
- Seat: 42, already marked as releasing.
- Queue state: queue student is first in queue and can accept the release.

This is useful for repeatable evidence, but it is still controlled test data. It is not a user-facing login route, is not real Google sign-in, and does not prove Firebase Auth.

For one-emulator screenshot capture, `POST /api/admin/demo-complete` can complete both test participants' confirmations and prepare a profile result. This helper is only for evidence capture; the formal product workflow still requires both users to confirm separately.

## Manual Two-User Handover Flow

1. Reset backend state with `POST /api/admin/reset`.
2. Open the native Android build and complete Aulama ID email/password or Google Sign-In for User A. If native Google account setup fails, record it as a boundary and do not label seeded test data as Firebase/Google login.
3. On Home, confirm study rooms load and the initial reported occupancy is empty or `No data`.
4. User A opens a study room, selects seat 12, uploads the required demo verification photo if prompted, and registers the seat.
5. User A sets a release time of at least 10 minutes.
6. Sign in as User B on another device/session, or use the API/browser as the second session if only one emulator is available.
7. User B opens the same study room/release and joins the queue.
8. User B accepts the active claim.
9. User A and User B both confirm handover.
10. Confirm the handover is completed, the seat moves to User B, notifications are visible, and User B can submit an availability report.

## Google And Firebase Boundary

Expo Go, guest browsing, and controlled seeded test data are not native Google/Firebase login proof. They do not prove Google OAuth, Firebase Auth, Play Services, Android package registration, or SHA fingerprint setup.

For real Firebase Google sign-in:

1. Use a development build or production build, not Expo Go.
2. In Firebase Authentication, enable the Google provider.
3. In Google Cloud OAuth clients, configure the Web client ID used by `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
4. For Android builds, register package `com.easystudy.app` in the same Firebase/Google Cloud project and add the current debug/release SHA-1 and SHA-256 fingerprints. The local debug/release keystore fingerprints were added for project `auvps-670b7` on 2026-06-12; repeat this step only when using a different keystore or Firebase project.
5. Download the matching `google-services.json` and set `EXPO_GOOGLE_SERVICES_JSON`.
6. Start the backend with `FIREBASE_WEB_API_KEY` from the same Firebase project.
7. Run the native path with `npm run android:native`.
8. Sign in with Aulama ID email/password, or tap `使用 Google 登入` and complete the Google Play Services account flow with a real Google account.
9. Confirm the backend accepts the returned ID token at `POST /api/auth/aulama-token` or the direct Firebase proof endpoint `POST /api/auth/firebase` and returns a normal EasyStudy `AuthResponse`.

If the emulator stops at Google account setup, treat it as a Google Play Services/account configuration blocker, not proof that EasyStudy login is broken.

## Course Evidence Mapping

4229M evidence:

- SDLC and project planning: the demo can be reset, replayed, and described as a planned study-room handover workflow.
- AI verification: seat/student-card photo checks and handover report evidence can use backend DashScope/Qwen-VL when configured; local Android verifier checks remain rollback-safe native-boundary evidence.
- Git and delivery evidence: use commit history, branch status, README, and this manual flow as implementation traceability.
- DFD and system boundaries: mobile app, FastAPI backend, local JSON/Firebase storage, Firebase Auth, and Google Play Services are separable components.
- Android UI: emulator smoke tests demonstrate the core mobile UI flow; native-only Google/AICore checks require a development or production build.

4231 evidence:

- Mobile cloud/backend API: the app talks to the FastAPI backend through `https://aulama.org/easystudy-api/api` for shared mobile/web demo data. `http://10.0.2.2:8016/api` is a local-only emulator override.
- API functionality: auth, study-room endpoints, seat sessions, releases, queues, handovers, reports, notifications, and reset are observable through the demo.
- Auth boundary: the app now routes sign-in through Aulama ID using email/password or Google. Real native Google login still needs the configured Firebase project, package, matching SHA fingerprints, Web OAuth client ID, and a real Google account. The current native emulator proof reaches Google Play Services account setup, but token exchange is still unproven until a real account is completed.
- Storage boundary: the current deployed shared state is on the VPS backend; local JSON is valid for local testing, while Firestore storage requires credentials and should be identified separately in evidence.

4213 evidence:

- UX/UI flow: the demo shows Aulama ID login, guest browsing, study-room discovery, seat registration, release/queue, confirmation, Ask AI, Focus, profile, admin/review where permitted, and reporting journeys.
- Persona/use case: students need to find available study spaces, release seats responsibly, and reduce wasted search time.
- Accessibility/usability: capture evidence of readable labels, clear button states, feedback messages, error handling, and the guest path that keeps public browsing usable when Google auth is blocked.
- Usability honesty: document where the user is in a demo-only path versus a real authenticated Aulama/Firebase token path.
