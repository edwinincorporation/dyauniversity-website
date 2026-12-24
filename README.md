# dyauniversity.org — D.Y.A. International University website

Static copy of the university website (Next.js export) plus links to the **University Portal**
(Edwin University Portal ERP, `universityerp.delhicrest.in`, university web-name `dya`).
Served by **GitHub Pages**: every push to `main` deploys automatically (Actions → *Deploy website*).

| Folder / file | What it is |
|---|---|
| `site/` | The website files (copied from the live site by Actions → *Copy live site*) |
| `portal/portal-links.js` | Adds *Portal Login* (top bar), the floating *Student / Staff Login* button and portal sections on Apply Online, Admissions, Result Declaration, Examinations, Exam Time Table and Fee Structure pages |
| `scripts/mirror.py` | Copies the live site into `site/` |
| `scripts/inject.py` | Adds `portal-links.js` to every page at deploy time |

## Change something
* Portal address or university web-name: edit `PORTAL` / `ORG` at the top of `portal/portal-links.js`.
* Website text: edit the page in `site/<page>/index.html` (and `index.txt` for the same text when the page is opened from the menu).

## Domain (one-time, at the DNS of dyauniversity.org)
* `www` → CNAME `edwinincorporation.github.io`
* `@` → A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
Then in Settings → Pages → Custom domain enter `www.dyauniversity.org`, save, and tick **Enforce HTTPS**.
