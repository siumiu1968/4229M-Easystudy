# EasyStudy Final Development Status

Updated: 2026-06-18

## Implemented For Final Demo

- Added a `Focus` tab to the mobile app.
- Added a local 25/5 Pomodoro timer with focus/break modes, start/pause/reset,
  current state, and completed focus-round count.
- Added local foreground study-sound playback with `Silent`,
  `Library ambience`, and `Rain focus`. The non-silent options play short
  bundled loop audio and stop when leaving the Focus tab.
- Kept Focus state frontend-only. It does not write to the backend and does not
  change room search, seat release, queue, handover, or profile data.
- Captured final Focus evidence at `docs/screenshots/09-focus-tools.png`.
- Added nearest-first study-room sorting. It requests foreground location only
  when the user taps the nearest sort control, keeps the current location in
  frontend memory, and does not write user location to the backend.
- Simplified the bottom navigation to four primary entries: Home, Release,
  Focus, and Me. Study-room detail is reached from Home cards; Settings stays
  in the header gear icon.
- Refreshed the Android native launcher icon by regenerating the ignored native
  Android resources and reinstalling the native build on the emulator.
- Refreshed `docs/screenshots/01-home-current.png` so the report/PPT home
  evidence shows the current English UI, nearest sort control, and four-tab
  bottom navigation.

## Verified

- `./scripts/verify-demo.sh` passed:
  - 4 backend flow tests.
  - mobile TypeScript check.
  - design-token JSON check.
- `./scripts/package-code-only.sh` was rerun from commit `5e006eb` and created
  `submission-packages/EasyStudy_Group1_CodeOnly_20260618_162036_5e006eb.zip`.
- Expo/web smoke test passed with API requests forwarded from the Android
  emulator URL `10.0.2.2` to the local backend `127.0.0.1` for screenshot
  capture.
- Focus controls were exercised before capture:
  - started the timer,
  - paused after countdown moved from `25:00`,
  - selected `Rain focus`,
  - confirmed the selected sound state showed foreground playback status in
    the UI.
- Android native release proof was built and installed on the Android Studio
  emulator:
  - Firebase public env values were loaded from `mobile/.env.local`.
  - Backend Firebase web API key was loaded from `backend/.env`.
  - `com.easystudy.app` opened as a native APK, not Expo Go.
  - The login screen now shows Firebase account/password fields and the real
    `使用 Google 登入` option, not the old Expo Go fallback.
  - Tapping Google login opened the Google Play Services account setup flow.
- Native proof screenshots:
  - `docs/screenshots/10-native-google-login-release-emulator.png`
  - `docs/screenshots/11-google-play-services-account-setup.png`

## Final Report / Submission Checklist Mapping

- Functional Requirements: include completed functions, security/privacy,
  latency target, support capacity, and native-boundary claims.
- Problem Analysis: include ERD, DFD Context / Level 0 / Level 1, Use Case
  Summary, and Data Dictionary.
- Detailed Design: include data design, software/hardware architecture, and UI
  design including the four-tab navigation change.
- Test Plan / Results: include verify-demo, health endpoint, manual smoke test,
  native Firebase boundary, Android local verifier boundary, and a note explaining
  why UI design changed.
- Other sections: References with links, Initial vs Final Project Plan, and
  Appendices. No Log Book is included. No questionnaire result is claimed unless
  a real questionnaire dataset is supplied.
- Separate deliverables: Final Report, User Guide, Installation Guide,
  PowerPoint, Source Code ZIP, and Firebase/database boundary note.

## Native Proof Boundary

Real Firebase Google Sign-In is not marked completed yet.

Current state:

- Firebase project `auvps-670b7` contains Android package
  `com.easystudy.app`.
- The local `google-services.json` includes a matching `com.easystudy.app`
  Android client. It also still contains an older Android client entry for the
  previous package name, so Final documentation treats the native login as
  boundary evidence rather than completed authentication.
- The local debug/release keystore SHA-1 and SHA-256 fingerprints were added to
  that Android app entry in Firebase on 2026-06-12.
- The native APK can enter the Google Play Services account flow.

Current blocker:

- The emulator is stopped at Google account setup because no real Google
  account has been completed inside Google Play Services.
- Therefore the project still does not have evidence that Google returned an ID
  token, Firebase exchanged it for a Firebase ID token, and the backend accepted
  that token at `POST /api/auth/firebase`.

Android local AI verification remains rollback-safe but is not marked completed
unless it is proven in an Android development build with
`EXPO_PUBLIC_LOCAL_VERIFIER=1`.

Current boundary:

- Expo Go and web return the existing unsupported/fallback path for custom
  native verification.
- The native Android module is present in source and uses the existing
  `local_verification` payload contract.
- A successful supported-device proof still needs a development build and
  runtime evidence showing `verified` or `needs_retake`.

Qwen and Hugging Face model evaluation should stay in the future-work section
until a separate model test is actually run.
