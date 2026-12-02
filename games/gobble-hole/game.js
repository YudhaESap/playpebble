// Gobble Hole: steer a hole, swallow objects smaller than you to grow; touching bigger ones costs time.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height;
let h, items, t, score, over, keys = {}, tgt = null, pops;
function spawn() { const s = 6 + Math.random() * (10 + h.r * 1.2); items.push({ x: Math.random() * W, y: 50 + Math.random() * (H - 60), s, c: ["#ffd166", "#06d6a0", "#ef476f", "#118ab2"][items.length % 4] }); }
function reset() { h = { x: W / 2, y: H / 2, r: 16 }; items = []; pops = []; t = 60 * 45; score = 0; over = false; for (let i = 0; i < 25; i++) spawn(); track("game_start", { game: "gobble-hole" }); }
function loop() {
  if (!over) {
    t--; let dx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), dy = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
    if (tgt) { dx = tgt.x - h.x; dy = tgt.y - h.y; }
    const d = Math.hypot(dx, dy); if (d > 2) { h.x += dx / d * 4; h.y += dy / d * 4; }
    h.x = Math.max(h.r, Math.min(W - h.r, h.x)); h.y = Math.max(40 + h.r, Math.min(H - h.r, h.y));
    items = items.filter(o => { const dd = Math.hypot(o.x - h.x, o.y - h.y);
      if (dd < h.r - o.s * 0.3) { if (o.s < h.r) { score += Math.round(o.s); h.r += o.s * 0.04; pops.push({ x: o.x, y: o.y, v: Math.round(o.s), a: 30 }); return false; } }
      if (dd < h.r + o.s / 2 && o.s >= h.r) { t -= 2; h.x -= (o.x - h.x) / dd * 3; h.y -= (o.y - h.y) / dd * 3; }
      return true; });
    while (items.length < 25) spawn();
    if (t <= 0) { over = true; best("gobble", score); track("game_over", { game: "gobble-hole", score }); }
  }
  cx.fillStyle = "#8ecae6"; cx.fillRect(0, 0, W, H);
  items.forEach(o => { cx.fillStyle = o.c; cx.fillRect(o.x - o.s / 2, o.y - o.s / 2, o.s, o.s); });
  cx.fillStyle = "#023047"; cx.beginPath(); cx.arc(h.x, h.y, h.r, 0, 7); cx.fill();
  cx.strokeStyle = "#219ebc"; cx.lineWidth = 3; cx.stroke();
  pops = pops.filter(p => p.a-- > 0); cx.font = "bold 16px system-ui"; cx.textAlign = "center";
  pops.forEach(p => { cx.fillStyle = "rgba(255,255,255," + p.a / 30 + ")"; cx.fillText("+" + p.v, p.x, p.y - (30 - p.a)); });
  cx.fillStyle = "#023047"; cx.fillRect(0, 0, W, 36); cx.fillStyle = "#fff"; cx.font = "bold 18px system-ui";
  cx.fillText("Score " + score + "  ·  " + Math.max(0, Math.ceil(t / 60)) + "s  ·  best " + best("gobble"), W / 2, 25);
  if (over) { cx.fillStyle = "#023047"; cx.font = "bold 24px system-ui"; cx.fillText("Time! " + score + " pts — tap to retry", W / 2, H / 2); }
  requestAnimationFrame(loop);
}
function pos(e) { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height }; }
cv.addEventListener("pointerdown", e => { if (over) { track("play_again", { game: "gobble-hole" }); reset(); } tgt = pos(e); });
cv.addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "touch") tgt = pos(e); });
addEventListener("pointerup", () => tgt = null);
addEventListener("keydown", e => { keys[e.key] = 1; if (over && e.code === "Space") reset(); });
addEventListener("keyup", e => keys[e.key] = 0);
reset(); loop();
