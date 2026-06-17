# EasyStudy Submission Evidence Checklist

Use this as the final coursework closeout checklist for the 4229M + 4231 +
4213 group project. It follows the same evidence-first pattern used in the
previous lab submissions: prove the live project, capture real screenshots, and
only then package the files.

## 1. Automated Verification

Run this from the repository root before recording screenshots or making a zip:

```bash
./scripts/verify-demo.sh
```

Expected evidence:

- Backend flow verifier prints `4 backend flow tests passed.`
- Mobile TypeScript check exits with no errors.
- Design token check prints `design tokens JSON ok`.
- Script ends with `EasyStudy demo verification passed.`

This proves the repeatable local demo flow. It does not prove real Firebase
Google Sign-In or Android AICore; those remain separate native-build/device
checks.

## 2. Screenshot Set

Capture real local screenshots in this order, using the emulator, browser, or
terminal that is actually running the demo. Use the English app UI for Final
Report and presentation screenshots unless the assessor asks for Chinese UI.

| File | Evidence |
| --- | --- |
| `01-verify-script.png` | Terminal showing `./scripts/verify-demo.sh` passed. |
| `02-backend-health.png` | Browser or terminal showing `/api/health` returns `EasyStudy API`. |
| `03-firebase-login.png` | Login screen showing Firebase account/password fields, the Google account option, and guest mode; no Expo Go fallback action. |
| `04-demo-seed-loaded.png` | Optional internal evidence only, captured with `EXPO_PUBLIC_SHOW_DEMO_SEED=1`; do not label it Firebase login. |
| `02-student-verification.png` | Profile section showing student verification status and upload/verify entry. |
| `05-release-queue.png` | Release screen showing the queue student can accept the seat, with translated status labels. |
| `06-handover-completed.png` | Profile after the demo helper completes the owner and queue-student confirmations. |
| `07-profile-result.png` | Profile lower section showing active seat status and completed handover record. |
| `08-settings-language.png` | Settings screen showing language and appearance controls. |
| `09-focus-tools.png` | Focus tools screen showing the 25/5 Pomodoro timer and local study sound playback status. |

If real Firebase Google Sign-In is demonstrated, add these optional screenshots:

| File | Evidence |
| --- | --- |
| `10-firebase-google-provider.png` | Firebase Authentication Google provider enabled. |
| `10-native-google-login-release-emulator.png` | Native Android APK showing the real Firebase login screen and Google account option. |
| `11-google-play-services-account-setup.png` | Native Android APK entering the Google Play Services account setup flow. This is boundary evidence only, not completed Firebase login. |
| `11-native-google-login.png` | Development/native build completing real Google sign-in, if a real Google account is used and token exchange succeeds. |

If Android local AI verification is demonstrated, add these optional
screenshots/log captures:

| File | Evidence |
| --- | --- |
| `12-local-verifier-unsupported.png` | Development build showing the rollback-safe unsupported fallback on an unsupported Android runtime. |
| `13-local-verifier-result.png` | Development build showing a real `verified` or `needs_retake` local verifier result. |

Do not label Expo Go, guest mode, or internal demo seed as real Firebase login.

## 3. Submission Package Rules

Use the code-only package script after the checks pass and the working tree is
clean:

```bash
./scripts/package-code-only.sh
```

The script creates a zip under `submission-packages/` from tracked Git files
only. This intentionally excludes report/PPT/Word/PDF deliverables,
local/generated, dependency, build, or secret-prone files such as:

- `.git/`
- `node_modules/`
- `backend/.venv/`
- `mobile/.expo/`
- `mobile/.env.local`
- `backend/data/*.json`
- Firebase service-account JSON files
- `google-services.json`
- `GoogleService-Info.plist`
- `.DS_Store`

## 4. Final Readiness Statement

When presenting completion, split the status honestly:

- Ready for Expo Go UI/demo checks: guest mode, optional internal demo seed,
  rooms, release queue, handover, profile, backend tests, mobile typecheck,
  design handoff.
- Ready for Figma handoff: local importable SVG, PNG preview, brand tokens,
  design brief, group-member metadata.
- Not proven by Expo Go: real Firebase Google Sign-In, Google Play Services
  account flow, native Android AICore/Gemma verification, iOS native verifier.

This avoids the common submission problem where a polished package overclaims
what was actually tested.
