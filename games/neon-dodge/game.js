// Neon Dodge: drag/arrow to steer, avoid falling blocks, survive longer for points.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height;
let p, rocks, t, score, over, keys = {};
function reset() { p = { x: W / 2, y: H - 50, r: 14 }; rocks = []; t = 0; score = 0; over = false; track("game_start", { game: "neon-dodge" }); }
function loop() {
  if (!over) {
    t++; score = Math.floor(t / 6);
    if (keys.ArrowLeft) p.x -= 6; if (keys.ArrowRight) p.x += 6;
    p.x = Math.max(p.r, Math.min(W - p.r, p.x));
    if (Math.random() < 0.03 + t / 30000) rocks.push({ x: Math.random() * W, y: -20, s: 16 + Math.random() * 26, v: 3 + Math.random() * 2 + t / 900 });
    rocks.forEach(r => r.y += r.v); rocks = rocks.filter(r => r.y < H + 40);
    for (const r of rocks) if (Math.abs(r.x - p.x) < r.s / 2 + p.r * .8 && Math.abs(r.y - p.y) < r.s / 2 + p.r * .8) {
      over = true; best("dodge", score); track("game_over", { game: "neon-dodge", score }); break;
    }
  }
  cx.fillStyle = "rgba(5,5,20,.35)"; cx.fillRect(0, 0, W, H);
  cx.shadowBlur = 14;
  rocks.forEach(r => { cx.shadowColor = cx.fillStyle = "#ff4d6d"; cx.fillRect(r.x - r.s / 2, r.y - r.s / 2, r.s, r.s); });
  cx.shadowColor = cx.fillStyle = "#4cc9f0"; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
  cx.shadowBlur = 0; cx.fillStyle = "#fff"; cx.font = "bold 22px system-ui"; cx.textAlign = "center";
  cx.fillText(score + "   (best " + best("dodge") + ")", W / 2, 34);
  if (over) cx.fillText("Hit! Tap to play again", W / 2, H / 2);
  requestAnimationFrame(loop);
}
function steer(e) { const b = cv.getBoundingClientRect(); p.x = (e.clientX - b.left) * W / b.width; }
cv.addEventListener("pointerdown", e => { if (over) { track("play_again", { game: "neon-dodge" }); reset(); } steer(e); });
cv.addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "touch") steer(e); });
addEventListener("keydown", e => { keys[e.key] = 1; if (over && e.code === "Space") reset(); });
addEventListener("keyup", e => keys[e.key] = 0);
reset(); loop();
