# EasyStudy Agent Notes

This repository is shared by Group 1 members and may be edited by Codex,
Hermes, or other local coding agents. Read this file before changing code or
deliverables.

## Project Boundaries

- Active app source lives in `mobile/` and `backend/`.
- Final coursework documents live in `deliverables/`.
- Generated course packages live in `deliverables/final-submission/`.
- Code-only source packages live in `submission-packages/`.
- Evidence screenshots and generated proof files live in `docs/`.
- Local secrets must never be committed: `.env`, `.env.local`,
  `google-services.json`, `GoogleService-Info.plist`, Firebase service account
  JSON, local virtual environments, `node_modules`, build folders, and Expo
  cache.

## Safe Workflow

1. Pull latest `main` before editing.
2. Make focused source or document changes.
3. Run `./scripts/verify-demo.sh` before packaging.
4. Regenerate final documents/packages with scripts instead of hand-editing ZIP
   contents.
5. Check `git status --short` and avoid staging unrelated local files.
6. Push only after tests and package checks pass.

## Agent Skills

### Issue Tracker

Track work in GitHub Issues for `siumiu1968/4229M-Easystudio`. See
`docs/agents/issue-tracker.md`.

### Triage Labels

Use the default coursework-friendly labels: `needs-triage`, `needs-info`,
`ready-for-agent`, `ready-for-human`, and `wontfix`. See
`docs/agents/triage-labels.md`.

### Domain Docs

This is a single-context repo. Use this file, `README.md`, `CONTRIBUTING.md`,
and `docs/agents/domain.md` as the first read path for agents.

### UI Design Rules

本專案的 UI 一律遵循 [DESIGN.md](./DESIGN.md) 中定義元件規範，
禁止任意使用自訂間距與 hex 值等設計。新增或修改介面時，必須先查
`DESIGN.md` 的 tokens、spacing、typography、radius、shadow 與 component
規格，並優先使用既有 theme/design tokens；若確實需要新增 token，需同步說明
原因與適用範圍。

## Final Submission Rules

- Do not manually edit files inside a ZIP. Update the source folder, then rerun
  `python3 scripts/build-final-submission-packages.py`.
- If PDF files are regenerated from DOCX, copy the rendered PDF back into the
  course folder before running `python3 scripts/build-final-submission-packages.py --zip-only`.
- If source code changes after packaging, commit the changes first, then rerun
  `./scripts/package-code-only.sh` to create a new code-only ZIP.
- The combined all-course ZIP is convenient but large. Prefer uploading the
  per-course ZIP files to Moodle if there is a file-size limit.

## Current Honest Proof Boundaries

- Core Expo/FastAPI demo flow is verified by `./scripts/verify-demo.sh`.
- Docker backend build and `/api/health` proof exist under
  `docs/final-evidence/` and `deliverables/final-submission/ITP4231/evidence/`.
- Firebase Google Sign-In is a native-boundary item unless a real Google account
  token exchange and backend Firebase token verification are captured.
- Android local AI verification is a native-boundary item unless a supported
  Android AICore/Gemma-style runtime returns a successful verifier result.
