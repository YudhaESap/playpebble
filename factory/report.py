"""Analyst + report agent. Reads metrics/daily.csv (one row per game per day, filled from
Google Analytics + AdSense exports or API), applies kill/scale rules, writes reports/<date>.md.
CSV columns: date,slug,plays,avg_session_sec,ad_revenue_usd,ad_spend_usd
Usage: python factory/report.py [YYYY-MM-DD]
"""
import csv, json, sys, datetime, pathlib, collections

ROOT = pathlib.Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "factory" / "config.json").read_text())
day = sys.argv[1] if len(sys.argv) > 1 else (datetime.date.today() - datetime.timedelta(days=1)).isoformat()
rows = list(csv.DictReader(open(ROOT / "metrics" / "daily.csv"))) if (ROOT / "metrics" / "daily.csv").exists() else []
metas = {m["slug"]: m for m in (json.loads(p.read_text()) for p in (ROOT / "games").glob("*/meta.json"))}

today = [r for r in rows if r["date"] == day]
f = lambda rs, k: sum(float(r[k] or 0) for r in rs)
plays, rev, spend = f(today, "plays"), f(today, "ad_revenue_usd"), f(today, "ad_spend_usd")
mtd = [r for r in rows if r["date"][:7] == day[:7]]
mrev, mspend = f(mtd, "ad_revenue_usd"), f(mtd, "ad_spend_usd")

kr, sr = CFG["kill_rules"], CFG["scale_rules"]
last7 = collections.defaultdict(list)
cut = (datetime.date.fromisoformat(day) - datetime.timedelta(days=6)).isoformat()
for r in rows:
    if cut <= r["date"] <= day: last7[r["slug"]].append(r)
lines, kill, scale = [], [], []
for slug, m in metas.items():
    rs = last7.get(slug, [])
    p7 = f(rs, "plays") / 7
    sess = (sum(float(r["avg_session_sec"] or 0) * float(r["plays"] or 0) for r in rs) / max(f(rs, "plays"), 1))
    rpm = f(rs, "ad_revenue_usd") / max(f(rs, "plays"), 1) * 1000
    age = (datetime.date.fromisoformat(day) - datetime.date.fromisoformat(m["added"])).days
    verdict = "testing"
    if m.get("status") == "killed": verdict = "killed"
    elif p7 >= sr["daily_plays_to_promote"]: verdict = "SCALE"; scale.append(slug)
    elif age >= kr["min_days_live"] and (p7 < kr["min_daily_plays"] or sess < kr["min_avg_session_sec"]): verdict = "KILL/REWORK"; kill.append(slug)
    lines.append(f"| {m['title']} | {age}d | {p7:.0f} | {sess:.0f}s | ${rpm:.2f} | {verdict} |")

new = [m["title"] for m in metas.values() if m["added"] == day]
md = f"""# {CFG['site_name']} daily report — {day}

**Yesterday:** {plays:.0f} plays · ad revenue ${rev:.2f} · ad spend ${spend:.2f} · **net ${rev - spend:.2f}**
**Month to date:** revenue ${mrev:.2f} · spend ${mspend:.2f} · **net ${mrev - mspend:.2f}**
**Games live:** {sum(1 for m in metas.values() if m.get('status','live')!='killed')} · **New today:** {', '.join(new) or 'none'}

| Game | Age | Plays/day (7d) | Avg session | Revenue per 1k plays | Decision |
|---|---|---|---|---|---|
{chr(10).join(lines)}

**Scale (promote harder):** {', '.join(scale) or 'none'}
**Kill or rework:** {', '.join(kill) or 'none'}
{'' if rows else chr(10) + '_No metrics yet: connect Google Analytics and AdSense, then fill metrics/daily.csv._'}
"""
out = ROOT / "reports"; out.mkdir(exist_ok=True)
(out / f"{day}.md").write_text(md)
print(md)
