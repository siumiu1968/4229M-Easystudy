#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [[ -x "$ROOT_DIR/backend/.venv/bin/python" ]]; then
  PYTHON_BIN="$ROOT_DIR/backend/.venv/bin/python"
else
  PYTHON_BIN="${PYTHON:-python3}"
fi

echo "== EasyStudy backend flow tests =="
"$PYTHON_BIN" -m pytest backend/tests/test_demo_flow.py -q

echo
echo "== EasyStudy mobile typecheck =="
(cd mobile && npx tsc --noEmit --pretty false)

echo
echo "== EasyStudy design token check =="
node -e "JSON.parse(require('fs').readFileSync('design/easystudy-brand-tokens.json', 'utf8')); console.log('design tokens JSON ok')"

if [[ ! -s design/easystudy-figma-import-preview.png ]]; then
  echo "Missing design/easystudy-figma-import-preview.png" >&2
  exit 1
fi

echo
echo "EasyStudy demo verification passed."
