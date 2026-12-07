// Kite Drift: original tap-to-fly. Steer a kite through gaps in drifting clouds.
const cv = document.getElementById("c"), cx = cv.getContext("2d"), W = cv.width, H = cv.height;
let y, vy, cols, score, over, started, t, fx;
function reset() { y = H / 2; vy = 0; cols = []; score = 0; over = false; started = false; t = 0; fx = []; track("game_start", { game: "kite-drift" }); }
function tap() { if (over) { track("play_again", { game: "kite-drift" }); return reset(); } started = true; vy = -6.2; }
function end() { over = true; best("kitedrift", score); track("game_over", { game: "kite-drift", score }); }
function cloud(x, y0, w, h) { cx.fillStyle = "#5c677d"; cx.fillRect(x, y0, w, h); for (let i = 0; i < w; i += 22) { cx.beginPath(); cx.arc(x + i + 11, y0 + (y0 > 0 ? 0 : h), 13, 0, 7); cx.fill(); } }
function loop() {
  t++;
  if (started && !over) {
    vy += .35; y += vy;
    const sp = 2.4 + Math.min(2, score * .05), gap = Math.max(130, 190 - score * 2);
    if (!cols.length || cols[cols.length - 1].x < W - 200) cols.push({ x: W + 30, g: 90 + Math.random() * (H - 300), gap, done: false });
    cols.forEach(c => { c.x -= sp; if (!c.done && c.x + 50 < 100) { c.done = true; score++; fx.push({ t: 25 }); }
      if (100 + 14 > c.x && 100 - 14 < c.x + 50 && (y - 12 < c.g || y + 12 > c.g + c.gap)) end(); });
    cols = cols.filter(c => c.x > -70);
    if (y > H - 30 || y < 0) end();
  } else if (!started) y = H / 2 + Math.sin(t / 15) * 8;
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#90e0ef"); g.addColorStop(1, "#caf0f8"); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  cx.fillStyle = "#74c69d"; cx.fillRect(0, H - 30, W, 30);
  cols.forEach(c => { cloud(c.x, 0, 50, c.g); cloud(c.x, c.g + c.gap, 50, H - 30 - c.g - c.gap); });
  cx.save(); cx.translate(100, y); cx.rotate(Math.max(-.5, Math.min(.6, vy / 10)));
  cx.fillStyle = "#e63946"; cx.beginPath(); cx.moveTo(0, -16); cx.lineTo(13, 0); cx.lineTo(0, 18); cx.lineTo(-13, 0); cx.fill();
  cx.strokeStyle = "#fff"; cx.beginPath(); cx.moveTo(0, -16); cx.lineTo(0, 18); cx.moveTo(-13, 0); cx.lineTo(13, 0); cx.stroke();
  cx.strokeStyle = "#333"; cx.beginPath(); cx.moveTo(0, 18); for (let i = 1; i < 6; i++) cx.lineTo(-i * 7, 18 + i * 6 + Math.sin(t / 5 + i) * 4); cx.stroke(); cx.restore();
  fx = fx.filter(f => f.t-- > 0);
  cx.fillStyle = "#03045e"; cx.textAlign = "center"; cx.font = "bold " + (34 + (fx.length ? 6 : 0)) + "px system-ui"; cx.fillText(score, W / 2, 70);
  cx.font = "16px system-ui"; cx.fillText("best " + best("kitedrift"), W / 2, 95);
  if (!started) cx.fillText("Tap or press Space to fly", W / 2, H / 2 + 60);
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, H / 2 - 45, W, 80); cx.fillStyle = "#fff"; cx.font = "bold 24px system-ui"; cx.fillText("Game over! Tap to retry", W / 2, H / 2); }
  requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown", tap);
addEventListener("keydown", e => { if (e.code === "Space" || e.code === "ArrowUp" || e.code === "Enter") { e.preventDefault(); tap(); } });
reset(); loop();
