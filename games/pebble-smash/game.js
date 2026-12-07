// Pebble Smash: original brick-breaker. Paddle bounces a pebble into bricks.
const cv = document.getElementById("c"), cx = cv.getContext("2d"), W = cv.width, H = cv.height;
let px, b, bricks, score, lives, wave, over, keys = {}, held, combo, fx;
function makeWave() { bricks = []; for (let r = 0; r < 5 + Math.min(wave, 4); r++) for (let c = 0; c < 8; c++) bricks.push({ x: 8 + c * 48, y: 110 + r * 22, hp: r < wave - 1 ? 2 : 1, h: (r * 40 + wave * 30) % 360 }); serve(); }
function serve() { held = true; b = { x: px, y: H - 60, vx: 0, vy: 0 }; }
function reset() { px = W / 2; score = 0; lives = 3; wave = 1; over = false; fx = []; combo = 0; makeWave(); track("game_start", { game: "pebble-smash" }); }
function launch() { if (over) { track("play_again", { game: "pebble-smash" }); return reset(); } if (held) { held = false; const s = 5 + wave * .6; b.vx = s * (Math.random() - .5); b.vy = -s; } }
function end() { over = true; best("pebblesmash", score); track("game_over", { game: "pebble-smash", score, wave }); }
function step() {
  if (keys.ArrowLeft) px -= 7; if (keys.ArrowRight) px += 7; px = Math.max(40, Math.min(W - 40, px));
  if (held) { b.x = px; b.y = H - 52; return; }
  b.x += b.vx; b.y += b.vy;
  if (b.x < 6 || b.x > W - 6) { b.vx *= -1; b.x = Math.max(6, Math.min(W - 6, b.x)); }
  if (b.y < 6) { b.vy = Math.abs(b.vy); }
  if (b.vy > 0 && b.y > H - 50 && b.y < H - 36 && Math.abs(b.x - px) < 46) {
    const sp = Math.hypot(b.vx, b.vy), a = (b.x - px) / 46 * 1.1; b.vx = sp * Math.sin(a); b.vy = -sp * Math.cos(a); combo = 0;
  }
  if (b.y > H + 10) { lives--; fx.push({ x: W / 2, y: H / 2, t: 40, s: "-♥" }); if (lives <= 0) end(); else serve(); return; }
  for (const k of bricks) if (k.hp > 0 && b.x > k.x - 6 && b.x < k.x + 50 && b.y > k.y - 6 && b.y < k.y + 24) {
    const ox = Math.min(b.x - k.x + 6, k.x + 50 - b.x), oy = Math.min(b.y - k.y + 6, k.y + 24 - b.y);
    if (ox < oy) b.vx *= -1; else b.vy *= -1;
    k.hp--; combo++; const p = combo * wave; score += p; fx.push({ x: k.x + 22, y: k.y, t: 25, s: "+" + p }); break;
  }
  if (bricks.every(k => k.hp <= 0)) { wave++; track("level_up", { game: "pebble-smash", wave }); makeWave(); }
}
function loop() {
  if (!over) step();
  cx.fillStyle = "#1d1b2f"; cx.fillRect(0, 0, W, H);
  bricks.forEach(k => { if (k.hp > 0) { cx.fillStyle = `hsl(${k.h},70%,${k.hp > 1 ? 40 : 60}%)`; cx.fillRect(k.x, k.y, 44, 18); } });
  cx.fillStyle = "#f4a261"; cx.fillRect(px - 44, H - 44, 88, 12);
  cx.fillStyle = "#eee"; cx.beginPath(); cx.arc(b.x, b.y, 7, 0, 7); cx.fill();
  fx = fx.filter(f => f.t-- > 0); fx.forEach(f => { cx.fillStyle = "rgba(255,255,255," + f.t / 30 + ")"; cx.font = "bold 18px system-ui"; cx.textAlign = "center"; cx.fillText(f.s, f.x, f.y - (30 - f.t)); });
  cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 20px system-ui";
  cx.fillText("Score " + score + " · Wave " + wave + " · " + "♥".repeat(Math.max(0, lives)) + " · best " + best("pebblesmash"), W / 2, 45);
  if (held && !over) { cx.font = "16px system-ui"; cx.fillText("Tap or press Space to launch", W / 2, H / 2 + 60); }
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, H / 2 - 45, W, 80); cx.fillStyle = "#fff"; cx.font = "bold 24px system-ui"; cx.fillText("Game over! Tap to retry", W / 2, H / 2); }
  requestAnimationFrame(loop);
}
function toX(e) { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) * W / r.width; }
cv.addEventListener("pointermove", e => { px = toX(e); });
cv.addEventListener("pointerdown", e => { px = toX(e); launch(); });
addEventListener("keydown", e => { keys[e.key] = true; if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); launch(); } });
addEventListener("keyup", e => { keys[e.key] = false; });
reset(); loop();
