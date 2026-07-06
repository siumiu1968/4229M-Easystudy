#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

for tool in git zip unzip rg python3; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "$tool is required to build the code package." >&2
    exit 1
  fi
done

./scripts/verify-demo.sh

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Working tree has uncommitted changes. Commit or stash them before packaging." >&2
  git status --short >&2
  exit 1
fi

STAMP="$(date +%Y%m%d_%H%M%S)"
COMMIT="$(git rev-parse --short HEAD)"
PACKAGE_NAME="EasyStudy_Group1_CodeOnly_${STAMP}_${COMMIT}"
OUT_DIR="$ROOT_DIR/submission-packages"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/easystudy-code-only.XXXXXX")"
PACKAGE_DIR="$WORK_DIR/$PACKAGE_NAME"

cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

mkdir -p "$OUT_DIR" "$PACKAGE_DIR"

git archive --format=tar HEAD \
  README.md \
  AGENTS.md \
  CONTRIBUTING.md \
  .gitignore \
  .dockerignore \
  .gitattributes \
  docker-compose.yml \
  backend \
  mobile \
  design/easystudy-brand-tokens.json \
  design/easystudy-figma-import-preview.png \
  scripts/verify-demo.sh \
  scripts/verify-backend-flow.py \
  scripts/migrate-json-to-mysql.py \
  scripts/package-code-only.sh \
  | tar -x -C "$PACKAGE_DIR"

{
  echo "EasyStudy Group 1 Code-Only Package"
  echo
  echo "Generated at: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "Source commit: $COMMIT"
  echo "Branch: $(git branch --show-current)"
  echo
  echo "Included:"
  echo "- backend FastAPI source and backend tests"
  echo "- mobile Expo / React Native source, assets, native verifier module, and TypeScript config"
  echo "- repository collaboration notes for classmates using Codex or Hermes"
  echo "- Docker Compose setup for local API + web container smoke checks"
  echo "- MySQL schema and JSON-to-MySQL migration helper"
  echo "- design tokens needed by verify-demo"
  echo "- verification and code-only packaging scripts"
  echo
  echo "Excluded:"
  echo "- PowerPoint, Word, PDF, report, and presentation deliverables"
  echo "- node_modules, Python virtual environments, build folders, Expo cache"
  echo "- .env.local, Firebase service-account files, google-services.json, GoogleService-Info.plist"
} > "$PACKAGE_DIR/CODE_PACKAGE_README.txt"

{
  echo "Package: $PACKAGE_NAME.zip"
  echo "Source commit: $COMMIT"
  echo
  echo "Top-level contents:"
  find "$PACKAGE_DIR" -maxdepth 2 -mindepth 1 | sed "s#^$PACKAGE_DIR/##" | sort
} > "$PACKAGE_DIR/SOURCE_MANIFEST.txt"

(cd "$WORK_DIR" && zip -qr "$OUT_DIR/$PACKAGE_NAME.zip" "$PACKAGE_NAME")

ARCHIVE_LIST="$(mktemp "${TMPDIR:-/tmp}/easystudy-code-only-list.XXXXXX")"
trap 'rm -rf "$WORK_DIR" "$ARCHIVE_LIST"' EXIT
unzip -Z1 "$OUT_DIR/$PACKAGE_NAME.zip" > "$ARCHIVE_LIST"

if rg -n '\.(docx|pptx|pdf)$|(^|/)docs/|(^|/)deliverables/|(^|/)node_modules/|(^|/)\.venv|(^|/)\.expo/|google-services\.json|GoogleService-Info\.plist|\.env\.local$' "$ARCHIVE_LIST" >/dev/null; then
  echo "Code package contains forbidden deliverable, dependency, build, cache, or secret files:" >&2
  rg -n '\.(docx|pptx|pdf)$|(^|/)docs/|(^|/)deliverables/|(^|/)node_modules/|(^|/)\.venv|(^|/)\.expo/|google-services\.json|GoogleService-Info\.plist|\.env\.local$' "$ARCHIVE_LIST" >&2
  exit 1
fi

python3 - "$OUT_DIR/$PACKAGE_NAME.zip" <<'PY'
from __future__ import annotations

import re
import sys
import zipfile
from pathlib import PurePosixPath

zip_path = sys.argv[1]
private_key_marker = "-----BEGIN " + "PRIVATE KEY-----"
service_account_marker = "service" + "_account"
secret_patterns = [
    ("google_api_key", re.compile(r"AIza[0-9A-Za-z_-]{20,}")),
    ("service_account_private_key", re.compile(re.escape(private_key_marker))),
    ("firebase_service_account", re.compile(r'"type"\s*:\s*"' + service_account_marker + r'"')),
]
email_pattern = re.compile(r"\b[A-Z0-9._%+-]+@([A-Z0-9.-]+\.[A-Z]{2,})\b", re.IGNORECASE)
allowed_email_domains = {"stu.vtc.edu.hk", "example.com", "aulama.org", "demo.com"}
text_suffixes = {
    ".css",
    ".cjs",
    ".env",
    ".html",
    ".js",
    ".json",
    ".jsx",
    ".lock",
    ".md",
    ".mjs",
    ".py",
    ".sh",
    ".sql",
    ".svg",
    ".toml",
    ".ts",
    ".tsx",
    ".txt",
    ".xml",
    ".yaml",
    ".yml",
}
text_names = {
    ".gitattributes",
    ".gitignore",
    "CODE_PACKAGE_README.txt",
    "README.md",
    "SOURCE_MANIFEST.txt",
}
hits: list[tuple[str, str, str]] = []

with zipfile.ZipFile(zip_path) as zf:
    for info in zf.infolist():
        if info.is_dir():
            continue
        path = PurePosixPath(info.filename)
        if path.name not in text_names and path.suffix.lower() not in text_suffixes:
            continue
        data = zf.read(info.filename)
        text = data.decode("utf-8", errors="ignore")
        for label, pattern in secret_patterns:
            if pattern.search(text):
                hits.append((info.filename, label, pattern.pattern))
        for match in email_pattern.finditer(text):
            domain = match.group(1).lower()
            if domain not in allowed_email_domains:
                hits.append((info.filename, "non_school_email", match.group(0)))

if hits:
    print("Code package contains a possible secret or non-school email:", file=sys.stderr)
    for filename, label, value in hits:
        print(f"- {filename}: {label}: {value}", file=sys.stderr)
    raise SystemExit(1)
PY

cat > "$OUT_DIR/README.md" <<EOF
# EasyStudy Submission Packages

This folder stores GitHub-tracked submission zip packages for download and handoff.

Current code-only package:

- \`$PACKAGE_NAME.zip\`

The zip was generated from source commit \`$COMMIT\` using \`./scripts/package-code-only.sh\`.
The package script runs \`./scripts/verify-demo.sh\` before creating the zip and validates that no PowerPoint, Word, PDF, local env, Firebase config, dependency, build, or Expo cache files are included.

Only the current package should be tracked for final submission. Regenerate this
folder after the final source commit changes.
EOF

echo "Created $OUT_DIR/$PACKAGE_NAME.zip"
