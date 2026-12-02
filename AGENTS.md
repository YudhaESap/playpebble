# PlayPebble – daily agent runbook

Every day the scheduled run does these steps in order. Each step is one "agent role".

1. **Trend scout** – Search the web for casual/hyper-casual mechanics trending this week (CrazyGames/Poki "new & hot", app-store top free casual). Pick ONE mechanic not already in `games/`. Mechanics only: never copy another game's code, art, name, characters or level layouts.
2. **Game builder** – Create `games/<slug>/game.js` + `meta.json` following the existing games' pattern:
   one `<canvas id="c">`, pointer + keyboard controls, `track("game_start"|"game_over"|"play_again")`, `best()` for high scores, a retry on game over, no external assets (draw in code). Original title; quick web check that the title isn't an existing game/trademark.
3. **Improver** – Read the latest report. For each game marked KILL/REWORK, either set `"status":"killed"` in its meta.json or make one concrete improvement (difficulty curve, juice, clearer goal) and note it in `CHANGELOG.md`.
4. **Build + QA** – `python factory/build.py && python factory/qa.py`. If QA fails for the new game, fix it; if it still fails, delete it. Never publish a failing game.
5. **Publish** – commit and push to the GitHub repo (GitHub Pages serves `dist/` via the workflow).
6. **Promoter** – write 3 short social posts + 1 vertical-video script for the new game (save in `promo/<date>.md`). Do not post anywhere without the owner's approval.
7. **Analyst + report** – update `metrics/daily.csv` from Google Analytics/AdSense, run `python factory/report.py`, and email the report to the owner.

Money rules: ad spend stays at `ad_spend_cap_usd_per_day` in config.json (default 0). Any game with paid promotion must be stopped when its 7-day revenue is below its 7-day spend.
