"""Build agent: turns games/<slug>/{game.js,meta.json} into the static site in dist/.
Usage: python factory/build.py [--domain https://example.com]
"""
import json, shutil, sys, html, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
CFG = json.loads((ROOT / "factory" / "config.json").read_text())
DOMAIN = sys.argv[sys.argv.index("--domain") + 1] if "--domain" in sys.argv else CFG["domain"]
NAME = CFG["site_name"]

def page(title, desc, body, depth=0):
    up = "../" * depth
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title><meta name="description" content="{html.escape(desc)}">
<link rel="stylesheet" href="{up}assets/site.css"><script src="{up}assets/site.js"></script></head><body>
<header><a class="logo" href="{up}index.html">{NAME}</a><nav><a href="{up}index.html">Games</a><a href="{up}about.html">About</a><a href="{up}privacy.html">Privacy</a></nav></header>
<main>{body}</main>
<footer>© {datetime.date.today().year} {NAME} · Free browser games · <a href="{up}privacy.html">Privacy</a> · <a href="{up}contact.html">Contact</a></footer>
</body></html>"""

def games():
    out = []
    for d in sorted((ROOT / "games").iterdir()):
        m = d / "meta.json"
        if m.exists() and (d / "game.js").exists():
            meta = json.loads(m.read_text())
            if meta.get("status", "live") != "killed":
                out.append((d, meta))
    return sorted(out, key=lambda x: x[1]["added"], reverse=True)

def build():
    if DIST.exists(): shutil.rmtree(DIST)
    shutil.copytree(ROOT / "assets", DIST / "assets")
    gs = games()
    cards = ""
    for d, m in gs:
        dst = DIST / "games" / m["slug"]; dst.mkdir(parents=True)
        shutil.copy(d / "game.js", dst / "game.js")
        body = f"""<div class="game-wrap"><h1>{m['title']}</h1>
<div class="ad-slot">Advertisement</div>
<canvas id="c" width="{m['w']}" height="{m['h']}"></canvas>
<div class="howto"><h2>How to play</h2><p>{html.escape(m['howto'])}</p></div>
<div class="ad-slot">Advertisement</div></div><script src="game.js"></script>"""
        (dst / "index.html").write_text(page(f"{m['title']} – Play free online | {NAME}", m["tagline"], body, 2))
        cards += f"""<a class="card" href="games/{m['slug']}/index.html"><div class="thumb" style="background:{m['color']}">{m['emoji']}</div>
<div class="info"><b>{m['title']}</b><small>{html.escape(m['tagline'])}</small></div></a>"""
    idx = f"""<h1>Free games you can play right now</h1><p class="howto" style="margin:0 0 16px">No downloads, no sign-up. New games are added regularly.</p>
<div class="ad-slot">Advertisement</div><div class="grid">{cards}</div><div class="ad-slot">Advertisement</div>"""
    (DIST / "index.html").write_text(page(f"{NAME} – Free online games", "Free, fast browser games for phone and desktop.", idx))
    for name in ("about", "privacy", "contact"):
        src = ROOT / "pages" / f"{name}.html"
        (DIST / f"{name}.html").write_text(page(f"{name.title()} | {NAME}", f"{name.title()} – {NAME}",
            f'<div class="prose">{src.read_text().replace("{{SITE}}", NAME).replace("{{EMAIL}}", CFG["contact_email"])}</div>'))
    urls = [""] + ["about.html", "privacy.html", "contact.html"] + [f"games/{m['slug']}/index.html" for _, m in gs]
    (DIST / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        + "".join(f"<url><loc>{DOMAIN}/{u}</loc></url>" for u in urls) + "</urlset>")
    (DIST / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {DOMAIN}/sitemap.xml\n")
    if CFG.get("adsense_pub"):
        (DIST / "ads.txt").write_text(f"google.com, {CFG['adsense_pub']}, DIRECT, f08c47fec0942fa0\n")
    (DIST / ".nojekyll").write_text("")
    print(f"Built {len(gs)} games into {DIST}")

if __name__ == "__main__":
    build()
