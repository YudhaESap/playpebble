// Coil Crawl: steer a growing coil to eat sparks; don't hit walls or yourself.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, N = 20, S = W / N, TOP = H - W;
let body, dir, nd, food, score, over, t, speed, pulse;
function place() { do food = { x: Math.random() * N | 0, y: Math.random() * N | 0 }; while (body.some(p => p.x === food.x && p.y === food.y)); }
function reset() { body = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }]; dir = nd = { x: 1, y: 0 }; score = 0; over = false; t = 0; speed = 9; pulse = 0; place(); track("game_start", { game: "coil-crawl" }); }
function turn(x, y) { if (over) { track("play_again", { game: "coil-crawl" }); return reset(); } if (x !== -dir.x || y !== -dir.y) nd = { x, y }; }
function step() {
  dir = nd; const h = { x: body[0].x + dir.x, y: body[0].y + dir.y };
  if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || body.some(p => p.x === h.x && p.y === h.y)) { over = true; best("coilcrawl", score); track("game_over", { game: "coil-crawl", score }); return; }
  body.unshift(h);
  if (h.x === food.x && h.y === food.y) { score++; pulse = 10; speed = Math.max(3, 9 - (score / 4 | 0)); place(); } else body.pop();
}
function loop() {
  if (!over && ++t >= speed) { t = 0; step(); }
  cx.fillStyle = "#1b1b3a"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#24244d"; cx.fillRect(0, TOP, W, W);
  cx.fillStyle = "#ffd166"; cx.beginPath(); cx.arc(food.x * S + S / 2, TOP + food.y * S + S / 2, S / 2.5 + Math.sin(Date.now() / 120) * 2, 0, 7); cx.fill();
  body.forEach((p, i) => { cx.fillStyle = i ? `hsl(${160 + i * 4},70%,55%)` : "#06d6a0"; cx.fillRect(p.x * S + 1, TOP + p.y * S + 1, S - 2, S - 2); });
  if (pulse-- > 0) { cx.strokeStyle = "rgba(255,209,102," + pulse / 10 + ")"; cx.lineWidth = 4; cx.strokeRect(2, TOP + 2, W - 4, W - 4); }
  cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 22px system-ui"; cx.fillText("Score " + score + " · best " + best("coilcrawl"), W / 2, 40);
  cx.font = "15px system-ui"; cx.fillText("Swipe or arrow keys to steer", W / 2, 72);
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, H / 2 - 45, W, 80); cx.fillStyle = "#fff"; cx.font = "bold 24px system-ui"; cx.fillText("Crashed! Tap to retry", W / 2, H / 2); }
  requestAnimationFrame(loop);
}
let sx, sy;
cv.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; if (over) turn(0, 0); });
cv.addEventListener("pointerup", e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) < 15) return; Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy)); });
addEventListener("keydown", e => { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }[e.code];
  if (m) { e.preventDefault(); turn(...m); } else if (over && (e.code === "Space" || e.code === "Enter")) { e.preventDefault(); turn(0, 0); } });
reset(); loop();
