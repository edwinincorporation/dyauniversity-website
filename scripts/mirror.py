#!/usr/bin/env python3
"""Copy the live dyauniversity.org static site (Next.js export) into ./site.

Crawls every page (index.html + index.txt RSC payload), then every same-origin
file referenced from HTML, RSC, CSS and JS (/_next/..., /images/..., PDFs ...).
Only reads from the live site; writes only into ./site.
"""
import os, re, sys, urllib.request, urllib.parse

ORIGIN = os.environ.get("SOURCE_ORIGIN", "https://www.dyauniversity.org")
OUT = os.environ.get("OUT_DIR", "site")
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 dyauniversity-website-mirror/1.0", "Accept": "*/*"}
FILE_EXT = r"(?:png|jpe?g|webp|svg|gif|ico|css|js|woff2?|ttf|otf|eot|pdf|mp4|webm|json|txt|xml|webmanifest|docx?|xlsx?)"
REF = re.compile(r"""(?:href|src)=["']([^"'#]+)["']|url\(\s*(?:&quot;|['"])?([^'")&]+)(?:&quot;|['"])?\s*\)|["'(;](/(?:_next|images|img|files|downloads|uploads|assets|static|docs|pdf)/[^"'()&\\\s]*)""", re.I)
SRCSET = re.compile(r'srcset=["\']([^"\']+)["\']', re.I)
NEXT_IN_TEXT = re.compile(r"(/_next/static/[A-Za-z0-9_\-./~%]+)")
STATIC_IN_TEXT = re.compile(r"""["'](/(?:images|img|files|downloads|uploads|assets|docs|pdf)/[^"'\\\s]+?\.""" + FILE_EXT + r""")["']""", re.I)
CHUNK_REL = re.compile(r"""["'](static/(?:chunks|css|media)/[A-Za-z0-9_\-./]+?\.(?:js|css|woff2?))["']""")

def fetch(path):
    url = urllib.parse.urljoin(ORIGIN, urllib.parse.quote(path, safe="/%?=&:~"))
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            body = r.read()
            print(r.status, len(body), path, flush=True)
            return r.status, body, r.headers.get("Content-Type", "")
    except urllib.error.HTTPError as e:
        print(e.code, path, flush=True)
        return e.code, b"", ""
    except Exception as e:
        print("ERR", path, repr(e), flush=True)
        return 0, b"", ""

def norm(ref, base):
    ref = ref.strip()
    if not ref or ref.startswith(("mailto:", "tel:", "javascript:", "data:", "#")):
        return None
    u = urllib.parse.urlparse(urllib.parse.urljoin(ORIGIN + base, ref))
    if u.netloc and u.netloc not in (urllib.parse.urlparse(ORIGIN).netloc, "dyauniversity.org", "www.dyauniversity.org"):
        return None
    return urllib.parse.unquote(u.path) or "/"

def is_file(p):
    return re.search(r"\." + FILE_EXT + r"$", p, re.I) is not None

def save(path, data):
    rel = path.lstrip("/")
    if path.endswith("/"):
        rel += "index.html"
    dest = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(dest) or ".", exist_ok=True)
    with open(dest, "wb") as f:
        f.write(data)

def refs_in(text, base):
    found = set()
    for m in REF.finditer(text):
        for g in m.groups():
            if g:
                n = norm(g, base)
                if n: found.add(n)
    for m in SRCSET.finditer(text):
        for part in m.group(1).split(","):
            n = norm(part.strip().split(" ")[0], base)
            if n: found.add(n)
    for rx in (NEXT_IN_TEXT, STATIC_IN_TEXT):
        for m in rx.finditer(text):
            found.add(m.group(1))
    for m in CHUNK_REL.finditer(text):
        found.add("/_next/" + m.group(1))
    return found

def main():
    st, _, _ = fetch("/")
    if st != 200:
        sys.exit(f"Cannot reach {ORIGIN} from here (status {st}) - is the site blocking this server?")
    pages, files = ["/"], []
    seen_pages, seen_files = {"/"}, set()
    failed = []
    while pages:
        p = pages.pop(0)
        st, body, _ = fetch(p)
        if st != 200:
            failed.append((p, st)); continue
        save(p, body)
        texts = [body.decode("utf-8", "replace")]
        txt_path = p + "index.txt" if p.endswith("/") else p + "/index.txt"
        st2, rsc, _ = fetch(txt_path)
        if st2 == 200:
            save(txt_path, rsc); texts.append(rsc.decode("utf-8", "replace"))
        for t in texts:
            for n in refs_in(t, p):
                if is_file(n):
                    if n not in seen_files: seen_files.add(n); files.append(n)
                else:
                    if not re.fullmatch(r"/[A-Za-z0-9_\-./]*", n): continue
                    if not n.endswith("/"): n += "/"
                    if n not in seen_pages and not n.startswith("/_next"):
                        seen_pages.add(n); pages.append(n)
    while files:
        f = files.pop(0)
        st, body, _ = fetch(f)
        if st != 200:
            failed.append((f, st)); continue
        save(f, body)
        if re.search(r"\.(css|js|json|txt|webmanifest)$", f):
            for n in refs_in(body.decode("utf-8", "replace"), f.rsplit("/", 1)[0] + "/"):
                if is_file(n) and n not in seen_files:
                    seen_files.add(n); files.append(n)
    for extra in ("/404.html", "/favicon.ico", "/robots.txt", "/sitemap.xml"):
        st, body, _ = fetch(extra)
        if st == 200: save(extra, body)
    print(f"pages={len(seen_pages)} files={len(seen_files)} failed={len(failed)}")
    for p, st in failed: print("  FAILED", st, p)
    if len(seen_pages) < 10:
        sys.exit("Too few pages copied - refusing to continue")

if __name__ == "__main__":
    main()
