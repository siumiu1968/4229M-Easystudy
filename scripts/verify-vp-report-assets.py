#!/usr/bin/env python3
"""Verify that the midterm report is using checked Visual Paradigm exports."""

from __future__ import annotations

import struct
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
REPORT_MD = ROOT / "deliverables" / "EasyStudy_Midterm_Report.md"
VP_PROJECT_FILE_DIR = ROOT / "docs" / "visual-paradigm" / "project-files"

REQUIRED_DFD_EXPORTS = {
    "context": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-context-vp-dataflow.png",
    "level0": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-level0-vp-dataflow.png",
    "level1-handover": ROOT / "docs" / "visual-paradigm" / "exports" / "easystudy-dfd-level1-handover-vp-dataflow.png",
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

    if not REPORT_MD.exists():
        errors.append(f"missing report markdown: {relative(REPORT_MD)}")
    else:
        report = REPORT_MD.read_text(encoding="utf-8")
        for local_ref in LOCAL_GENERATED_DFD_REFS:
            if local_ref in report:
                errors.append(f"report still references generated DFD image: {local_ref}")
        for path in REQUIRED_DFD_EXPORTS.values():
            ref = relative(path)
            if ref not in report:
                errors.append(f"report does not reference required VP export: {ref}")

    project_files = [
        path
        for path in VP_PROJECT_FILE_DIR.glob("*")
        if path.is_file() and path.name != ".gitkeep"
    ]
    if not project_files:
        errors.append(
            "missing saved VP project/source file under "
            f"{relative(VP_PROJECT_FILE_DIR)}"
        )

    if errors:
        print("VP report asset verification failed:")
        for error in errors:
            print(f"- {error}")
        return 1

    print("VP report asset verification passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
