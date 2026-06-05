#!/usr/bin/env python3
"""Verify that the interim report generator uses checked Visual Paradigm exports."""

from __future__ import annotations

import struct
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
REPORT_BUILDER = ROOT / "scripts" / "build-interim-report.py"
VP_PROJECT_FILE_DIR = ROOT / "docs" / "visual-paradigm" / "project-files"

REQUIRED_DFD_EXPORTS = {
    "erd": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-erd-final.png",
    "context": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-context-vp-final.png",
    "level0": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-level0-vp-final.png",
    "level1-authentication": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-level1-authentication-vp-final.png",
    "level1-search-rooms": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-level1-search-rooms-vp-final.png",
    "level1-seat-registration": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-level1-seat-registration-vp-final.png",
    "level1-release-queue": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-level1-release-queue-vp-final.png",
    "level1-handover": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-level1-handover-vp-final.png",
    "level1-availability-report": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-level1-availability-report-vp-final.png",
}

LOCAL_GENERATED_DFD_REFS = (
    "docs/diagrams/dfd-context.png",
    "docs/diagrams/dfd-level0.png",
    "docs/diagrams/dfd-level1-handover.png",
)


def png_size(path: Path) -> tuple[int, int]:
    with path.open("rb") as handle:
        header = handle.read(24)
    if len(header) < 24 or header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        raise ValueError("not a PNG file")
    return struct.unpack(">II", header[16:24])


def relative(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def main() -> int:
    errors: list[str] = []

    for name, path in REQUIRED_DFD_EXPORTS.items():
        if not path.exists():
            errors.append(f"missing VP export for {name}: {relative(path)}")
            continue
        try:
            width, height = png_size(path)
        except ValueError as exc:
            errors.append(f"invalid VP export for {name}: {relative(path)} ({exc})")
            continue
        if width < 500 or height < 300:
            errors.append(f"VP export for {name} is suspiciously small: {relative(path)} ({width}x{height})")

    if not REPORT_BUILDER.exists():
        errors.append(f"missing report builder: {relative(REPORT_BUILDER)}")
    else:
        report_builder = REPORT_BUILDER.read_text(encoding="utf-8")
        for local_ref in LOCAL_GENERATED_DFD_REFS:
            if local_ref in report_builder:
                errors.append(f"report builder still references generated DFD image: {local_ref}")
        for path in REQUIRED_DFD_EXPORTS.values():
            if path.name not in report_builder:
                errors.append(f"report builder does not reference required VP export: {relative(path)}")

    project_files = [
        path
        for path in VP_PROJECT_FILE_DIR.glob("*")
        if path.is_file() and path.name != ".gitkeep"
    ]
    if errors:
        print("VP report asset verification failed:")
        for error in errors:
            print(f"- {error}")
        return 1

    if not project_files:
        print(f"VP project/source file not present under {relative(VP_PROJECT_FILE_DIR)}; final PNG exports are verified.")

    print("VP report asset verification passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
