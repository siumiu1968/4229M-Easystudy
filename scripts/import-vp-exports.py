#!/usr/bin/env python3
"""Import manually exported Visual Paradigm DFD assets into the coursework tree."""

from __future__ import annotations

import argparse
import shutil
import struct
import subprocess
import sys
from datetime import datetime
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
EXPORT_DIR = ROOT / "docs" / "visual-paradigm" / "exports"
PROJECT_FILE_DIR = ROOT / "docs" / "visual-paradigm" / "project-files"
REFERENCE_DIR = ROOT / "docs" / "visual-paradigm" / "reference"
GENERATED_DIAGRAM_DIR = ROOT / "docs" / "diagrams"
DEFAULT_DOWNLOADS_DIR = Path.home() / "Downloads"

REQUIRED_EXPORTS = {
    "context": EXPORT_DIR / "easystudy-dfd-context-vp-dataflow.png",
    "level0": EXPORT_DIR / "easystudy-dfd-level0-vp-dataflow.png",
    "level1": EXPORT_DIR / "easystudy-dfd-level1-handover-vp-dataflow.png",
}


def relative(path: Path) -> str:
    try:
        return path.relative_to(ROOT).as_posix()
    except ValueError:
        return str(path)


def png_size(path: Path) -> tuple[int, int]:
    with path.open("rb") as handle:
        header = handle.read(24)
    if len(header) < 24 or header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        raise ValueError("not a PNG file")
    return struct.unpack(">II", header[16:24])


def assert_not_reference_image(path: Path) -> None:
    resolved = path.resolve()
    forbidden_dirs = (REFERENCE_DIR.resolve(), GENERATED_DIAGRAM_DIR.resolve())
    if any(resolved.is_relative_to(directory) for directory in forbidden_dirs):
        raise ValueError(
            f"{relative(path)} is a generated/reference image. Export the rebuilt diagram from VP Online instead."
        )
    lowered = path.name.lower()
    if "reference" in lowered or "candidate" in lowered:
        raise ValueError(
            f"{relative(path)} looks like a reference/candidate image. Export the final native VP diagram instead."
        )


def backup_existing(path: Path) -> None:
    if not path.exists():
        return
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup = path.with_suffix(f".{stamp}.bak{path.suffix}")
    shutil.copy2(path, backup)
    print(f"Backed up existing {relative(path)} -> {relative(backup)}")


def import_png(kind: str, source: Path) -> None:
    if not source.exists():
        raise FileNotFoundError(source)
    assert_not_reference_image(source)
    width, height = png_size(source)
    if width < 500 or height < 300:
        raise ValueError(f"{source} is suspiciously small ({width}x{height})")
    target = REQUIRED_EXPORTS[kind]
    target.parent.mkdir(parents=True, exist_ok=True)
    backup_existing(target)
    shutil.copy2(source, target)
    print(f"Imported {kind} VP PNG ({width}x{height}) -> {relative(target)}")


def import_project_file(source: Path) -> None:
    if not source.exists():
        raise FileNotFoundError(source)
    PROJECT_FILE_DIR.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    target = PROJECT_FILE_DIR / f"{stamp}-{source.name}"
    shutil.copy2(source, target)
    print(f"Saved VP project/source file -> {relative(target)}")


def all_required_exports_exist() -> bool:
    return all(path.exists() for path in REQUIRED_EXPORTS.values())


def run_checked(command: list[str]) -> None:
    print(f"$ {' '.join(command)}")
    subprocess.run(command, cwd=ROOT, check=True)


def classify_download_candidate(path: Path) -> str | None:
    suffix = path.suffix.lower()
    name = path.name.lower()
    if suffix in {".vpp", ".vpd", ".vp", ".drawio"}:
        return "VP project/source candidate"
    if suffix != ".png":
        return None
    if "easystudy erd-easystudy dfd" in name:
        return "reject: imported BlockDiagram export"
    if "reference" in name or "candidate" in name:
        return "reject: generated/reference/candidate naming"
    if "context" in name:
        return "possible context VP PNG"
    if "level 0" in name or "level0" in name:
        return "possible level0 VP PNG"
    if "level 1" in name or "level1" in name or "handover" in name:
        return "possible level1 VP PNG"
    if name.startswith("untitled"):
        return "unknown VP PNG, inspect before import"
    return None


def discover_downloads(directory: Path, limit: int) -> None:
    if not directory.exists():
        raise FileNotFoundError(directory)

    candidates: list[tuple[float, Path, str]] = []
    for path in directory.rglob("*"):
        if not path.is_file():
            continue
        classification = classify_download_candidate(path)
        if classification is None:
            continue
        candidates.append((path.stat().st_mtime, path, classification))

    candidates.sort(reverse=True, key=lambda item: item[0])
    print(f"VP-related download candidates under {directory}:")
    if not candidates:
        print("- none found")
        return

    for mtime, path, classification in candidates[:limit]:
        stamp = datetime.fromtimestamp(mtime).strftime("%Y-%m-%d %H:%M:%S")
        size = path.stat().st_size
        print(f"- {stamp} | {size:>8} bytes | {classification} | {path}")


def main() -> int:
    parser = argparse.ArgumentParser(
        description=(
            "Copy manually exported VP Online PNGs into the required report paths. "
            "This refuses repo-generated reference images so the Midterm Report cannot accidentally use them."
        )
    )
    parser.add_argument(
        "--discover-downloads",
        nargs="?",
        const=DEFAULT_DOWNLOADS_DIR,
        type=Path,
        help="List likely VP downloads without importing anything. Defaults to ~/Downloads.",
    )
    parser.add_argument(
        "--discover-limit",
        type=int,
        default=30,
        help="Maximum rows to print with --discover-downloads.",
    )
    parser.add_argument("--context", type=Path, help="PNG exported from the VP Context DFD page")
    parser.add_argument("--level0", type=Path, help="PNG exported from the VP Level 0 DFD page")
    parser.add_argument("--level1", type=Path, help="PNG exported from the VP Level 1 Handover DFD page")
    parser.add_argument(
        "--vp-file",
        action="append",
        type=Path,
        default=[],
        help="Optional VP project/source/export file to save under docs/visual-paradigm/project-files/",
    )
    parser.add_argument(
        "--regenerate-report",
        action="store_true",
        help="Run the coursework generator and VP asset verifier after imports. Requires all three final VP PNGs.",
    )
    args = parser.parse_args()

    imports = {
        "context": args.context,
        "level0": args.level0,
        "level1": args.level1,
    }
    if args.discover_downloads is None and not any(imports.values()) and not args.vp_file:
        parser.print_help()
        print()
        print("Example:")
        print(
            "  python3 scripts/import-vp-exports.py "
            "--level0 ~/Downloads/level0.png "
            "--level1 ~/Downloads/level1.png "
            "--vp-file ~/Downloads/EasyStudy-DFD.vpp "
            "--regenerate-report"
        )
        return 2

    try:
        if args.discover_downloads is not None:
            discover_downloads(args.discover_downloads.expanduser(), args.discover_limit)

        for kind, source in imports.items():
            if source is not None:
                import_png(kind, source.expanduser())
        for source in args.vp_file:
            import_project_file(source.expanduser())

        if args.regenerate_report:
            if not all_required_exports_exist():
                missing = [relative(path) for path in REQUIRED_EXPORTS.values() if not path.exists()]
                raise RuntimeError(
                    "Cannot regenerate report until all final VP PNG exports exist:\n- " + "\n- ".join(missing)
                )
            run_checked(["python3", "scripts/generate-coursework-deliverables.py"])
            run_checked(["python3", "scripts/verify-vp-report-assets.py"])
    except Exception as exc:
        print(f"VP import failed: {exc}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    sys.exit(main())
