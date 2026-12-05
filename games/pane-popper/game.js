// Pane Popper: bounce the ball with a paddle to pop every glass pane. Each cleared wall adds a row and speed.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, COLS = 8, BW = W / COLS, BH = 22;
let px, b, panes, score, lives, wave, over, keys = {}, parts = [];
function wall() { panes = []; const rows = Math.min(3 + wave, 9); for (let r = 0; r < rows; r++) for (let c = 0; c < COLS; c++) panes.push({ x: c * BW, y: 70 + r * BH, hp: r < wave - 2 ? 2 : 1, h: (r * 40 + c * 6) % 360 }); }
function serve() { const sp = 4 + wave * 0.5; b = { x: px, y: H - 60, vx: sp * (Math.random() < .5 ? -.6 : .6), vy: -sp, stuck: true }; }
function reset() { px = W / 2; score = 0; lives = 3; wave = 1; over = false; wall(); serve(); track("game_start", { game: "pane-popper" }); }
function act() { if (over) { track("play_again", { game: "pane-popper" }); return reset(); } b.stuck = false; }
function loop() {
  if (keys.ArrowLeft) px -= 7; if (keys.ArrowRight) px += 7; px = Math.max(40, Math.min(W - 40, px));
  if (!over) { if (b.stuck) { b.x = px; b.y = H - 52; } else { b.x += b.vx; b.y += b.vy;
    if (b.x < 7 || b.x > W - 7) { b.vx *= -1; b.x = Math.max(7, Math.min(W - 7, b.x)); } if (b.y < 7) { b.vy = Math.abs(b.vy); }
    if (b.vy > 0 && b.y > H - 52 && b.y < H - 38 && Math.abs(b.x - px) < 46) { const sp = Math.hypot(b.vx, b.vy), a = (b.x - px) / 46 * 1.1; b.vx = sp * Math.sin(a); b.vy = -sp * Math.cos(a); }
    for (const p of panes) if (b.x > p.x && b.x < p.x + BW && b.y > p.y - 6 && b.y < p.y + BH + 6) { b.vy *= -1; p.hp--; score += 10; for (let i = 0; i < 6; i++) parts.push({ x: b.x, y: b.y, vx: Math.random() * 6 - 3, vy: Math.random() * 6 - 3, t: 25, h: p.h }); break; }
    panes = panes.filter(p => p.hp > 0); if (!panes.length) { wave++; score += 100; track("level_clear", { game: "pane-popper", wave }); wall(); serve(); }
    if (b.y > H + 10) { lives--; if (lives <= 0) { over = true; best("panepopper", score); track("game_over", { game: "pane-popper", score }); } else serve(); } } }
  cx.fillStyle = over ? "#2b0f1e" : "#0b132b"; cx.fillRect(0, 0, W, H);
  panes.forEach(p => { cx.fillStyle = `hsl(${p.h},80%,${p.hp > 1 ? 45 : 62}%)`; cx.fillRect(p.x + 2, p.y + 2, BW - 4, BH - 4); cx.fillStyle = "rgba(255,255,255,.35)"; cx.fillRect(p.x + 5, p.y + 4, BW / 3, 3); });
  parts.forEach(q => { q.x += q.vx; q.y += q.vy; q.t--; cx.fillStyle = `hsla(${q.h},90%,70%,${q.t / 25})`; cx.fillRect(q.x, q.y, 4, 4); }); parts = parts.filter(q => q.t > 0);
  cx.fillStyle = "#5bc0be"; cx.fillRect(px - 45, H - 40, 90, 12); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(b.x, b.y, 7, 0, 7); cx.fill();
  cx.textAlign = "center"; cx.font = "bold 20px system-ui"; cx.fillText("Score " + score + " · wave " + wave + " · " + "♥".repeat(Math.max(0, lives)) + " · best " + best("panepopper"), W / 2, 40);
  if (b.stuck && !over) { cx.font = "15px system-ui"; cx.fillText("Drag or ←/→ to move · tap or Space to launch", W / 2, H / 2 + 60); }
  if (over) { cx.font = "bold 26px system-ui"; cx.fillText("Game over! Tap to retry", W / 2, H / 2 + 60); }
  requestAnimationFrame(loop);
}
function mx(e) { const r = cv.getBoundingClientRect(); px = (e.clientX - r.left) * W / r.width; }
cv.addEventListener("pointerdown", e => { mx(e); act(); }); cv.addEventListener("pointermove", mx);
addEventListener("keydown", e => { keys[e.code] = 1; if (e.code === "Space") { e.preventDefault(); act(); } }); addEventListener("keyup", e => keys[e.code] = 0);
reset(); loop();
