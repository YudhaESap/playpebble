// Zag Trail: tap to flip a rolling pebble between two diagonals and stay on a winding path. Speeds up over time.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, T = 34;
let gems, path, bx, by, dir, sp, score, over, cam, parts;
function extend() { while (path.length < 80) { const l = path[path.length - 1];
  let d = Math.random() < 0.5 ? 1 : -1; if (Math.abs(l.x + d) > 3) d = -d;
  path.push({ x: l.x + d, y: l.y + 1, gem: Math.random() < 0.12 }); } }
function reset() { path = [{ x: 0, y: 0 }]; for (let i = 1; i < 4; i++) path.push({ x: i, y: i }); extend();
  bx = 0; by = 0; dir = 1; sp = 0.045; score = 0; gems = 0; over = false; cam = 0; parts = [];
  track("game_start", { game: "zag-trail" }); }
function tap() { if (over) { track("play_again", { game: "zag-trail" }); return reset(); } dir = -dir; }
function sx(x) { return W / 2 + x * T; } function sy(y) { return H - 120 - (y - cam) * T; }
function loop() {
  if (!over) { bx += dir * sp; by += sp; sp += 0.000012; cam += (by - cam) * 0.1;
    const ry = Math.round(by); const p = path.find(q => q.y === ry);
    if (p && p.gem && Math.abs(bx - p.x) < 0.6) { p.gem = false; gems += 5;
      for (let k = 0; k < 8; k++) parts.push({ x: sx(bx), y: sy(by), vx: Math.random() * 4 - 2, vy: Math.random() * 4 - 2, l: 20 }); }
    if (p && Math.abs(bx - p.x) > 0.75) { over = true; best("zagtrail", score); track("game_over", { game: "zag-trail", score }); }
    score = Math.floor(by) + gems;
    while (path[0].y < by - 20) path.shift(); extend(); }
  cx.fillStyle = "#1d3557"; cx.fillRect(0, 0, W, H);
  for (const p of path) { const X = sx(p.x), Y = sy(p.y); if (Y < -T || Y > H + T) continue;
    cx.fillStyle = (p.y % 2) ? "#f4a261" : "#e9c46a"; cx.fillRect(X - T * 0.7, Y - T * 0.7, T * 1.4, T * 1.4);
    if (p.gem) { cx.fillStyle = "#4cc9f0"; cx.beginPath(); cx.moveTo(X, Y - 9); cx.lineTo(X + 7, Y); cx.lineTo(X, Y + 9); cx.lineTo(X - 7, Y); cx.fill(); } }
  parts = parts.filter(q => (q.x += q.vx, q.y += q.vy, --q.l > 0));
  cx.fillStyle = "#4cc9f0"; for (const q of parts) cx.fillRect(q.x, q.y, 3, 3);
  cx.fillStyle = over ? "#e63946" : "#f1faee"; cx.beginPath(); cx.arc(sx(bx), sy(by), 10, 0, 7); cx.fill();
  cx.fillStyle = "#fff"; cx.font = "bold 26px sans-serif"; cx.textAlign = "center"; cx.fillText(Math.floor(score), W / 2, 40);
  if (over) { cx.fillStyle = "rgba(0,0,0,.6)"; cx.fillRect(0, H / 2 - 60, W, 120); cx.fillStyle = "#fff";
    cx.fillText("Off the trail! " + Math.floor(score), W / 2, H / 2 - 10); cx.font = "18px sans-serif";
    cx.fillText("Best " + best("zagtrail") + " · tap to retry", W / 2, H / 2 + 24); }
  requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown", e => { e.preventDefault(); tap(); });
addEventListener("keydown", e => { if (e.key === " " || e.key.startsWith("Arrow")) { e.preventDefault(); tap(); } });
reset(); loop();
