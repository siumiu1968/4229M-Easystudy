# EasyStudy Final Development Status

Updated: 2026-06-11

## Implemented For Final Demo

- Added a `Focus` tab to the mobile app.
- Added a local 25/5 Pomodoro timer with focus/break modes, start/pause/reset,
  current state, and completed focus-round count.
- Added a low-risk study-sound mode selector with `Silent`, `Library ambience`,
  and `Rain focus`.
- Kept Focus state frontend-only. It does not write to the backend and does not
  change room search, seat release, queue, handover, or profile data.
- Captured final Focus evidence at `docs/screenshots/09-focus-tools.png`.

## Verified

- `./scripts/verify-demo.sh` passed:
  - 4 backend flow tests.
  - mobile TypeScript check.
  - design-token JSON check.
- Expo/web smoke test passed with API requests forwarded from the Android
  emulator URL `10.0.2.2` to the local backend `127.0.0.1` for screenshot
  capture.
- Focus controls were exercised before capture:
  - started the timer,
  - paused after countdown moved from `25:00`,
  - selected `Rain focus`,
  - confirmed the selected sound state appeared in the UI.

## Native Proof Boundary

Real Firebase Google Sign-In is not marked completed yet.

Current blocker:

- `mobile/.env.local` has Google Web client configuration, but the required
  `EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`,
  `EXPO_PUBLIC_FIREBASE_PROJECT_ID`, and `EXPO_PUBLIC_FIREBASE_APP_ID` values
  were not present in the local environment inspected on 2026-06-11.
- `backend/.env` was missing, so backend `FIREBASE_WEB_API_KEY` was not proven
  for the same Firebase project.
- No Android emulator/device was connected when `adb devices` was checked,
  although local AVD profiles existed.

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
