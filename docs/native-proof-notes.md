# EasyStudy Native Proof Notes

Date: 2026-06-15

## Firebase project status

- Current project kept for EasyStudy: `auvps-670b7`.
- Android package configured in Firebase: `com.easystudy.app`.
- The local Android Firebase config contains a matching `com.easystudy.app`
  client and an older `com.auchunngai.hermesmobile` client entry. The matching
  client allows the build to reach the native Google flow, but this file alone
  does not prove a completed native Google/Firebase token exchange.
- Firebase Authentication providers checked in Firebase Console:
  - Email/password: enabled.
  - Google: enabled.
- Six old Google Cloud projects were moved to pending deletion to reduce account clutter, but Firebase new-project quota was still not immediately released. Final work therefore continues on `auvps-670b7`.

## Android native Firebase proof

- `npm run android:native` built and installed the Android development app after setting local Java/Android SDK paths.
- The native app launched on the Android Studio emulator.
- Pressing `使用 Google 登入` opened Google Play Services account sign-in:
  - Window focus: `com.google.android.gms/.auth.uiflows.minutemaid.MinuteMaidActivity`.
  - Evidence files:
    - `docs/screenshots/firebase-native-google-signin-proof.png`
    - `docs/screenshots/firebase-native-google-signin-proof-window.txt`
    - `docs/screenshots/firebase-native-google-signin-proof-ui.txt`

Boundary: this proves the native Google Sign-In path opens. Full Aulama/Firebase sign-in was not completed because entering a real Google account on the emulator requires user action and backend token exchange proof.

## Android local AI verifier proof

- `EXPO_PUBLIC_LOCAL_VERIFIER=1` was enabled in the native build.
- A temporary unverified user selected a test student-card image through the Android photo picker.
- Pressing `上傳學生證並驗證` triggered `EasyStudyLocalVerifier`.
- Runtime result from logcat:
  - status: `unsupported`
  - engine: `android-aicore`
  - reason: `aicore_unavailable: ML Kit GenAI Prompt API is unavailable on this Android device.`
- Evidence files:
  - `docs/screenshots/android-local-verifier-aicore-unsupported-fallback.png`
  - `docs/screenshots/android-local-verifier-aicore-unsupported-log.txt`
  - `docs/screenshots/android-local-verifier-aicore-unsupported-ui.txt`

Boundary: Android local verifier is wired and callable in the native build, but this emulator does not support the required AICore / ML Kit GenAI Prompt runtime. The app fell back safely and did not block the demo flow.

## Verification

- `./scripts/verify-demo.sh` passed after the native proof run.
