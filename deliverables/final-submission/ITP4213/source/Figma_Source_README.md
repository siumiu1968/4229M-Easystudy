
# Figma Source Note

This package includes `easystudy-figma-import.svg`, which can be imported into Figma as an editable vector reference board, plus brand tokens and app screenshots.

An editable Figma web file has also been created:

- EasyStudy Final UI Handoff 2026-07-05: https://www.figma.com/design/u87EqBdjvU8JFpsyN00vZy
- Historical screen handoff: https://www.figma.com/design/Uxi4bnMJPzViN1WEnyFpZm
- Local preview: `figma-handoff/easystudy-final-ui-handoff-preview.png`

Current live Figma contents:

- Editable current-app mobile screens aligned with the React Native app: Aulama ID login, search home, room detail registration, room detail queue/report, release queue, Focus tools, Profile, and Settings. Add Ask AI/Admin/report screens if the teacher asks for more than the current exported screen set.
- 9 reusable components, 22 local variables, 5 text styles, 8 paint styles, and 1 card-shadow effect style.
- Figma prototype navigation reactions on the main screen frames.
- `exports/screens/` contains Figma-exported mockup PNGs from these editable screens, so the ITP4213 screen mockups do not mix in older runtime screenshots.
- Reference evidence boards for screenshots, icons, promotion, Aulama/Firebase native boundary, backend Qwen evidence, and Android local AI boundary. These are references, not completed-proof claims.

The main mobile screens are intentionally page-level frames because Figma `NAVIGATE` actions require top-level destination frames on the same page. The folder `figma-handoff/` keeps the live-file README and whole-page preview.

If the teacher strictly requires a native `.fig` export, open the live Figma file in the Figma desktop/web UI and choose `File -> Save local copy`. The Figma connector cannot export native `.fig` binaries directly, so the repository package keeps the source in open SVG/JSON/PNG form plus the live Figma link.
