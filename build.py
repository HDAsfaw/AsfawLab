#!/usr/bin/env python3
"""Build the AsfawLab website.

    python3 build.py                     build the site into _site/
    python3 build.py --preview           also write _preview/AsfawLab-preview.html,
                                         every page in one file, to send for review
    python3 build.py --base-url URL      the address the site is published at, such as
                                         https://asfawlab.github.io/website. Adds canonical
                                         links, link-preview images, sitemap.xml and a 404
                                         page that works at any depth. The GitHub workflow
                                         passes this in by itself.

Needs only Python 3.8 or later. It reads src/ and never changes it:

    src/site.json       navigation, page titles and descriptions, structured data
    src/template.html   what every page shares: head, header, footer
    src/pages/*.html    the content of each page
    src/assets/         styles, scripts, fonts and images, copied as they are

Before writing anything it checks that every link between pages and every
#anchor resolves, and that no id is used twice. It stops with exit code 1 if
not, so a broken change is never published.
"""
import argparse
import base64
import datetime as dt
import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
MONTHS = ["January", "February", "March", "April", "May", "June", "July",
          "August", "September", "October", "November", "December"]

SPRITE = """  <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></symbol>
      <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></symbol>
      <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.2A8 8 0 0 1 9.8 4 8 8 0 1 0 20 14.2z"/></symbol>
      <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>
      <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
      <symbol id="i-chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></symbol>
    </defs>
  </svg>"""

SCRIPTS = ["data.js", "site.js"]  # on every page; a page can add more in site.json
FONT_PRELOADS = ["archivo-latin-standard-normal.woff2", "stix-two-text-latin-wght-normal.woff2"]


def esc(s):
    return html.escape(s, quote=True)


def updated_date(given):
    """The date shown as "Updated …": given, else the last commit's, else today."""
    if given:
        return dt.date.fromisoformat(given)
    try:
        out = subprocess.run(["git", "-C", str(ROOT), "log", "-1", "--format=%cs"],
                             capture_output=True, text=True, timeout=10)
        if out.returncode == 0 and out.stdout.strip():
            return dt.date.fromisoformat(out.stdout.strip())
    except (OSError, ValueError, subprocess.SubprocessError):
        pass
    return dt.date.today()


def fill(template, values):
    out = template
    for key, value in values.items():
        out = out.replace("{{" + key + "}}", value)
    left = re.findall(r"\{\{\w+\}\}", out)
    if left:
        raise SystemExit(f"Unfilled placeholders in template.html: {sorted(set(left))}")
    return out


def check(site, mains):
    """Internal links resolve, anchors exist, ids are unique across the site."""
    problems = []
    ids = {}
    for key, body in mains.items():
        for m in re.finditer(r'\sid="([^"]+)"', body):
            ids.setdefault(m.group(1), []).append(key)
    for name, where in ids.items():
        if len(where) > 1:
            problems.append(f"id '{name}' is used {len(where)} times: {', '.join(where)}")
    files = {p["file"]: p["key"] for p in site["pages"]}
    generated = ("pub-", "project-", "search-", "i-")  # ids made by the scripts
    for key, body in mains.items():
        for m in re.finditer(r'href="([^"]+)"', body):
            href = html.unescape(m.group(1))
            if re.match(r"^(https?:|mailto:|tel:|data:)", href):
                continue
            mm = re.match(r"^([\w.-]+\.html)?(\?[^#]*)?(?:#(.*))?$", href)
            if not mm:
                problems.append(f"{key}: link not understood: {href}")
                continue
            target_file, _, anchor = mm.groups()
            target = files.get(target_file) if target_file else key
            if target_file and target is None:
                problems.append(f"{key}: link to a page that does not exist: {href}")
            elif anchor and not anchor.startswith(generated) and target in mains \
                    and f'id="{anchor}"' not in mains[target]:
                problems.append(f"{key}: link to a missing #anchor: {href}")
    return problems


def structured_data(site, page, base_url):
    name = page.get("structured_data")
    if not name:
        return ""
    data = json.loads(json.dumps(site["structured_data"][name]))
    if base_url:
        data["url"] = base_url + "/" + ("" if page["file"] == "index.html" else page["file"])
        if data.get("@type") == "ResearchOrganization":
            data["logo"] = base_url + "/assets/img/apple-touch-icon.png"
    body = json.dumps(data, ensure_ascii=False, indent=2).replace("</", "<\\/")
    return '  <script type="application/ld+json">\n' + body + "\n  </script>"


def head_meta(site, page, base_url):
    lines = []
    if page["key"] == "404":
        lines.append('  <meta name="robots" content="noindex">')
    if base_url:
        if page["key"] != "404":
            url = base_url + "/" + ("" if page["file"] == "index.html" else page["file"])
            lines.append(f'  <link rel="canonical" href="{esc(url)}">')
            lines.append(f'  <meta property="og:url" content="{esc(url)}">')
        image = base_url + "/" + site["social_image"]
        lines += [
            f'  <meta property="og:image" content="{esc(image)}">',
            '  <meta property="og:image:width" content="1200">',
            '  <meta property="og:image:height" content="630">',
            f'  <meta property="og:image:alt" content="{esc(site["social_image_alt"])}">',
            '  <meta name="twitter:card" content="summary_large_image">',
        ]
        lines += [f'  <link rel="preload" href="assets/fonts/{f}" as="font" type="font/woff2" crossorigin>'
                  for f in FONT_PRELOADS]
    return "\n".join(lines)


def render_nav(site, active):
    rows = []
    for item in site["nav"]:
        current = ' aria-current="page"' if item["key"] == active else ""
        rows.append(f'          <li><a href="{item["href"]}"{current}>{item["label"]}</a></li>')
    return "\n".join(rows)


def absolute_links(page_html, base_path):
    """For the 404 page, which GitHub serves at any depth: make the site's own
    links start from the site's root."""
    return re.sub(r'\b(href|src)="(?![a-zA-Z][\w+.-]*:|#|/)([^"]*)"',
                  lambda m: f'{m.group(1)}="{base_path}/{m.group(2)}"', page_html)


def build(args):
    site = json.loads((SRC / "site.json").read_text(encoding="utf-8"))
    template = (SRC / "template.html").read_text(encoding="utf-8")
    base_url = (args.base_url or "").strip().rstrip("/")
    if base_url and not re.match(r"^https?://", base_url):
        raise SystemExit("--base-url must start with http:// or https://")
    base_path = urlparse(base_url).path.rstrip("/") if base_url else ""
    form = site.get("contact_form") or {}
    form_key = (form.get("access_key") or "").strip()
    form_endpoint = (form.get("endpoint") or "").strip()
    if form_key:
        if not re.fullmatch(r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}", form_key):
            raise SystemExit("contact_form.access_key in src/site.json does not look like a Web3Forms key "
                             "(xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx). Paste it again, without spaces.")
        if not form_endpoint.startswith("https://"):
            raise SystemExit("contact_form.endpoint in src/site.json must start with https://")
    form_attrs = f' data-endpoint="{esc(form_endpoint)}" data-key="{esc(form_key)}"' if form_key else ""
    day = updated_date(args.updated)
    updated = f"{day.day} {MONTHS[day.month - 1]} {day.year}"

    mains = {}
    for page in site["pages"]:
        part = SRC / "pages" / page["file"]
        if not part.exists():
            raise SystemExit(f"site.json names {page['file']}, but src/pages/{page['file']} does not exist")
        mains[page["key"]] = part.read_text(encoding="utf-8").rstrip("\n")

    problems = check(site, mains)
    if problems:
        print("Nothing was built. Fix these first:")
        for p in problems:
            print("  -", p)
        return 1

    out = Path(args.out).resolve() if args.out else ROOT / "_site"
    if out == SRC or SRC in out.parents:
        raise SystemExit("--out must be outside src/")
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(SRC / "assets", out / "assets")

    def page_html(page, main, nav_key, scripts):
        return fill(template, {
            "title": esc(page["title"]),
            "description": esc(page["description"]),
            "page": page["key"],
            "head_meta": head_meta(site, page, base_url),
            "head_extra": structured_data(site, page, base_url),
            "sprite": SPRITE,
            "nav": render_nav(site, nav_key),
            "main": main,
            "scripts": scripts,
            "updated": updated,
            "contact_form": form_attrs,
        })

    for page in site["pages"]:
        names = SCRIPTS + page.get("scripts", [])
        doc = page_html(page, '  <main id="main">\n' + mains[page["key"]] + "\n  </main>", page["key"],
                        "\n".join(f'  <script src="assets/js/{n}" defer></script>' for n in names))
        if page["key"] == "404" and base_url:
            doc = absolute_links(doc, base_path)
        (out / page["file"]).write_text(doc, encoding="utf-8")

    listed = [p for p in site["pages"] if p.get("in_sitemap", True)]
    if base_url:
        urls = "".join(
            f"  <url><loc>{esc(base_url + '/' + ('' if p['file'] == 'index.html' else p['file']))}</loc>"
            f"<lastmod>{day.isoformat()}</lastmod></url>\n" for p in listed)
        (out / "sitemap.xml").write_text(
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n",
            encoding="utf-8")
        if not base_path:  # crawlers read robots.txt only at the root of a domain
            (out / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {base_url}/sitemap.xml\n",
                                            encoding="utf-8")

    print(f"Built {len(site['pages'])} pages into {out}")
    print(f"  updated {updated}" + (f", published at {base_url}/" if base_url else ", no --base-url: no sitemap"))
    print("  office hours form: " + (f"sends messages through {form.get('service') or form_endpoint}" if form_key
                                     else "prepares an email (no access key in src/site.json)"))

    if args.preview:
        path = write_preview(site, template, mains, updated, page_html)
        print(f"Preview: {path} ({path.stat().st_size // 1024} KB)")
    print("Links and ids checked.")
    return 0


def write_preview(site, template, mains, updated, page_html):
    """Every page as a view of one file, with CSS, fonts and scripts inlined."""
    css = (SRC / "assets/css/site.css").read_text(encoding="utf-8")

    def font_uri(m):
        data = (SRC / "assets/fonts" / m.group(1)).read_bytes()
        return 'url("data:font/woff2;base64,' + base64.b64encode(data).decode() + '")'

    css = re.sub(r'url\("\.\./fonts/([^"]+)"\)', font_uri, css)
    names = SCRIPTS + ["publications.js", "office-hours.js"]
    scripts = "\n".join(
        "<script>\n" + (SRC / "assets/js" / n).read_text(encoding="utf-8").replace("</script", "<\\/script") + "\n</script>"
        for n in names)
    scripts += "\n<script>\n" + (SRC / "preview-router.js").read_text(encoding="utf-8") + "\n</script>"
    views = []
    for page in site["pages"]:
        if page["key"] == "404":
            continue
        hidden = "" if page["key"] == "index" else " hidden"
        views.append(f'    <div class="page" data-page="{page["key"]}" data-title="{esc(page["title"])}"{hidden}>\n'
                     + mains[page["key"]] + "\n    </div>")
    first = site["pages"][0]
    doc = page_html(first, '  <main id="main">\n' + "\n".join(views) + "\n  </main>", "index", scripts)
    doc = doc.replace('<body data-page="index">', '<body data-page="index" data-bundle>')
    doc = doc.replace('<link rel="stylesheet" href="assets/css/site.css">', "<style>\n" + css + "\n  </style>")
    for name in ("favicon.svg", "favicon-32.png", "apple-touch-icon.png"):
        f = SRC / "assets/img" / name
        if f.exists():
            kind = "image/svg+xml" if name.endswith(".svg") else "image/png"
            doc = doc.replace(f'href="assets/img/{name}"',
                              f'href="data:{kind};base64,{base64.b64encode(f.read_bytes()).decode()}"')
    path = ROOT / "_preview" / "AsfawLab-preview.html"
    path.parent.mkdir(exist_ok=True)
    path.write_text(doc, encoding="utf-8")
    return path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build the AsfawLab website into _site/.")
    parser.add_argument("--base-url", help="address the site is published at, e.g. https://asfawlab.github.io/website")
    parser.add_argument("--out", help="output folder (default: _site)")
    parser.add_argument("--preview", action="store_true", help="also write the one-file preview into _preview/")
    parser.add_argument("--updated", help="date to show as Updated, YYYY-MM-DD (default: date of the last commit)")
    sys.exit(build(parser.parse_args()))
