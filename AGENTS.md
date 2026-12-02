# PlayPebble – studio operating plan

Goal: net profit (revenue − costs) every month, growing month over month. Costs are $0 by default (GitHub Pages hosting, no paid ads); keep them there until revenue proves a channel.

## Revenue engine (in priority order)
1. **Portal syndication** – the same HTML5 games submitted to GameDistribution / CrazyGames / Poki / itch.io earn ad revenue share on their traffic. Fastest money; needs the owner's developer accounts (see OWNER_TODO.md).
2. **Own-site ads** – AdSense on yudhaesap.github.io/playpebble (later a custom domain). Apply at ~20 games.
3. **Search traffic (SEO)** – every game page has a unique title, description, how-to and tips section; target "<mechanic> game online free" phrases.
4. **Social traffic** – short gameplay clips per game (drafted in promo/, posted only with owner approval).
Do not start paid ads until 7-day revenue per 1k plays is known and above cost per 1k plays.

## Daily run (every day)
1. **Trend scout (CPO)** – pick ONE casual mechanic (TWO per day until 20 games are live, then one) trending this week that is not in `games/`. Mechanics only: never copy another game's code, art, name, characters or levels.
2. **Game builder** – `games/<slug>/game.js` + `meta.json` following existing games: one `<canvas id="c">`, pointer + keyboard, `track()` events, `best()`, retry on game over, no external assets, original title (quick web check it isn't an existing game/trademark). Add 2–3 sentence "tips" text to meta `howto` for SEO.
3. **Improver (COO)** – for each KILL/REWORK game in the latest report: one concrete improvement (difficulty curve, feedback/juice, clearer goal) or set `"status":"killed"`. Log in CHANGELOG.md.
4. **Build + QA** – `python factory/build.py && python factory/qa.py`. Never publish a failing game.
5. **Publish** – commit and push to main (GitHub Actions deploys).
6. **Marketing (CMO)** – `promo/<date>.md`: 3 social captions + one 15-second vertical-video shot list for the new game; a portal-submission blurb (title, 160-char description, controls, tags).
7. **Finance + report (CFO)** – update metrics/daily.csv if data sources are connected, run `python factory/report.py`, email the report.

## Weekly review (Mondays, CEO)
Add to that day's report: games live, top 3 games by plays and revenue, what was killed, the money from each channel, and ONE strategic decision for the coming week (e.g. double down on a winning genre, make sequels/variants of the top game, open a new portal). Winners get variants: if a game is in the top 3 for two weeks, build a themed variant instead of a new mechanic that day.

## Hard limits
No spending money, creating accounts, entering passwords, accepting terms, or posting publicly without the owner's explicit OK. No copying protected material. Everything else: decide and act.
