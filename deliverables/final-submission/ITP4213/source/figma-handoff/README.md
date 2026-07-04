# EasyStudy Figma Handoff

This folder records the final Figma handoff for the current EasyStudy UI.

## Figma File

- File: EasyStudy Final UI Handoff
- URL: https://www.figma.com/design/Uxi4bnMJPzViN1WEnyFpZm
- File key: `Uxi4bnMJPzViN1WEnyFpZm`
- Created under: `250047027's team`

## Editable Connector Fallback

- File: EasyStudy Final UI Handoff 2026-07-05
- URL: https://www.figma.com/design/u87EqBdjvU8JFpsyN00vZy
- File key: `u87EqBdjvU8JFpsyN00vZy`
- Created under: `250345400's team`

The Codex Figma connector currently cannot edit the older
`Uxi4bnMJPzViN1WEnyFpZm` file because the connected account does not have edit
access. The 2026-07-05 fallback file is therefore the editable connector-visible
handoff board for final submission. The older file and its preview are retained
as historical UI-screen evidence.

## Contents

- Editable current-app mobile screens:
  - Aulama ID login with email/password, create-account action, Google option, and guest mode
  - Study-room search home with the current `mobile/assets/study-room.png` hero image
  - Room detail / register seat
  - Room detail / find open seat and report occupancy
  - Release queue and handover confirmation
  - Focus tools with Pomodoro timer and local study sound playback states
  - Profile with verification, current seat, handover record, report, and appeal channel
  - Settings with language, appearance, account, and native proof boundary sections
  - Ask AI/Admin/report screens should be added as extra editable frames if the teacher asks for more than the current exported screen set.
- Design system foundations:
  - 9 reusable components: logo lockup, primary button, outline button, input, info strip, room card, bottom nav item, settings option, and timer card
  - 22 local variables for colour and size tokens
  - 5 text styles, 8 paint styles, and 1 card-shadow effect style
- Prototype links:
  - The 8 main mobile screens are page-level frames with Figma prototype navigation reactions.
  - They are intentionally page-level frames because Figma `NAVIGATE` actions require destinations to be top-level frames on the same page.
- Reference boards:
  - Screenshot/contact-sheet, icon, promotion, Aulama/Firebase native boundary, backend Qwen evidence, and Android AI boundary evidence are reference material only.
  - Reference evidence should not be treated as the editable main app flow.
- Official EasyStudy logo and app icon assets are based on `mobile/assets/easystudy-logo.svg`.
- The current formal logo is the polished **Book Route Spark** route: an open-book mark with a route/spark accent. The production exports and rollback backup are kept under `outputs/logos/easystudy-final-logo-polish/`.

## Local Preview

- `easystudy-final-ui-handoff-preview.png` is a whole-page screenshot of the current Figma file.
- Export the whole page or the main handoff area for previews. Exporting only a parent board can miss the page-level prototype frames.
- `screens/` contains the exported editable-screen PNGs used by the ITP4213 package contact sheet. These were re-exported after the logo polish so they no longer use the old geometric E mark.

## Exporting a `.fig` File

The Figma API creates an editable Figma web file, but it does not directly export a native `.fig` binary file through this Codex connector.

To create the local `.fig` file for submission:

1. Open https://www.figma.com/design/u87EqBdjvU8JFpsyN00vZy.
2. Confirm the file opens as `EasyStudy Final UI Handoff 2026-07-05`.
3. In Figma, choose `File` -> `Save local copy`.
4. Save the downloaded `.fig` file into this folder or the ITP4213 submission source folder.

Keep this README with the exported `.fig` so teammates know which Figma source file it came from.
