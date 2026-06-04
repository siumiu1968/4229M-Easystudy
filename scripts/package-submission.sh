#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v git >/dev/null 2>&1; then
  echo "git is required to build the submission package." >&2
  exit 1
fi

if ! command -v zip >/dev/null 2>&1; then
  echo "zip is required to build the submission package." >&2
  exit 1
fi

./scripts/verify-demo.sh

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Working tree has uncommitted changes. Commit or stash them before packaging." >&2
  git status --short >&2
  exit 1
fi

STAMP="$(date +%Y%m%d_%H%M%S)"
COMMIT="$(git rev-parse --short HEAD)"
PACKAGE_NAME="EasyStudy_Group1_${STAMP}_${COMMIT}"
OUT_DIR="$ROOT_DIR/.submission"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/easystudy-submission.XXXXXX")"
PACKAGE_DIR="$WORK_DIR/$PACKAGE_NAME"

cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

mkdir -p "$OUT_DIR" "$PACKAGE_DIR"
git archive --format=tar HEAD | tar -x -C "$PACKAGE_DIR"

{
  echo "EasyStudy Group 1 Submission Package"
  echo
  echo "Generated at: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "Git commit: $COMMIT"
  echo "Branch: $(git branch --show-current)"
  echo
  echo "Group 1 members:"
  echo "- AU Chun Ngai / 歐駿毅"
  echo "- OU Qixi / 歐啟熙"
  echo "- CHAN Chun Hei / 陳俊熹"
  echo "- LAU Wai Shing / 劉煒承"
  echo
  echo "Included source:"
  echo "- backend FastAPI demo API"
  echo "- mobile Expo React Native app"
  echo "- design Figma import package"
  echo "- docs manual test and submission evidence checklist"
  echo "- scripts verify-demo and package-submission"
  echo
  echo "Excluded by design:"
  echo "- .git, node_modules, backend/.venv, mobile/.expo"
  echo "- .env.local, backend/data/*.json, Firebase service-account files"
  echo "- google-services.json, GoogleService-Info.plist, .DS_Store"
} > "$PACKAGE_DIR/SUBMISSION_MANIFEST.txt"

(cd "$WORK_DIR" && zip -qr "$OUT_DIR/$PACKAGE_NAME.zip" "$PACKAGE_NAME")

echo "Created $OUT_DIR/$PACKAGE_NAME.zip"
