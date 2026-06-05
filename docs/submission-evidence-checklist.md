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
terminal that is actually running the demo.

| File | Evidence |
| --- | --- |
| `01-verify-script.png` | Terminal showing `./scripts/verify-demo.sh` passed. |
| `02-backend-health.png` | Browser or terminal showing `/api/health` returns `EasyStudy API`. |
| `03-expo-login.png` | Expo Go login screen showing `Expo Go 本地登入` and `建立 / 載入交接 Demo`. |
| `04-demo-seed-loaded.png` | App message after tapping `建立 / 載入交接 Demo`. |
| `05-release-queue.png` | Release screen showing the queue student can accept the seat, with translated status labels. |
| `06-demo-complete-helper.png` | Demo 截圖助手 shown on the release screen for one-emulator evidence capture. |
| `07-profile-result.png` | Profile showing active seat status `使用中` and completed handover record `已完成`. |
| `08-figma-board-preview.png` | `design/easystudy-figma-import-preview.png` or the imported Figma board. |

If real Firebase Google Sign-In is demonstrated, add these optional screenshots:

| File | Evidence |
| --- | --- |
| `09-firebase-google-provider.png` | Firebase Authentication Google provider enabled. |
| `10-native-google-login.png` | Development/native build completing real Google sign-in. |

Do not label Expo Go local login as real Firebase login.

## 3. Submission Package Rules

Use the package script after the checks pass and the working tree is clean:

```bash
./scripts/package-submission.sh
```

The script creates a zip under `.submission/` from tracked Git files only.
This intentionally excludes local/generated or secret-prone files such as:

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

- Ready for Expo Go demo: local login, demo seed, rooms, release queue,
  handover, profile, backend tests, mobile typecheck, design handoff.
- Ready for Figma handoff: local importable SVG, PNG preview, brand tokens,
  design brief, group-member metadata.
- Not proven by Expo Go: real Firebase Google Sign-In, Google Play Services
  account flow, native Android AICore/Gemma verification, iOS native verifier.

This avoids the common submission problem where a polished package overclaims
what was actually tested.
