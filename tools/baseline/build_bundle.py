#!/usr/bin/env python3
"""Turn a built site folder into the bundle the app carries inside it.

    build_bundle.py <site-dir> <out-dir>

Every file of the build becomes one <key>.body plus one line in index.txt:
    <sha1 of the url> \t <content type> \t <url>

The url keeps the site's own origin. The app never asks that origin for anything: it answers
every request from this folder, so the same folder works as the APK's seed and as an update
bundle pulled from the closed channel.
"""
import hashlib
import os
import shutil
import sys

SITE = "https://trading-from-zero-efh.pages.dev"

TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript",
    ".mjs": "application/javascript",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".mp4": "video/mp4",
    ".txt": "text/plain; charset=utf-8",
}

# Cloudflare reads these; the app has no server to read them from
SKIP = {"_headers", "_redirects", "_routes.json"}


def main(src, out):
    if not os.path.isfile(os.path.join(src, "index.html")):
        sys.exit("no index.html in " + src)
    if os.path.isdir(out):
        shutil.rmtree(out)
    os.makedirs(out)
    rows = []
    for root, dirs, files in os.walk(src):
        dirs.sort()
        for name in sorted(files):
            if name in SKIP or name.startswith("."):
                continue
            path = os.path.join(root, name)
            rel = os.path.relpath(path, src).replace(os.sep, "/")
            url = SITE + ("/" if rel == "index.html" else "/" + rel)
            key = hashlib.sha1(url.encode("utf-8")).hexdigest()
            ext = os.path.splitext(name)[1].lower()
            ctype = TYPES.get(ext, "application/octet-stream")
            shutil.copyfile(path, os.path.join(out, key + ".body"))
            rows.append((key, ctype, url))
    with open(os.path.join(out, "index.txt"), "w", encoding="utf-8") as fh:
        for key, ctype, url in rows:
            fh.write("%s\t%s\t%s\n" % (key, ctype, url))
    total = sum(os.path.getsize(os.path.join(out, f + ".body")) for f in [r[0] for r in rows])
    print("bundle: %d files, %.1f MB -> %s" % (len(rows), total / 1048576.0, out))
    for key, ctype, url in rows:
        print(" ", key[:12], ctype.split(";")[0], url)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: build_bundle.py <site-dir> <out-dir>")
    main(sys.argv[1], sys.argv[2])
