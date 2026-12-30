"""Export a self-contained announcement and its embeddable article, with optional MP4 substitutions."""
import argparse
import hashlib
import json
from pathlib import Path
from shutil import copy2

ROOT = Path(__file__).resolve().parent


def between(html, key):
    start, end = f"<!-- {key} -->", f"<!-- /{key} -->"
    if html.count(start) != 1 or html.count(end) != 1:
        raise ValueError(f"Missing or ambiguous block: {key}")
    return html.split(start)[1].split(end)[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="New directory to create")
    parser.add_argument("--video-cover", action="store_true", help="Replace the SVG cover")
    parser.add_argument("--video-finale", action="store_true", help="Replace the Canvas finale")
    args = parser.parse_args()
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    fallback = (ROOT / "fallback.html").read_text(encoding="utf-8")
    files = {"announcement.css", "playback.js", "assets/checks.svg"}
    files.update("assets/" + f.name for f in (ROOT / "assets").glob("font-*.woff2"))
    films = {f"film-{i}" for i in range(4)}
    for block, use_video, dependencies in [
        ("COVER", args.video_cover, ("live/cover.css", "live/gsap.min.js", "live/cover.js")),
        ("FINALE", args.video_finale, ("live/finale.js",)),
    ]:
        if use_video:
            html = html.replace(between(html, block), between(fallback, block))
            html = "".join(line for line in html.splitlines(True) if not any(dep in line for dep in dependencies))
            films.update(block.lower() + "-" + size for size in ("wide", "mobile"))
        else:
            files.update(dependencies)
    if args.video_cover and args.video_finale:
        html = fallback
    else:
        files.update("assets/" + f.name for f in (ROOT / "assets").glob("cover-*.webp"))
        if sum(f.endswith(".webp") for f in files) != 6:
            parser.error("Both live blocks require all six WebP sprites")
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    for key in sorted(films):
        movie = manifest["video"][key]
        src = movie["src"]
        if src not in html or hashlib.sha256((ROOT / src).read_bytes()).hexdigest() != movie["sha256"]:
            parser.error(f"Check video path or checksum: {src}")
        files.update([src, movie["poster"]])
    for name in files:
        if not (ROOT / name).is_file():
            parser.error(f"Missing file: {name}")
    if args.output.exists():
        parser.error(f"Choose an unused output path: {args.output}")
    args.output.mkdir(parents=True)
    for name in sorted(files):
        target = args.output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        copy2(ROOT / name, target)
    article = html.split("<!-- BEGIN TAKEDO -->")[1].split("<!-- END TAKEDO -->")[0].strip()
    (args.output / "article.html").write_text(article + "\n", encoding="utf-8")
    (args.output / "index.html").write_text(html, encoding="utf-8")
    print(f"{args.output} — {len(films)} MP4, {len(html.encode('utf-8'))} HTML bytes")


if __name__ == "__main__":
    main()
