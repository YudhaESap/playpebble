"""QA agent: opens every built game headless, taps/presses keys, fails on JS errors or a blank canvas.
Usage: python factory/qa.py   (run after build.py). Writes dist/../qa/<slug>.png and qa/report.json
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST, OUT = ROOT / "dist", ROOT / "qa"
OUT.mkdir(exist_ok=True)
results = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for gdir in sorted((DIST / "games").iterdir()):
        slug, errs = gdir.name, []
        pg = b.new_page(viewport={"width": 420, "height": 800})
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto((gdir / "index.html").as_uri())
        pg.wait_for_timeout(400)
        box = pg.locator("canvas").bounding_box()
        for i in range(12):  # simulate play
            pg.mouse.click(box["x"] + box["width"] * (0.2 + 0.05 * i), box["y"] + box["height"] * 0.6)
            for k in ("ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown", "Space"):
                pg.keyboard.press(k)
            pg.wait_for_timeout(120)
        # canvas must not be a single flat colour
        distinct = pg.evaluate("""() => { const c=document.querySelector('canvas'), d=c.getContext('2d').getImageData(0,0,c.width,c.height).data, s=new Set();
            for (let i=0;i<d.length;i+=4*97) s.add(d[i]+','+d[i+1]+','+d[i+2]); return s.size; }""")
        pg.screenshot(path=str(OUT / f"{slug}.png"))
        ok = not errs and distinct > 3
        results[slug] = {"pass": ok, "errors": errs, "colours": distinct}
        print(("PASS " if ok else "FAIL ") + slug, errs[:1])
        pg.close()
    b.close()
(OUT / "report.json").write_text(json.dumps(results, indent=2))
sys.exit(0 if all(r["pass"] for r in results.values()) else 1)
