# EasyStudy Manual Test Flow

This is the demo narrative for the 4229M + 4231 + 4213 group project. It is written for honest evidence capture: Expo Go can prove UI and guest/internal demo paths, while real Firebase Google sign-in requires a native Android development or production build.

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

Firebase storage is enabled only when `FIREBASE_CREDENTIALS` points to a Firebase service-account JSON. Without it, the API uses `backend/data/easystudy_state.json` for local testing. The Android emulator must use `http://10.0.2.2:8016/api` because `127.0.0.1` inside Android points at the emulator, not the Mac.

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

1. Check `mobile/.env.local` or the launch environment points at:

   ```bash
   EXPO_PUBLIC_API_URL=http://10.0.2.2:8016/api
   ```

2. Start the app in Expo Go:

   ```bash
   cd mobile
   npm run android
   ```

   The script starts Metro on port `8082` and launches Expo Go. This is useful for UI checks, guest browsing, Focus tools, and quick smoke tests.

3. Confirm the login screen shows Firebase account/password fields and a Google account option underneath, with no Expo Go fallback action.
4. Tap guest mode to verify the public study-room list and occupancy UI.
5. Check Settings, language switching, and Focus tools if a quick UI smoke test is needed.

Expo Go cannot load the native Google Sign-In module or the custom Android AICore verifier. Do not use Expo Go as proof of completed Firebase login.

## Demo Seed Flow

For a repeatable classroom run, use the local demo seed endpoint:

```bash
curl -X POST http://127.0.0.1:8016/api/admin/demo-seed
```

This resets only the local JSON demo state by default. If the backend is using Firestore, the endpoint refuses to run unless `EASYSTUDY_DEMO_SEED_ALLOW_FIRESTORE_RESET=1` is set explicitly.

The app can expose a `建立 / 載入交接 Demo` button only when launched with `EXPO_PUBLIC_SHOW_DEMO_SEED=1`. Tapping it calls `POST /api/admin/demo-seed`, logs in as the queue student, opens the releases view, and prepares this state:

- Seat owner: `demo.owner@stu.vtc.edu.hk` / `DemoOwner123!`
- Queue student: `demo.queue@stu.vtc.edu.hk` / `DemoQueue123!`
- Study room: Kowloon Public Library study room.
- Seat: 42, already marked as releasing.
- Queue state: queue student is first in queue and can accept the release.

This is useful for repeatable classroom evidence, but it is still demo data. It is not real Google sign-in and does not prove Firebase Auth.

For one-emulator screenshot capture, the release and profile screens show a `Demo 截圖助手` card for the seeded demo users. Tapping `完成交接並跳到個人頁` calls `POST /api/admin/demo-complete`, completes both demo participants' confirmations, and opens the queue student's profile. This helper is only for local evidence capture; the formal product workflow still requires both users to confirm separately.

## Manual Two-User Handover Flow

1. Reset backend state with `POST /api/admin/reset`.
2. Open the native Android build and complete Firebase Google Sign-In for User A. If only workflow evidence is needed, enable `EXPO_PUBLIC_SHOW_DEMO_SEED=1` and label the result as internal demo seed, not Firebase login.
3. On Home, confirm study rooms load and the initial reported occupancy is empty or `No data`.
4. User A opens a study room, selects seat 12, uploads the required demo verification photo if prompted, and registers the seat.
5. User A sets a release time of at least 10 minutes.
6. Sign in as User B on another device/session, or use the API/browser as the second session if only one emulator is available.
7. User B opens the same study room/release and joins the queue.
8. User B accepts the active claim.
9. User A and User B both confirm handover.
10. Confirm the handover is completed, the seat moves to User B, notifications are visible, and User B can submit an availability report.

## Google And Firebase Boundary

Expo Go, guest mode, and internal demo seed are not Firebase login proof. They do not prove Google OAuth, Firebase Auth, Play Services, Android package registration, or SHA fingerprint setup.

For real Firebase Google sign-in:

1. Use a development build or production build, not Expo Go.
2. In Firebase Authentication, enable the Google provider.
3. In Google Cloud OAuth clients, configure the Web client ID used by `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
4. For Android builds, register package `com.easystudy.app` in the same Firebase/Google Cloud project and add the current debug/release SHA-1 and SHA-256 fingerprints. The local debug/release keystore fingerprints were added for project `auvps-670b7` on 2026-06-12; repeat this step only when using a different keystore or Firebase project.
5. Download the matching `google-services.json` and set `EXPO_GOOGLE_SERVICES_JSON`.
6. Start the backend with `FIREBASE_WEB_API_KEY` from the same Firebase project.
7. Run the native path with `npm run android:native`.
8. Sign in with Firebase email/password, or tap `使用 Google 登入` and complete the Google Play Services account flow with a real Google account.
9. Confirm the backend accepts the Firebase ID token at `POST /api/auth/firebase` and returns a normal EasyStudy `AuthResponse`.

If the emulator stops at Google account setup, treat it as a Google Play Services/account configuration blocker, not proof that EasyStudy login is broken.

## Course Evidence Mapping

4229M evidence:

- SDLC and project planning: the demo can be reset, replayed, and described as a planned study-room handover workflow.
- AI verification: seat and student-card photo checks are represented through local verifier contracts and backend demo fallback; Expo Go fallback should be labeled as demo verification.
- Git and delivery evidence: use commit history, branch status, README, and this manual flow as implementation traceability.
- DFD and system boundaries: mobile app, FastAPI backend, local JSON/Firebase storage, Firebase Auth, and Google Play Services are separable components.
- Android UI: Expo Go demonstrates the Android emulator UI flow; native-only Google/AICore checks require a development or production build.

4231 evidence:

- Mobile cloud/backend API: the app talks to FastAPI over `http://10.0.2.2:8016/api` from Android and `http://127.0.0.1:8016/api` from the Mac.
- API functionality: auth, study-room endpoints, seat sessions, releases, queues, handovers, reports, notifications, and reset are observable through the demo.
- Firebase login boundary: the app now routes sign-in through Firebase Auth using email/password or Google. Real Firebase Google login still needs the configured Firebase project, package, matching SHA fingerprints, Web OAuth client ID, and a real Google account. The current native emulator proof reaches Google Play Services account setup, but token exchange is still unproven until a real account is completed.
- Storage boundary: local JSON is valid for local testing; Firebase storage requires credentials and should be identified separately in evidence.

4213 evidence:

- UX/UI flow: the demo shows login, study-room discovery, seat registration, release/queue, confirmation, profile, and reporting journeys.
- Persona/use case: students need to find available study spaces, release seats responsibly, and reduce wasted search time.
- Accessibility/usability: capture evidence of readable labels, clear button states, feedback messages, error handling, and the guest path that keeps public browsing usable when Google auth is blocked.
- Usability honesty: document where the user is in a demo-only path versus a real authenticated Firebase path.
