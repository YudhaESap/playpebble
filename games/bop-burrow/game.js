// Bop Burrow: bop critters popping from burrows before they hide; skip the spiky ones.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, holes = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) holes.push({ x: 80 + c * 120, y: 200 + r * 120, up: 0, life: 0, spiky: false, hit: 0 });
let score, lives, over, timer, gap, fx;
function reset() { holes.forEach(h => { h.up = h.life = h.hit = 0; }); score = 0; lives = 3; over = false; timer = 40; gap = 50; fx = []; track("game_start", { game: "bop-burrow" }); }
function bop(i) {
  if (over) { track("play_again", { game: "bop-burrow" }); return reset(); }
  const h = holes[i]; if (!h || h.life <= 0 || h.hit) return;
  h.hit = 12; h.life = 12;
  if (h.spiky) { lives--; fx.push({ x: h.x, y: h.y - 40, t: 30, s: "-♥" }); if (lives <= 0) end(); }
  else { score++; fx.push({ x: h.x, y: h.y - 40, t: 30, s: "+1" }); }
}
function end() { over = true; best("bopburrow", score); track("game_over", { game: "bop-burrow", score }); }
function loop() {
  if (!over && --timer <= 0) {
    const free = holes.filter(h => h.life <= 0); if (free.length) { const h = free[Math.random() * free.length | 0]; h.spiky = Math.random() < 0.2 + Math.min(.15, score / 200); h.life = Math.max(35, 90 - score * 1.5); h.hit = 0; }
    timer = Math.max(14, gap - score);
  }
  holes.forEach(h => { if (h.life > 0) { h.life--; if (h.life === 0 && !h.hit && !h.spiky && !over) { lives--; fx.push({ x: h.x, y: h.y - 40, t: 30, s: "missed" }); if (lives <= 0) end(); } } h.up += ((h.life > 0 && !h.hit ? 1 : 0) - h.up) * .3; });
  cx.fillStyle = "#6a994e"; cx.fillRect(0, 0, W, H);
  holes.forEach(h => {
    cx.fillStyle = "#3a2a1a"; cx.beginPath(); cx.ellipse(h.x, h.y + 20, 46, 16, 0, 0, 7); cx.fill();
    if (h.up > .05) { const y = h.y + 20 - h.up * 50; cx.save(); cx.beginPath(); cx.rect(h.x - 50, 0, 100, h.y + 20); cx.clip();
      cx.fillStyle = h.spiky ? "#7b2cbf" : "#bc6c25"; cx.beginPath(); cx.arc(h.x, y, 30, 0, 7); cx.fill();
      if (h.spiky) { cx.fillStyle = "#c77dff"; for (let k = 0; k < 5; k++) { const a = Math.PI + k * Math.PI / 4; cx.beginPath(); cx.moveTo(h.x + Math.cos(a - .2) * 28, y + Math.sin(a - .2) * 28); cx.lineTo(h.x + Math.cos(a) * 44, y + Math.sin(a) * 44); cx.lineTo(h.x + Math.cos(a + .2) * 28, y + Math.sin(a + .2) * 28); cx.fill(); } }
      cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(h.x - 10, y - 6, 6, 0, 7); cx.arc(h.x + 10, y - 6, 6, 0, 7); cx.fill(); cx.fillStyle = "#000"; cx.beginPath(); cx.arc(h.x - 10, y - 5, 3, 0, 7); cx.arc(h.x + 10, y - 5, 3, 0, 7); cx.fill();
      cx.restore(); }
  });
  fx = fx.filter(f => f.t-- > 0); fx.forEach(f => { cx.fillStyle = "rgba(255,255,255," + f.t / 30 + ")"; cx.font = "bold 20px system-ui"; cx.textAlign = "center"; cx.fillText(f.s, f.x, f.y - (30 - f.t)); });
  cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 22px system-ui"; cx.fillText("Score " + score + " · " + "♥".repeat(Math.max(0, lives)) + " · best " + best("bopburrow"), W / 2, 50);
  cx.font = "15px system-ui"; cx.fillText("Bop critters · avoid purple spikies · keys 1–9", W / 2, 85);
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, H / 2 - 45, W, 80); cx.fillStyle = "#fff"; cx.font = "bold 24px system-ui"; cx.fillText("Game over! Tap to retry", W / 2, H / 2); }
  requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (over) return bop(0); let bi = -1, bd = 3600; holes.forEach((h, i) => { const d = (h.x - x) ** 2 + (h.y - y) ** 2; if (d < bd) { bd = d; bi = i; } }); if (bi >= 0) bop(bi); });
addEventListener("keydown", e => { const k = +e.key; if (k >= 1 && k <= 9) bop(k - 1); else if (over && (e.code === "Space" || e.code === "Enter")) { e.preventDefault(); bop(0); } });
reset(); loop();
