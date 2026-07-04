#!/usr/bin/env python3
from __future__ import annotations

import hashlib
import html
import json
import shutil
import sys
import urllib.request
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parents[1]
ROOM_COVER_DIR = ROOT_DIR / "mobile" / "assets" / "room-covers"
ATTRIBUTION_PATH = ROOM_COVER_DIR / "ATTRIBUTION.json"


CANDIDATES: dict[str, list[dict[str, str]]] = {
    "tuen-mun-public-library-study-room": [
        {
            "title": "HK 屯門公共圖書館 Tuen Mun Public Library Students' Study Room Dec-2017 IX1.jpg",
            "source": "https://commons.wikimedia.org/wiki/File:HK_%E5%B1%AF%E9%96%80%E5%85%AC%E5%85%B1%E5%9C%96%E6%9B%B8%E9%A4%A8_Tuen_Mun_Public_Library_Students%27_Study_Room_Dec-2017_IX1.jpg",
            "download": "https://upload.wikimedia.org/wikipedia/commons/4/49/HK_%E5%B1%AF%E9%96%80%E5%85%AC%E5%85%B1%E5%9C%96%E6%9B%B8%E9%A4%A8_Tuen_Mun_Public_Library_Students%27_Study_Room_Dec-2017_IX1.jpg",
            "status": "exact-study-room",
        }
    ],
    "yuen-long-public-library-study-room": [
        {
            "title": "HK 元朗政府合署 Yuen Long Government Offices 元朗公共圖書館 自修室 Public Library Study Room June 2016 DSC 001.jpg",
            "source": "https://commons.wikimedia.org/wiki/File:HK_%E5%85%83%E6%9C%97%E6%94%BF%E5%BA%9C%E5%90%88%E7%BD%B2_Yuen_Long_Government_Offices_%E5%85%83%E6%9C%97%E5%85%AC%E5%85%B1%E5%9C%96%E6%9B%B8%E9%A4%A8_%E8%87%AA%E4%BF%AE%E5%AE%A4_Public_Library_Study_Room_June_2016_DSC_001.jpg",
            "download": "https://upload.wikimedia.org/wikipedia/commons/5/59/HK_%E5%85%83%E6%9C%97%E6%94%BF%E5%BA%9C%E5%90%88%E7%BD%B2_Yuen_Long_Government_Offices_%E5%85%83%E6%9C%97%E5%85%AC%E5%85%B1%E5%9C%96%E6%9B%B8%E9%A4%A8_%E8%87%AA%E4%BF%AE%E5%AE%A4_Public_Library_Study_Room_June_2016_DSC_001.jpg",
            "status": "exact-study-room",
        }
    ],
    "tsuen-wan-public-library-study-room": [
        {
            "title": "HK 荃灣公共圖書館 Tsuen Wan Public Library study room sign n opening hours Jan 2017 Lnv2.jpg",
            "source": "https://commons.wikimedia.org/wiki/File:HK_%E8%8D%83%E7%81%A3%E5%85%AC%E5%85%B1%E5%9C%96%E6%9B%B8%E9%A4%A8_Tsuen_Wan_Public_Library_study_room_sign_n_opening_hours_Jan_2017_Lnv2.jpg",
            "download": "https://upload.wikimedia.org/wikipedia/commons/5/59/HK_%E8%8D%83%E7%81%A3%E5%85%AC%E5%85%B1%E5%9C%96%E6%9B%B8%E9%A4%A8_Tsuen_Wan_Public_Library_study_room_sign_n_opening_hours_Jan_2017_Lnv2.jpg",
            "status": "same-library-evidence",
        }
    ],
    "kowloon-public-library-study-room": [
        {
            "title": "HKPL KC.jpg",
            "source": "https://commons.wikimedia.org/wiki/File:HKPL_KC.jpg",
            "download": "https://upload.wikimedia.org/wikipedia/commons/c/c7/HKPL_KC.jpg",
            "status": "same-library-exterior",
        }
    ],
    "shek-tong-tsui-public-library-study-room": [
        {
            "title": "HK STT Shek Tong Tsui Municipal Services Building Shek Tong Tsui Library Study Room October 2025 N13P 01.jpg",
            "source": "https://commons.wikimedia.org/wiki/File:HK_STT_Shek_Tong_Tsui_Municipal_Services_Building_Shek_Tong_Tsui_Library_Study_Room_October_2025_N13P_01.jpg",
            "download": "https://upload.wikimedia.org/wikipedia/commons/d/d6/HK_STT_Shek_Tong_Tsui_Municipal_Services_Building_Shek_Tong_Tsui_Library_Study_Room_October_2025_N13P_01.jpg",
            "status": "newer-exact-study-room",
        }
    ],
}


def esc(value: object) -> str:
    return html.escape("" if value is None else str(value), quote=True)


def source_page_from_title(title: str) -> str:
    if title.startswith("File:"):
        return "https://commons.wikimedia.org/wiki/" + title.replace(" ", "_")
    return ""


def is_study_room_title(title: str) -> bool:
    lowered = title.lower().replace("_", " ").replace("-", " ")
    return any(
        token in lowered
        for token in ("study room", "self study", "student study", "students' study", "selft study")
    ) or "自修室" in title


def current_status(entry: dict[str, str]) -> tuple[str, str, str]:
    exact_room = entry.get("source_room_id") == entry.get("room_id")
    title = entry.get("commons_title", "")
    if exact_room and is_study_room_title(title):
        return ("Exact study room", "ok", "該圖片來源指向同一間圖書館的自修室。")
    if exact_room:
        return ("Same library", "warn", "來源是同一間圖書館，但標題未能確認是自修室。")
    return ("Fallback", "bad", "現用圖片借用了其他圖書館/自修室，相片不應直接當作該館代表圖。")


def candidate_label(status: str) -> tuple[str, str]:
    labels = {
        "exact-study-room": ("候選：精準自修室", "ok"),
        "newer-exact-study-room": ("候選：較新精準自修室", "ok"),
        "same-library-evidence": ("候選：同館自修室證據", "warn"),
        "same-library-exterior": ("候選：同館外觀", "warn"),
    }
    return labels.get(status, ("候選：需人工確認", "warn"))


def copy_current_images(output_dir: Path, entries: list[dict[str, str]]) -> dict[str, str]:
    target_dir = output_dir / "room-image-audit" / "current"
    target_dir.mkdir(parents=True, exist_ok=True)
    paths: dict[str, str] = {}
    for entry in entries:
        src = ROOM_COVER_DIR / entry["file"]
        dst = target_dir / entry["file"]
        shutil.copy2(src, dst)
        paths[entry["room_id"]] = f"room-image-audit/current/{entry['file']}"
    return paths


def download_candidate_images(output_dir: Path) -> dict[tuple[str, int], str]:
    target_dir = output_dir / "room-image-audit" / "candidates"
    target_dir.mkdir(parents=True, exist_ok=True)
    paths: dict[tuple[str, int], str] = {}
    for room_id, candidates in CANDIDATES.items():
        for index, candidate in enumerate(candidates):
            suffix = Path(candidate["download"]).suffix or ".jpg"
            dst = target_dir / f"{room_id}-{index + 1}{suffix}"
            if not dst.exists():
                request = urllib.request.Request(
                    candidate["download"],
                    headers={"User-Agent": "EasyStudy image audit/1.0 (coursework prototype)"},
                )
                try:
                    with urllib.request.urlopen(request, timeout=45) as response:
                        dst.write_bytes(response.read())
                except Exception as exc:
                    print(f"warning: candidate download failed for {room_id}: {exc}", file=sys.stderr)
                    paths[(room_id, index)] = candidate["download"]
                    continue
            paths[(room_id, index)] = f"room-image-audit/candidates/{dst.name}"
    return paths


def duplicate_map(entries: list[dict[str, str]]) -> dict[str, list[str]]:
    hashes: dict[str, list[str]] = {}
    for entry in entries:
        data = (ROOM_COVER_DIR / entry["file"]).read_bytes()
        digest = hashlib.sha256(data).hexdigest()
        hashes.setdefault(digest, []).append(entry["room_id"])
    return {digest: ids for digest, ids in hashes.items() if len(ids) > 1}


def build_page(output_dir: Path, base_path: str) -> None:
    entries = json.loads(ATTRIBUTION_PATH.read_text(encoding="utf-8"))
    current_paths = copy_current_images(output_dir, entries)
    candidate_paths = download_candidate_images(output_dir)
    duplicates = duplicate_map(entries)
    duplicate_room_ids = {room_id for ids in duplicates.values() for room_id in ids}
    exact_study = 0
    same_library = 0
    fallback = 0
    rows = []

    for entry in entries:
        status_label, status_class, status_note = current_status(entry)
        if status_class == "ok":
            exact_study += 1
        elif status_class == "warn":
            same_library += 1
        else:
            fallback += 1
        source_url = entry.get("source") or source_page_from_title(entry.get("commons_title", ""))
        duplicate_note = ""
        if entry["room_id"] in duplicate_room_ids:
            duplicate_note = '<span class="flag duplicate">檔案重複</span>'
        candidate_html = '<div class="candidate empty">暫未找到比現用圖更好的可追溯候選。</div>'
        if entry["room_id"] in CANDIDATES:
            pieces = []
            for index, candidate in enumerate(CANDIDATES[entry["room_id"]]):
                candidate_label_text, candidate_class = candidate_label(candidate["status"])
                candidate_path = candidate_paths[(entry["room_id"], index)]
                img_src = candidate_path if candidate_path.startswith("http") else f"{base_path}/{candidate_path}"
                pieces.append(
                    f"""
                    <figure class="candidate">
                      <img src="{esc(img_src)}" alt="{esc(candidate['title'])}" loading="lazy" />
                      <figcaption>
                        <span class="flag {candidate_class}">{esc(candidate_label_text)}</span>
                        <a href="{esc(candidate['source'])}" target="_blank" rel="noreferrer">來源</a>
                        <span>{esc(candidate['title'])}</span>
                      </figcaption>
                    </figure>
                    """
                )
            candidate_html = "\n".join(pieces)

        rows.append(
            f"""
            <article class="room-card">
              <div class="room-title">
                <div>
                  <h2>{esc(entry['room_name_zh'])}</h2>
                  <p>{esc(entry['room_name'])}</p>
                </div>
                <div class="status-stack">
                  <span class="flag {status_class}">{esc(status_label)}</span>
                  {duplicate_note}
                </div>
              </div>
              <div class="media-grid">
                <figure>
                  <img src="{esc(base_path + '/' + current_paths[entry['room_id']])}" alt="{esc(entry['room_name_zh'])} 現用圖片" loading="lazy" />
                  <figcaption>
                    <strong>現用圖片</strong>
                    <span>{esc(status_note)}</span>
                    <span>source_room_id: {esc(entry.get('source_room_id'))}</span>
                    <a href="{esc(source_url)}" target="_blank" rel="noreferrer">現用來源</a>
                  </figcaption>
                </figure>
                {candidate_html}
              </div>
            </article>
            """
        )

    html_text = f"""<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>EasyStudy 自修室圖片審計</title>
  <style>
    :root {{
      color-scheme: dark;
      --bg: #020617;
      --panel: rgba(15, 23, 42, 0.82);
      --panel-strong: rgba(15, 23, 42, 0.96);
      --border: rgba(148, 163, 184, 0.22);
      --text: #f8fafc;
      --muted: #94a3b8;
      --cyan: #67e8f9;
      --green: #34d399;
      --amber: #fbbf24;
      --red: #fb7185;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      background:
        radial-gradient(circle at 12% 0%, rgba(34, 197, 94, 0.18), transparent 35%),
        radial-gradient(circle at 90% 12%, rgba(14, 165, 233, 0.24), transparent 38%),
        linear-gradient(180deg, #020617, #061521 48%, #031318);
      color: var(--text);
      font-family: Fira Sans, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans TC", sans-serif;
      min-height: 100vh;
    }}
    main {{ margin: 0 auto; max-width: 1180px; padding: 44px 20px 72px; }}
    header {{
      border: 1px solid var(--border);
      border-radius: 28px;
      background: linear-gradient(135deg, rgba(15, 23, 42, 0.94), rgba(8, 47, 73, 0.68));
      box-shadow: 0 30px 90px rgba(0, 0, 0, 0.34);
      overflow: hidden;
      padding: 30px;
      position: relative;
    }}
    header:after {{
      background: radial-gradient(circle, rgba(103, 232, 249, 0.25), transparent 55%);
      content: "";
      height: 260px;
      position: absolute;
      right: -80px;
      top: -80px;
      width: 260px;
    }}
    h1 {{ font-size: clamp(34px, 5vw, 60px); letter-spacing: -0.055em; line-height: 1.05; margin: 0; max-width: 980px; }}
    .lede {{ color: #cbd5e1; font-size: 17px; font-weight: 700; line-height: 1.7; margin: 18px 0 0; max-width: 760px; }}
    .metrics {{ display: grid; gap: 12px; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 22px 0 34px; }}
    .metric {{
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 16px;
    }}
    .metric strong {{ display: block; font-size: 28px; }}
    .metric span {{ color: var(--muted); font-size: 13px; font-weight: 800; }}
    .section-note {{
      color: #cbd5e1;
      font-size: 14px;
      font-weight: 750;
      line-height: 1.7;
      margin: 0 0 18px;
    }}
    .room-list {{ display: grid; gap: 18px; }}
    .room-card {{
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 24px;
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.25);
      padding: 16px;
    }}
    .room-title {{ align-items: flex-start; display: flex; gap: 14px; justify-content: space-between; margin-bottom: 14px; }}
    h2 {{ font-size: 24px; letter-spacing: -0.03em; margin: 0; }}
    .room-title p {{ color: var(--muted); font-size: 14px; font-weight: 800; margin: 4px 0 0; }}
    .status-stack {{ align-items: flex-end; display: flex; flex-direction: column; gap: 8px; }}
    .flag {{
      border: 1px solid currentColor;
      border-radius: 999px;
      display: inline-flex;
      font-size: 12px;
      font-weight: 950;
      letter-spacing: 0.02em;
      padding: 7px 10px;
      white-space: nowrap;
    }}
    .ok {{ background: rgba(52, 211, 153, 0.14); color: var(--green); }}
    .warn {{ background: rgba(251, 191, 36, 0.14); color: var(--amber); }}
    .bad, .duplicate {{ background: rgba(251, 113, 133, 0.14); color: var(--red); }}
    .media-grid {{ display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }}
    figure {{
      background: var(--panel-strong);
      border: 1px solid rgba(148, 163, 184, 0.16);
      border-radius: 20px;
      margin: 0;
      overflow: hidden;
    }}
    img {{ aspect-ratio: 16 / 10; display: block; height: auto; object-fit: cover; width: 100%; }}
    figcaption {{ display: grid; gap: 7px; padding: 12px; }}
    figcaption strong {{ font-size: 14px; }}
    figcaption span, figcaption a {{ color: var(--muted); font-size: 12px; font-weight: 800; line-height: 1.45; overflow-wrap: anywhere; }}
    figcaption a {{ color: var(--cyan); text-decoration: none; }}
    .candidate.empty {{
      align-items: center;
      background: rgba(15, 23, 42, 0.62);
      border: 1px dashed rgba(148, 163, 184, 0.34);
      border-radius: 20px;
      color: var(--muted);
      display: flex;
      font-size: 14px;
      font-weight: 850;
      min-height: 220px;
      padding: 18px;
    }}
    @media (max-width: 800px) {{
      main {{ padding: 26px 14px 54px; }}
      header {{ padding: 22px; }}
      .metrics {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }}
      .media-grid {{ grid-template-columns: 1fr; }}
      .room-title {{ flex-direction: column; }}
      .status-stack {{ align-items: flex-start; flex-direction: row; flex-wrap: wrap; }}
    }}
  </style>
</head>
<body>
  <main>
    <header>
      <h1>EasyStudy 自修室圖片審計</h1>
      <p class="lede">此頁只用作核對圖片來源，不會出現在 App 導航。目標是確認每間圖書館目前用的圖片是否真實對應該館，以及列出可追溯候選圖。</p>
    </header>
    <section class="metrics" aria-label="圖片審計摘要">
      <div class="metric"><strong>{len(entries)}</strong><span>自修室總數</span></div>
      <div class="metric"><strong>{exact_study}</strong><span>現用圖確認為該館自修室</span></div>
      <div class="metric"><strong>{same_library}</strong><span>同館但未確認自修室</span></div>
      <div class="metric"><strong>{fallback}</strong><span>fallback / 借用其他館</span></div>
    </section>
    <p class="section-note">判斷方式：優先看 `source_room_id` 是否等於該房間 ID，再看 Commons 標題是否包含 Study Room / Self-study / 自修室。Google 圖片結果不直接搬入，因為無法保證授權；候選圖以 Wikimedia Commons 等可追溯來源為主。</p>
    <section class="room-list">
      {''.join(rows)}
    </section>
  </main>
</body>
</html>
"""
    (output_dir / "room-images.html").write_text(html_text, encoding="utf-8")
    summary = {
        "total": len(entries),
        "exact_study_room_current": exact_study,
        "same_library_current": same_library,
        "fallback_current": fallback,
        "duplicate_groups": list(duplicates.values()),
        "candidate_rooms": sorted(CANDIDATES),
    }
    (output_dir / "room-image-audit" / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("usage: build-room-image-audit-page.py <output_dir> <base_path>")
    output_dir = Path(sys.argv[1]).resolve()
    base_path = "/" + sys.argv[2].strip("/")
    if base_path == "/":
        base_path = ""
    build_page(output_dir, base_path)
    print(f"Built room image audit page at {output_dir / 'room-images.html'}")


if __name__ == "__main__":
    main()
