// Stack Tower: tap to drop the sliding block; overhang is trimmed.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, BH = 24;
let stack, cur, dir, speed, score, over;
function reset() {
  stack = [{ x: W / 2 - 100, w: 200 }]; score = 0; over = false; speed = 2.5;
  spawn(); track("game_start", { game: "stack-tower" });
}
function spawn() { const top = stack[stack.length - 1]; cur = { x: 0, w: top.w }; dir = 1; }
function drop() {
  if (over) { track("play_again", { game: "stack-tower" }); return reset(); }
  const top = stack[stack.length - 1];
  const l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w);
  if (r - l <= 0) { over = true; best("stack", score); track("game_over", { game: "stack-tower", score }); return; }
  stack.push({ x: l, w: r - l }); score++; speed += 0.15; spawn();
}
function draw() {
  if (!over) { cur.x += dir * speed; if (cur.x + cur.w > W || cur.x < 0) dir *= -1; }
  cx.fillStyle = "#0b0d1f"; cx.fillRect(0, 0, W, H);
  const off = Math.max(0, stack.length - 14) * BH;
  stack.forEach((b, i) => {
    cx.fillStyle = `hsl(${(i * 18) % 360},75%,60%)`;
    cx.fillRect(b.x, H - (i + 1) * BH + off, b.w, BH - 2);
  });
  if (!over) { cx.fillStyle = "#fff"; cx.fillRect(cur.x, H - (stack.length + 1) * BH + off, cur.w, BH - 2); }
  cx.fillStyle = "#fff"; cx.font = "bold 28px system-ui"; cx.textAlign = "center";
  cx.fillText(score, W / 2, 44);
  cx.font = "14px system-ui"; cx.fillText("Best " + best("stack"), W / 2, 66);
  if (over) { cx.font = "bold 24px system-ui"; cx.fillText("Game over — tap to retry", W / 2, H / 2); }
  requestAnimationFrame(draw);
}
cv.addEventListener("pointerdown", drop);
addEventListener("keydown", e => { if (e.code === "Space") { e.preventDefault(); drop(); } });
reset(); draw();
