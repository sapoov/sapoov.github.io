"""Compile Typst articles into the Hugo content directory."""

import argparse
import json
import re
import subprocess
from datetime import date, time
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
TYPST_ROOT = ROOT / "blog"
POSTS = TYPST_ROOT / "posts"
BUILD = ROOT / ".build"
CONTENT = BUILD / "content" / "posts"
HTML_BODY = re.compile(r"<body(?:\s[^>]*)?>(.*?)</body>", re.DOTALL)


def render_post(source, typst, work_dir):
    options = ["--root", str(TYPST_ROOT), "--features", "html"]
    metadata = subprocess.check_output(
        [typst, "eval", *options, "--target", "html", "--in", str(source),
         "query(<post>).first().value"],
        text=True,
        encoding="utf-8",
    )
    metadata = json.loads(metadata)
    if not metadata.get("title"):
        raise ValueError(f"{source.name} requires a title")
    sort_timestamp = None
    if source.stem != "_index":
        published = metadata.get("date")
        try:
            valid_date = date.fromisoformat(published).isoformat() == published
        except (TypeError, ValueError) as error:
            raise ValueError(f"{source.name} requires a date in YYYY-MM-DD format") from error
        if not valid_date:
            raise ValueError(f"{source.name} requires a date in YYYY-MM-DD format")

        post_time = metadata.get("time")
        if post_time is None:
            sort_timestamp = f"{published}T00:00:00"
        else:
            try:
                if not re.fullmatch(r"[0-9]{2}:[0-9]{2}(?::[0-9]{2})?", post_time):
                    raise ValueError("invalid time format")
                sort_timestamp = f"{published}T{time.fromisoformat(post_time).isoformat()}"
            except (TypeError, ValueError) as error:
                raise ValueError(f"{source.name} requires a time in HH:MM or HH:MM:SS format") from error

    output = work_dir / source.with_suffix(".html").name
    subprocess.run([typst, "compile", *options, str(source), str(output)], check=True)
    body = HTML_BODY.search(output.read_text(encoding="utf-8"))
    if body is None:
        raise ValueError(f"Typst did not produce an HTML body for {source.name}")

    front_matter = {
        key: metadata[key]
        for key in ("title", "date", "description", "aliases")
        if metadata.get(key)
    }
    front_matter["params"] = {
        key: metadata[key]
        for key in ("author", "subtitle", "legacy_sources")
        if metadata.get(key)
    }
    if sort_timestamp is not None:
        front_matter["params"]["sort_timestamp"] = sort_timestamp
    output.write_text(
        json.dumps(front_matter, ensure_ascii=False) + "\n\n" + body[1] + "\n",
        encoding="utf-8",
    )
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--typst", default="typst", help="path to the Typst CLI")
    args = parser.parse_args()

    BUILD.mkdir(exist_ok=True)
    try:
        with TemporaryDirectory(dir=BUILD) as temporary:
            work_dir = Path(temporary)
            outputs = [render_post(post, args.typst, work_dir) for post in sorted(POSTS.glob("*.typ"))]
            CONTENT.mkdir(parents=True, exist_ok=True)
            generated = {output.name for output in outputs}
            for output in outputs:
                destination = CONTENT / output.name
                if not destination.exists() or destination.read_bytes() != output.read_bytes():
                    output.replace(destination)
            for stale in CONTENT.glob("*.html"):
                if stale.name not in generated:
                    stale.unlink(missing_ok=True)
    except (OSError, subprocess.CalledProcessError, ValueError) as error:
        parser.exit(1, f"Could not build Typst posts: {error}\n")


if __name__ == "__main__":
    main()
