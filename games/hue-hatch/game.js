// Hue Hatch: tap to bounce a colored ball upward; pass only through ring segments matching its color.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, COL = ["#ff006e", "#3a86ff", "#ffbe0b", "#06d6a0"];
let by, vy, col, rings, cam, score, over, started, pops;
function ring(y) { return { y, r: 70, a: Math.random() * 6.28, s: (0.015 + Math.min(score, 30) * 0.0015) * (Math.random() < 0.5 ? -1 : 1), done: false }; }
function reset() { by = H - 120; vy = 0; col = 0; cam = 0; score = 0; over = false; started = false; pops = []; rings = []; for (let i = 0; i < 4; i++) rings.push(ring(H - 320 - i * 260)); track("game_start", { game: "hue-hatch" }); }
function tap() { if (over) { track("play_again", { game: "hue-hatch" }); return reset(); } started = true; vy = -7.5; }
function die() { over = true; best("huehatch", score); track("game_over", { game: "hue-hatch", score }); for (let i = 0; i < 20; i++) pops.push({ x: W / 2, y: by, vx: Math.random() * 8 - 4, vy: Math.random() * 8 - 4, t: 40 }); }
function loop() {
  if (started && !over) { vy += 0.35; by += vy; if (by - cam > H) die();
    if (by - cam < H * 0.45) cam = by - H * 0.45;
    rings.forEach(r => { r.a += r.s;
      [r.y - r.r, r.y + r.r].forEach(edge => { if (Math.abs(by - edge) < 8) { const ang = ((edge < r.y ? -Math.PI / 2 : Math.PI / 2) - r.a) % 6.28; const seg = Math.floor(((ang + 12.56) % 6.28) / (Math.PI / 2)); if (seg !== col) die(); } });
      if (!r.done && by < r.y - r.r - 10) { r.done = true; score++; col = (col + 1 + Math.floor(Math.random() * 3)) % 4; } });
    if (rings[0].y - cam > H + 100) { rings.shift(); rings.push(ring(rings[rings.length - 1].y - 260)); } }
  cx.fillStyle = over ? "#2a0a18" : "#111"; cx.fillRect(0, 0, W, H);
  rings.forEach(r => { for (let i = 0; i < 4; i++) { cx.strokeStyle = COL[i]; cx.lineWidth = 14; cx.beginPath(); cx.arc(W / 2, r.y - cam, r.r, r.a + i * Math.PI / 2, r.a + (i + 1) * Math.PI / 2); cx.stroke(); }
    if (!r.done) { cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(W / 2, r.y - cam - r.r - 60, 6, 0, 7); cx.fill(); } });
  if (!over) { cx.fillStyle = COL[col]; cx.beginPath(); cx.arc(W / 2, by - cam, 10, 0, 7); cx.fill(); }
  pops.forEach(p => { p.x += p.vx; p.y += p.vy; p.t--; cx.fillStyle = COL[col]; cx.fillRect(p.x, p.y - cam, 4, 4); }); pops = pops.filter(p => p.t > 0);
  cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 22px system-ui"; cx.fillText("Score " + score + "  ·  best " + best("huehatch"), W / 2, 36);
  if (!started) { cx.font = "16px system-ui"; cx.fillText("Tap / Space to bounce. Match the ring color!", W / 2, H - 50); }
  if (over) cx.fillText("Wrong color! Tap to retry", W / 2, H / 2);
  requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown", tap);
addEventListener("keydown", e => { if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); tap(); } });
reset(); loop();
