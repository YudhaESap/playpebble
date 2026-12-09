// Hoop Flick: original basketball flick game. Drag back and release to shoot.
const cv = document.getElementById("c"), cx = cv.getContext("2d"), W = cv.width, H = cv.height, G = .35, R = 14;
let b, hoop, score, over, aim, rim, scored, kp, ka, msg;
function newHoop() { hoop = { x: 90 + Math.random() * 220, y: 150 + Math.random() * 120 }; }
function ready() { b = { x: 200, y: 520, vx: 0, vy: 0, fly: false }; rim = false; scored = false; }
function reset() { score = 0; over = false; aim = null; kp = 0; ka = 0; msg = 0; newHoop(); ready(); track("game_start", { game: "hoop-flick" }); }
function shoot(dx, dy) { const m = Math.min(1, Math.hypot(dx, dy) / 160); if (m < .1) return; const a = Math.atan2(dy, dx); b.vx = Math.cos(a) * m * 17; b.vy = Math.sin(a) * m * 17; b.fly = true; }
function end() { over = true; best("hoopflick", score); track("game_over", { game: "hoop-flick", score }); }
function pt(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
cv.addEventListener("pointerdown", e => { if (over) { track("play_again", { game: "hoop-flick" }); return reset(); } if (!b.fly) { const [x, y] = pt(e); aim = { x0: x, y0: y, x, y }; } });
cv.addEventListener("pointermove", e => { if (aim) [aim.x, aim.y] = pt(e); });
cv.addEventListener("pointerup", () => { if (aim) { shoot(aim.x0 - aim.x, aim.y0 - aim.y); aim = null; } });
const keys = {}; addEventListener("keydown", e => { if (over && e.code === "Space") { track("play_again", { game: "hoop-flick" }); return reset(); } keys[e.code] = 1; if (e.code === "Space") e.preventDefault(); });
addEventListener("keyup", e => { keys[e.code] = 0; if (e.code === "Space" && !b.fly && !over && kp > 0) { const a = -Math.PI / 2 + ka; shoot(Math.cos(a) * kp * 160, Math.sin(a) * kp * 160); kp = 0; } });
function vec() { if (aim) return [aim.x0 - aim.x, aim.y0 - aim.y]; if (kp) { const a = -Math.PI / 2 + ka; return [Math.cos(a) * kp * 160, Math.sin(a) * kp * 160]; } return null; }
function step() {
  if (!b.fly && !over) { if (keys.Space) kp = Math.min(1, kp + .02); if (keys.ArrowLeft) ka = Math.max(-1.2, ka - .03); if (keys.ArrowRight) ka = Math.min(1.2, ka + .03); }
  if (!b.fly) return; const py = b.y; b.vy += G; b.x += b.vx; b.y += b.vy;
  if (b.x < R || b.x > W - R) { b.vx *= -.7; b.x = Math.max(R, Math.min(W - R, b.x)); }
  for (const rx of [hoop.x - 34, hoop.x + 34]) { const dx = b.x - rx, dy = b.y - hoop.y, d = Math.hypot(dx, dy);
    if (d < R + 4) { const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny; if (dot < 0) { b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; } b.x = rx + nx * (R + 4); b.y = hoop.y + ny * (R + 4); rim = true; } }
  if (!scored && b.vy > 0 && py < hoop.y && b.y >= hoop.y && Math.abs(b.x - hoop.x) < 30) { scored = true; const p = rim ? 1 : 2; score += p; msg = [rim ? "+1" : "SWISH! +2", 50]; }
  if (b.y > H + 40) { if (scored) { newHoop(); ready(); } else end(); } }
function loop() {
  step(); cx.fillStyle = "#14213d"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#1f2f55"; cx.fillRect(0, 540, W, 60);
  cx.fillStyle = "#fff"; cx.fillRect(hoop.x - 45, hoop.y - 70, 90, 60); cx.strokeStyle = "#e63946"; cx.lineWidth = 3; cx.strokeRect(hoop.x - 18, hoop.y - 45, 36, 30);
  cx.strokeStyle = "#fff8"; cx.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { cx.beginPath(); cx.moveTo(hoop.x + i * 10, hoop.y); cx.lineTo(hoop.x + i * 6, hoop.y + 34); cx.stroke(); }
  const v = vec(); if (v && !b.fly) { const m = Math.min(1, Math.hypot(...v) / 160), a = Math.atan2(v[1], v[0]); let x = b.x, y = b.y, vx = Math.cos(a) * m * 17, vy = Math.sin(a) * m * 17; cx.fillStyle = "#fff9";
    for (let i = 0; i < 40; i++) { vy += G; x += vx; y += vy; if (i % 3 === 0) { cx.beginPath(); cx.arc(x, y, 2.5, 0, 7); cx.fill(); } } }
  cx.fillStyle = "#fb8500"; cx.beginPath(); cx.arc(b.x, b.y, R, 0, 7); cx.fill(); cx.strokeStyle = "#5a2d00"; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(b.x - R, b.y); cx.lineTo(b.x + R, b.y); cx.moveTo(b.x, b.y - R); cx.lineTo(b.x, b.y + R); cx.stroke();
  cx.strokeStyle = "#e63946"; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(hoop.x - 34, hoop.y); cx.lineTo(hoop.x + 34, hoop.y); cx.stroke(); cx.lineWidth = 1;
  cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 34px system-ui"; cx.fillText(score, W / 2, 50);
  if (msg && msg[1]-- > 0) { cx.font = "bold 24px system-ui"; cx.fillStyle = "#ffd166"; cx.fillText(msg[0], hoop.x, hoop.y - 85); }
  if (!b.fly && !over && !v) { cx.fillStyle = "#fff9"; cx.font = "15px system-ui"; cx.fillText("Drag back & release to shoot", W / 2, 580); }
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff"; cx.font = "bold 32px system-ui"; cx.fillText("Missed!", W / 2, H / 2 - 20); cx.font = "18px system-ui"; cx.fillText("Score " + score + " · tap to retry", W / 2, H / 2 + 20); }
  requestAnimationFrame(loop); }
reset(); loop();
