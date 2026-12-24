#!/usr/bin/env python3
"""Add the University Portal script to every HTML page in ./site (idempotent)."""
import os, re, shutil
OUT = os.environ.get("OUT_DIR", "site")
TAG = '<script src="/portal-links.js" defer></script>'
shutil.copy("portal/portal-links.js", os.path.join(OUT, "portal-links.js"))
n = 0
for root, _, names in os.walk(OUT):
    for name in names:
        if not name.endswith(".html"): continue
        path = os.path.join(root, name)
        html = open(path, encoding="utf-8").read()
        if TAG in html: continue
        new, k = re.subn(r"</body>", TAG + "</body>", html, count=1, flags=re.I)
        if k:
            open(path, "w", encoding="utf-8").write(new); n += 1
print(f"portal script added to {n} pages")
