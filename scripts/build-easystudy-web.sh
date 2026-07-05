#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOBILE_DIR="$ROOT_DIR/mobile"
OUTPUT_DIR="${EASYSTUDY_WEB_OUTPUT_DIR:-$MOBILE_DIR/dist}"
BASE_PATH="${EASYSTUDY_WEB_BASE_PATH:-/easystudy}"

ENV_FILE="${EASYSTUDY_ENV_FILE:-$MOBILE_DIR/.env.local}"
if [ -f "$ENV_FILE" ]; then
  set -a
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  set +a
fi

API_URL="${EXPO_PUBLIC_API_URL:-https://aulama.org/easystudy-api/api}"

rm -rf "$OUTPUT_DIR"

(
  cd "$MOBILE_DIR"
  EXPO_PUBLIC_API_URL="$API_URL" npx expo export --clear -p web --output-dir "$OUTPUT_DIR"
)

python3 - "$OUTPUT_DIR" "$BASE_PATH" <<'PY'
from __future__ import annotations

import hashlib
import sys
from pathlib import Path

output_dir = Path(sys.argv[1]).resolve()
base_path = "/" + sys.argv[2].strip("/")
if base_path == "/":
    raise SystemExit(0)

text_suffixes = {".html", ".js", ".css"}

replacements = {
    'href="/favicon.ico"': f'href="{base_path}/favicon.ico"',
    'src="/_expo/': f'src="{base_path}/_expo/',
    'href="/_expo/': f'href="{base_path}/_expo/',
    '"/_expo/': f'"{base_path}/_expo/',
    "'/_expo/": f"'{base_path}/_expo/",
    '"/assets/': f'"{base_path}/assets/',
    "'/assets/": f"'{base_path}/assets/",
    'url(/assets/': f'url({base_path}/assets/',
    'url("/assets/': f'url("{base_path}/assets/',
    "url('/assets/": f"url('{base_path}/assets/",
}

favicon = output_dir / "favicon.ico"
favicon_version = hashlib.sha256(favicon.read_bytes()).hexdigest()[:12] if favicon.exists() else ""

for path in output_dir.rglob("*"):
    if not path.is_file() or path.suffix not in text_suffixes:
        continue
    content = path.read_text(encoding="utf-8")
    updated = content
    for old, new in replacements.items():
        updated = updated.replace(old, new)
    if path.name == "index.html" and favicon_version:
        updated = updated.replace(
            f'href="{base_path}/favicon.ico"',
            f'href="{base_path}/favicon.ico?v={favicon_version}"',
        )
    if updated != content:
        path.write_text(updated, encoding="utf-8")

print(f"Built EasyStudy web app at {output_dir} for base path {base_path}")
PY

python3 "$ROOT_DIR/scripts/build-room-image-audit-page.py" "$OUTPUT_DIR" "$BASE_PATH"
