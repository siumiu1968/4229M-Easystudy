# EasyStudy Figma Handoff Brief

## Project

EasyStudy is the Group 1 mobile prototype for the combined 4229M, 4231, and
4213 project. The product helps students find, queue for, and hand over public
library study-room seats. The current build is optimized for Expo Go demo
evidence, with Firebase Google Sign-In and Android AICore verification clearly
separated as native-build checks.

## Group 1

| English name | Chinese name |
| --- | --- |
| AU Chun Ngai | 歐駿毅 |
| OU Qixi | 歐啟熙 |
| CHAN Chun Hei | 陳俊熹 |
| LAU Wai Shing | 劉煒承 |

## Current Figma Status

- Draft file: https://www.figma.com/design/gSXri0CrcBoty2DW67Oz3u
- Editable connector fallback: https://www.figma.com/design/u87EqBdjvU8JFpsyN00vZy
- MCP write status: blocked by the Figma Education plan tool-call limit on
  June 4, 2026 for the older draft file; the 2026-07-05 fallback file is
  connector-visible and contains a final submission handoff board.
- Rollback-safe source of truth: `design/easystudy-figma-import.svg`
- Preview proof: `design/easystudy-figma-import-preview.png`
- Token source: `design/easystudy-brand-tokens.json`

## Visual Direction

The logo uses a flat `open book + route spark` mark, following the newer
Google-style move toward simple shapes, compact gradients, and high
recognizability at app-icon size. The mark combines:

- An open book for study and learning.
- A route/spark cue for seat discovery, handover, and active availability.
- Blue-to-teal colors to connect study, trust, and live availability.
- Rounded rectangular geometry that stays readable in Android adaptive icons.

The UI avoids a one-color palette. Light mode uses a clean blue/teal base with
neutral surfaces and warmer status accents. Dark mode can stay warmer, but the
Figma board focuses on the improved light-mode presentation because that was the
weaker visual state.

## Included Screens

1. Logo system and color tokens.
2. Login screen mock for Expo Go/local-login demo.
3. Release/queue screen mock showing the core seat handover workflow.
4. Notes panel with branch, commit, and group-member metadata.

## Course Evidence Mapping

4229M:

- Seat visibility, queue state, and release workflow are represented in the
  mobile screens.
- AI verification is documented as a local verifier contract plus backend demo
  fallback for Expo Go.
- Git commits, branch, README, and manual test flow provide traceable delivery
  evidence.

4231:

- FastAPI endpoints, local JSON/Firebase boundary, and validation messages are
  documented in the demo flow.
- Firebase Google Sign-In is scoped as a native-build/auth configuration check,
  not an Expo Go proof.

4213:

- The handoff covers branding, color tokens, readable labels, status feedback,
  and usable fallback paths when native Google auth is blocked.
- The board can be imported into Figma for editable layout discussion and UI/UX
  presentation.

## Manual Import Checklist

1. Import `easystudy-figma-import.svg` into the draft Figma file.
2. Ungroup imported content until text, shapes, and cards are editable.
3. Create local variables from `easystudy-brand-tokens.json`.
4. Confirm the preview matches `easystudy-figma-import-preview.png`.
5. Keep the Figma file URL and this design folder in the final submission notes.
