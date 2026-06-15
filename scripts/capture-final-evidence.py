#!/usr/bin/env python3
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path
from textwrap import wrap

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = ROOT / "docs" / "screenshots"
VERIFY_TXT = SCREENSHOTS / "01-verify-script.txt"
VERIFY_PNG = SCREENSHOTS / "01-verify-script.png"
HEALTH_TXT = SCREENSHOTS / "02-backend-health.txt"
HEALTH_PNG = SCREENSHOTS / "02-backend-health.png"


def font(size: int, bold: bool = False) -> ImageFont.ImageFont:
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Supplemental/Menlo.ttc",
        "/Library/Fonts/Arial.ttf",
    ]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size=size)
    return ImageFont.load_default()


def render_terminal_png(title: str, body: str, output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    title_font = font(24, True)
    body_font = font(18)
    meta_font = font(15)
    width = 1480
    margin = 42
    line_height = 26
    wrapped_lines: list[str] = []
    for line in body.strip().splitlines():
        if not line:
            wrapped_lines.append("")
            continue
        wrapped_lines.extend(wrap(line, width=118, replace_whitespace=False) or [""])
    height = max(420, 134 + line_height * len(wrapped_lines))
    image = Image.new("RGB", (width, height), "#0B1220")
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((24, 24, width - 24, height - 24), radius=18, fill="#111827", outline="#334155", width=2)
    draw.ellipse((52, 52, 70, 70), fill="#F87171")
    draw.ellipse((82, 52, 100, 70), fill="#FBBF24")
    draw.ellipse((112, 52, 130, 70), fill="#34D399")
    draw.text((margin, 92), title, fill="#E5E7EB", font=title_font)
    y = 136
    for line in wrapped_lines:
        color = "#A7F3D0" if "passed" in line.lower() or "ok" in line.lower() else "#CBD5E1"
        if "error" in line.lower() or "failed" in line.lower():
            color = "#FCA5A5"
        draw.text((margin, y), line, fill=color, font=body_font)
        y += line_height
    draw.text((margin, height - 54), "Generated from live local command output for Final Report evidence.", fill="#94A3B8", font=meta_font)
    image.save(output)


def run_verify() -> str:
    proc = subprocess.run(
        ["./scripts/verify-demo.sh"],
        cwd=ROOT,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        check=False,
    )
    VERIFY_TXT.write_text(proc.stdout, encoding="utf-8")
    if proc.returncode != 0:
        render_terminal_png("./scripts/verify-demo.sh", proc.stdout, VERIFY_PNG)
        raise SystemExit(proc.returncode)
    render_terminal_png("./scripts/verify-demo.sh", proc.stdout, VERIFY_PNG)
    return proc.stdout


def capture_health() -> str:
    python_bin = ROOT / "backend" / ".venv" / "bin" / "python"
    if not python_bin.exists():
        python_bin = Path(sys.executable)
    code = """
import json
from fastapi.testclient import TestClient
from main import app

response = TestClient(app).get('/api/health')
print(json.dumps({'status_code': response.status_code, 'payload': response.json()}, ensure_ascii=False))
"""
    proc = subprocess.run(
        [str(python_bin), "-c", code],
        cwd=ROOT / "backend",
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        check=False,
    )
    if proc.returncode != 0:
        HEALTH_TXT.write_text(proc.stdout, encoding="utf-8")
        render_terminal_png("Backend health check", proc.stdout, HEALTH_PNG)
        raise SystemExit(proc.returncode)
    result = json.loads(proc.stdout)
    payload = result["payload"]
    text = "\n".join(
        [
            "GET /api/health",
            f"HTTP {result['status_code']}",
            json.dumps(payload, ensure_ascii=False, indent=2, sort_keys=True),
        ]
    )
    HEALTH_TXT.write_text(text + "\n", encoding="utf-8")
    render_terminal_png("Backend health check", text, HEALTH_PNG)
    if result["status_code"] != 200 or payload.get("status") != "ok":
        raise SystemExit("Backend health check failed")
    return text


def main() -> None:
    SCREENSHOTS.mkdir(parents=True, exist_ok=True)
    run_verify()
    capture_health()
    print(VERIFY_PNG.relative_to(ROOT))
    print(HEALTH_PNG.relative_to(ROOT))


if __name__ == "__main__":
    main()
