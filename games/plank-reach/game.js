// Plank Reach: hold to grow a plank, release to drop it across the gap. Too short or too long and you fall.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, G = H - 140;
let cur, nxt, len, st, ang, px, score, over, shift, perfect, msg;
function plat(x) { const w = 25 + Math.random() * Math.max(25, 70 - score * 2); return { x, w }; }
function reset() { score = 0; over = false; cur = { x: 30, w: 70 }; nxt = { x: 180, w: 60 }; len = 0; st = "idle"; ang = 0; px = 80; shift = 0; msg = 0; track("game_start", { game: "plank-reach" }); }
function newGap() { const gap = 40 + Math.random() * (110 + Math.min(score * 4, 80)); nxt = plat(cur.x + cur.w + gap); }
function down() { if (over) { track("play_again", { game: "plank-reach" }); return reset(); } if (st === "idle") st = "grow"; }
function up() { if (st === "grow") st = "fall"; }
function loop() {
  const edge = cur.x + cur.w;
  if (st === "grow") len = Math.min(len + 4, W);
  if (st === "fall") { ang += 0.08; if (ang >= Math.PI / 2) { ang = Math.PI / 2; st = "walk"; } }
  if (st === "walk") { const tip = edge + len, ok = tip >= nxt.x && tip <= nxt.x + nxt.w; const goal = ok ? nxt.x + nxt.w - 15 : tip + 10; px += 5;
    if (px >= goal) { if (ok) { const mid = Math.abs(tip - (nxt.x + nxt.w / 2)) < 5; score += mid ? 2 : 1; if (mid) msg = 40; st = "shift"; shift = nxt.x - 30; }
      else { st = "drop"; } } }
  if (st === "drop") { ang += 0.06; if (ang > Math.PI) { over = true; st = "dead"; best("plankreach", score); track("game_over", { game: "plank-reach", score }); } }
  if (st === "shift") { const d = Math.min(12, shift); cur.x -= d; nxt.x -= d; px -= d; shift -= d; if (shift <= 0) { cur = nxt; newGap(); len = 0; ang = 0; st = "idle"; } }
  cx.fillStyle = over ? "#3a1020" : "#1d3557"; cx.fillRect(0, 0, W, H);
  cx.fillStyle = "#457b9d"; for (let i = 0; i < 5; i++) { cx.beginPath(); cx.arc((i * 110 + 40) % W, G + 30, 70, 0, 7); cx.fill(); }
  [cur, nxt].forEach(p => { cx.fillStyle = "#111"; cx.fillRect(p.x, G, p.w, H - G); cx.fillStyle = "#e63946"; cx.fillRect(p.x + p.w / 2 - 4, G, 8, 4); });
  cx.save(); cx.translate(cur.x + cur.w, G); cx.rotate(st === "drop" || over ? ang : ang - Math.PI / 2 + (st === "idle" || st === "grow" ? 0 : 0));
  cx.fillStyle = "#f1c453"; cx.fillRect(0, -3, len, 6); cx.restore();
  const py = st === "drop" || over ? G + (ang - Math.PI / 2) * 200 : G;
  cx.fillStyle = "#f1faee"; cx.fillRect(px - 10, py - 26, 20, 26); cx.fillStyle = "#1d3557"; cx.fillRect(px + 2, py - 20, 4, 4);
  cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 22px system-ui"; cx.fillText("Score " + score + "  ·  best " + best("plankreach"), W / 2, 40);
  if (msg-- > 0) cx.fillText("PERFECT! +2", W / 2, 90);
  if (score === 0 && st === "idle") { cx.font = "16px system-ui"; cx.fillText("Hold to grow the plank, release to drop", W / 2, 90); }
  if (over) cx.fillText("Fell! Tap to retry", W / 2, H / 2 - 40);
  requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown", down); addEventListener("pointerup", up);
addEventListener("keydown", e => { if (e.code === "Space") { e.preventDefault(); if (!e.repeat) down(); } });
addEventListener("keyup", e => { if (e.code === "Space") up(); });
reset(); loop();
