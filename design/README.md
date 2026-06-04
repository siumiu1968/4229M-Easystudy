# EasyStudy Design Handoff

This folder keeps the design handoff assets for the EasyStudy mobile app.

## Figma

- Draft Figma file: https://www.figma.com/design/gSXri0CrcBoty2DW67Oz3u
- Source branch: `codex/local-verifier-prototype`
- Modern logo commit: `1185b9b`
- Current Figma MCP status: blocked by the Education plan tool-call limit on
  June 4, 2026. The local SVG package below is the rollback-safe handoff.

## Project Group

Group 1 members:

| English name | Chinese name |
| --- | --- |
| AU Chun Ngai | 歐駿毅 |
| OU Qixi | 歐啟熙 |
| CHAN Chun Hei | 陳俊熹 |
| LAU Wai Shing | 劉煒承 |

The Figma MCP integration hit the Education plan tool-call limit while writing
the canvas, so `easystudy-figma-import.svg` is the import-ready fallback. Import
that SVG into Figma to get the brand board, logo system, color tokens, login
screen mock, demo release screen mock, and group members as editable SVG/vector
content.

## Import Steps

1. Open the draft Figma file above, or create a new Figma design file.
2. Drag `easystudy-figma-import.svg` onto the canvas.
3. If Figma imports the board as one SVG group, right click and choose
   `Ungroup` until the text and shapes are directly editable.
4. Use `easystudy-brand-tokens.json` as the source for color, radius, and
   typography names when creating Figma variables/styles.
5. Keep `easystudy-figma-import-preview.png` beside the submission as a quick
   visual proof of the imported board.

## Files

- `easystudy-figma-import.svg` - Figma-importable brand and UI board.
- `easystudy-figma-import-preview.png` - PNG preview generated from the SVG.
- `easystudy-design-brief.md` - design rationale, course mapping, and handoff
  notes.
- `easystudy-brand-tokens.json` - app-aligned tokens for Figma variables.
- `../mobile/assets/easystudy-logo.svg` - app logo source.
- `../mobile/assets/android-icon-foreground.svg` - Android adaptive foreground.
- `../mobile/assets/easystudy-logo-monochrome.svg` - Android themed icon source.
