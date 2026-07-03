#!/usr/bin/env python3
"""Generate the short EasyStudy final demo backup video.

The output is a screenshot-based MP4 backup for Moodle/presentation evidence.
It is not meant to replace a live demo. Update the slide list in this script
when the app's final demo route changes, then rerun the script and rebuild the
submission packages.
"""
from __future__ import annotations

import shutil
import subprocess
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = ROOT / "docs" / "screenshots"
OUT = ROOT / "docs" / "final-evidence"
FRAMES = OUT / "demo-video-frames"
VIDEO = OUT / "EasyStudy_Final_Demo_Backup.mp4"

BLUE = "#0B63A5"
TEAL = "#008C95"
INK = "#172033"
MUTED = "#5B6B7C"
BG = "#F3FBFC"


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/SFNS.ttf",
    ]
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size=size)
        except OSError:
            continue
    return ImageFont.load_default()


def wrap(draw: ImageDraw.ImageDraw, text: str, max_width: int, size: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    fnt = font(size)
    for word in words:
        proposed = f"{current} {word}".strip()
        if draw.textlength(proposed, font=fnt) <= max_width:
            current = proposed
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_text_block(draw: ImageDraw.ImageDraw, x: int, y: int, text: str, width: int, size: int, fill: str = INK, bold: bool = False, line_gap: int = 10) -> int:
    for line in wrap(draw, text, width, size):
        draw.text((x, y), line, fill=fill, font=font(size, bold))
        y += size + line_gap
    return y


def fit_image(path: Path, box: tuple[int, int]) -> Image.Image:
    image = Image.open(path).convert("RGB")
    image.thumbnail(box, Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", box, "white")
    canvas.paste(image, ((box[0] - image.width) // 2, (box[1] - image.height) // 2))
    return canvas


def make_slide(index: int, title: str, body: str, screenshot: str | None = None) -> Path:
    width, height = 1920, 1080
    canvas = Image.new("RGB", (width, height), BG)
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((96, 86, 1824, 994), radius=34, fill="white", outline="#C8D8E4", width=3)
    draw.text((150, 130), "EasyStudy Final Demo Backup", fill=TEAL, font=font(38, True))
    draw.text((150, 192), title, fill=BLUE, font=font(68, True))
    if screenshot:
        shot_path = SCREENSHOTS / screenshot
        if shot_path.exists():
            image = fit_image(shot_path, (520, 820))
            canvas.paste(image, (1230, 150))
        body_width = 940
    else:
        body_width = 1500
    y = draw_text_block(draw, 154, 300, body, body_width, 40, INK, False, 14)
    draw.rounded_rectangle((154, 850, 640, 920), radius=35, fill=BLUE)
    draw.text((202, 867), f"Slide {index:02d} · Final evidence", fill="white", font=font(30, True))
    out = FRAMES / f"frame-{index:03d}.png"
    canvas.save(out)
    return out


def main() -> None:
    if FRAMES.exists():
        shutil.rmtree(FRAMES)
    FRAMES.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    slides = [
        ("Project Overview", "EasyStudy helps students search public-library study rooms, understand occupancy, release seats, queue fairly, and complete handover records."),
        ("Aulama ID Login Screen", "The final app uses Aulama ID email/password fields with a separate Google account option. Native Google/Firebase sign-in remains a boundary if Google Play account setup blocks the demo.", "10-native-google-login-release-emulator.png"),
        ("Study Room Search", "Users can browse study rooms, search by area or name, favourite a room, and sort the list including nearest-first ordering.", "01-home-current.png"),
        ("Student Verification", "Student verification can use backend DashScope/Qwen-VL or manual review before seat actions and profile records.", "02-student-verification.png"),
        ("Release Queue", "A seat owner releases the current seat; another student can accept the open release queue.", "05-release-queue.png"),
        ("Handover Complete", "Both sides confirm the handover, and the completed result updates the profile history.", "06-handover-completed.png"),
        ("Profile Record", "The profile page shows current seat, completed handover records, verification state, and appeal/report support.", "07-profile-result.png"),
        ("Settings", "Language and appearance are grouped in Settings instead of crowding the bottom navigation.", "08-settings-language.png"),
        ("Focus Tools", "Focus tools provide a 25/5 Pomodoro timer and local foreground study sound options for Library ambience and Rain focus.", "09-focus-tools.png"),
        ("Testing Boundary", "Backend flow tests, mobile typecheck, design token check, health endpoint proof, Docker proof, Aulama/Firebase boundary screenshots, and Android AI fallback evidence support the final submission."),
    ]
    frames = [make_slide(idx, title, body, screenshot) for idx, (title, body, *rest) in enumerate(slides, start=1) for screenshot in [rest[0] if rest else None]]
    concat = OUT / "demo-video-input.txt"
    with concat.open("w", encoding="utf-8") as fh:
        for frame in frames:
            fh.write(f"file '{frame}'\n")
            fh.write("duration 7\n")
        fh.write(f"file '{frames[-1]}'\n")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat),
            "-vf",
            "fps=30,format=yuv420p",
            "-movflags",
            "+faststart",
            str(VIDEO),
        ],
        check=True,
    )
    print(VIDEO)


if __name__ == "__main__":
    main()
