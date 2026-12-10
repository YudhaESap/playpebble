// Swipe Orchard: original swipe-to-slice arcade game. Slice tossed fruit, avoid the thorn balls.
const cv = document.getElementById("c"), cx = cv.getContext("2d"), W = cv.width, H = cv.height;
const FR = [["#e63946", "#ffb4a2"], ["#ffbe0b", "#fff3b0"], ["#8ac926", "#e9ff70"], ["#9d4edd", "#e0aaff"], ["#fb8500", "#ffd6a5"]];
let items, bits, trail, score, lives, over, t, down, combo, msg, kx;
function reset() { items = []; bits = []; trail = []; score = 0; lives = 3; over = false; t = 0; down = false; combo = 0; msg = null; kx = W / 2; track("game_start", { game: "swipe-orchard" }); }
function end() { over = true; best("swipeorchard", score); track("game_over", { game: "swipe-orchard", score }); }
function toss() { const lvl = Math.min(1, score / 120), n = 1 + Math.floor(Math.random() * (1 + lvl * 3));
  for (let i = 0; i < n; i++) { const x = 60 + Math.random() * (W - 120); items.push({ x, y: H + 30, vx: (W / 2 - x) / 70 + (Math.random() - .5) * 2, vy: -(13 + Math.random() * 3), r: 24, bomb: Math.random() < .12 + lvl * .1, c: FR[Math.floor(Math.random() * 5)], rot: 0 }); } }
function pt(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
cv.addEventListener("pointerdown", e => { if (over) { track("play_again", { game: "swipe-orchard" }); return reset(); } down = true; trail = [pt(e)]; combo = 0; });
cv.addEventListener("pointermove", e => { if (!down) return; const q = pt(e); cut(trail[trail.length - 1] || q, q); trail.push(q); if (trail.length > 8) trail.shift(); });
addEventListener("pointerup", () => { down = false; if (combo >= 3) { score += combo; msg = ["COMBO +" + combo, 50]; } combo = 0; });
const keys = {}; addEventListener("keydown", e => { if (over && (e.code === "Space" || e.code === "Enter")) { track("play_again", { game: "swipe-orchard" }); return reset(); } keys[e.code] = 1; if (e.code === "Space") e.preventDefault(); });
addEventListener("keyup", e => keys[e.code] = 0);
function cut(a, b) { for (const it of items) { if (it.dead) continue; const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((it.x - a[0]) * dx + (it.y - a[1]) * dy) / l));
  if (Math.hypot(a[0] + u * dx - it.x, a[1] + u * dy - it.y) < it.r) { it.dead = true; if (it.bomb) { lives = 0; end(); return; } score++; combo++;
    for (const s of [-1, 1]) bits.push({ x: it.x, y: it.y, vx: it.vx + s * 2.5, vy: it.vy, c: it.c, s, rot: 0 }); } } }
function step() { if (over) return; t++;
  if (t % Math.max(40, 90 - score / 2 | 0) === 0) toss();
  if (keys.ArrowLeft) kx = Math.max(0, kx - 7); if (keys.ArrowRight) kx = Math.min(W, kx + 7);
  if (keys.Space) { cut([kx, 0], [kx, H]); }
  for (const it of items) { it.vy += .3; it.x += it.vx; it.y += it.vy; it.rot += .05; if (!it.dead && it.vy > 0 && it.y > H + 30) { it.dead = true; if (!it.bomb && --lives <= 0) end(); } }
  items = items.filter(i => !i.dead); for (const b of bits) { b.vy += .3; b.x += b.vx; b.y += b.vy; b.rot += .1 * b.s; } bits = bits.filter(b => b.y < H + 40); }
function fruit(x, y, r, c, half, rot) { cx.save(); cx.translate(x, y); cx.rotate(rot); cx.beginPath(); if (half) cx.arc(0, 0, r, half > 0 ? -Math.PI / 2 : Math.PI / 2, half > 0 ? Math.PI / 2 : Math.PI * 1.5); else cx.arc(0, 0, r, 0, 7); cx.fillStyle = c[0]; cx.fill();
  if (half) { cx.fillStyle = c[1]; cx.fillRect(-2, -r + 3, 4, 2 * r - 6); } else { cx.fillStyle = c[1] + "88"; cx.beginPath(); cx.arc(-r / 3, -r / 3, r / 4, 0, 7); cx.fill(); } cx.restore(); }
function loop() { step(); cx.fillStyle = "#2b2d42"; cx.fillRect(0, 0, W, H);
  for (const b of bits) fruit(b.x, b.y, 24, b.c, b.s, b.rot);
  for (const it of items) { if (it.bomb) { cx.fillStyle = "#111"; cx.beginPath(); cx.arc(it.x, it.y, it.r, 0, 7); cx.fill(); cx.strokeStyle = "#e63946"; cx.lineWidth = 3; for (let k = 0; k < 8; k++) { const a = it.rot + k * Math.PI / 4; cx.beginPath(); cx.moveTo(it.x + Math.cos(a) * it.r, it.y + Math.sin(a) * it.r); cx.lineTo(it.x + Math.cos(a) * (it.r + 9), it.y + Math.sin(a) * (it.r + 9)); cx.stroke(); } cx.lineWidth = 1; } else fruit(it.x, it.y, it.r, it.c, 0, it.rot); }
  if (trail.length > 1 && down) { cx.strokeStyle = "#fff"; cx.lineWidth = 4; cx.lineCap = "round"; cx.beginPath(); cx.moveTo(...trail[0]); for (const q of trail) cx.lineTo(...q); cx.stroke(); cx.lineWidth = 1; }
  if (keys.ArrowLeft || keys.ArrowRight || keys.Space) { cx.strokeStyle = keys.Space ? "#fff" : "#fff4"; cx.beginPath(); cx.moveTo(kx, 0); cx.lineTo(kx, H); cx.stroke(); }
  cx.fillStyle = "#fff"; cx.textAlign = "left"; cx.font = "bold 30px system-ui"; cx.fillText(score, 16, 42); cx.textAlign = "right"; cx.fillStyle = "#e63946"; cx.fillText("♥".repeat(Math.max(0, lives)), W - 16, 42); cx.textAlign = "center";
  if (msg && msg[1]-- > 0) { cx.fillStyle = "#ffd166"; cx.font = "bold 24px system-ui"; cx.fillText(msg[0], W / 2, 90); }
  if (!over && score === 0 && !items.length) { cx.fillStyle = "#fff9"; cx.font = "16px system-ui"; cx.fillText("Swipe to slice the fruit — avoid thorn balls", W / 2, H - 20); }
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff"; cx.font = "bold 32px system-ui"; cx.fillText("Game over", W / 2, H / 2 - 20); cx.font = "18px system-ui"; cx.fillText("Score " + score + " · tap to retry", W / 2, H / 2 + 20); }
  requestAnimationFrame(loop); }
reset(); loop();
