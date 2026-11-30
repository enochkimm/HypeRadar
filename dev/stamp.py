"""Stamp a version onto every local script and stylesheet reference before deploy.

    python dev/stamp.py site <version>

GitHub Pages lets browsers cache files for 10 minutes, and a normal reload keeps cached scripts.
Without a version, a browser can pair a new index.html with an old app.js and the page breaks.
This rewrites, in place:
  - href="x.css", src="x.js", href="x.js" in the HTML pages  ->  ...?v=<version>
  - from "./x.js" (static imports, in .js files and inline module scripts)  ->  from "./x.js?v=<version>"
Every reference to a module gets the same URL, so each module still loads once.
"""
import pathlib, re, sys

ATTR = re.compile(r'''((?:href|src)=")(\./)?([\w.-]+\.(?:js|css))(")''')
IMPORT = re.compile(r'''(from\s+")(\./[\w.-]+\.js)(")''')


def stamp(text, version, html):
    text = IMPORT.sub(lambda m: f"{m[1]}{m[2]}?v={version}{m[3]}", text)
    if html:
        text = ATTR.sub(lambda m: f"{m[1]}{m[2] or ''}{m[3]}?v={version}{m[4]}", text)
    return text


def main(root, version):
    root = pathlib.Path(root)
    for f in sorted(root.glob("*.html")) + sorted(root.glob("*.js")):
        before = f.read_text()
        after = stamp(before, version, f.suffix == ".html")
        if after != before:
            f.write_text(after)
            print(f"stamped {f.name}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
