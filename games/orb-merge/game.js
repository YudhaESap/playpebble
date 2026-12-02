// Orb Merge: 4x4 sliding board; equal orbs merge and double. Swipe or arrow keys.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const N = 4, S = cv.width / N;
let g, score, over;
function reset() { g = Array.from({ length: N }, () => Array(N).fill(0)); score = 0; over = false; add(); add(); track("game_start", { game: "orb-merge" }); draw(); }
function add() {
  const e = []; g.forEach((r, y) => r.forEach((v, x) => !v && e.push([x, y])));
  if (e.length) { const [x, y] = e[Math.random() * e.length | 0]; g[y][x] = Math.random() < .9 ? 2 : 4; }
}
function slide(row) {
  const a = row.filter(v => v), out = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] === a[i + 1]) { out.push(a[i] * 2); score += a[i] * 2; i++; } else out.push(a[i]);
  }
  while (out.length < N) out.push(0); return out;
}
function rot(m) { return m[0].map((_, i) => m.map(r => r[i]).reverse()); }
function move(d) { // 0 left,1 up,2 right,3 down
  if (over) { track("play_again", { game: "orb-merge" }); return reset(); }
  let m = g; for (let i = 0; i < (4 - d) % 4; i++) m = rot(m);
  const before = JSON.stringify(m); m = m.map(slide);
  const moved = JSON.stringify(m) !== before;
  for (let i = 0; i < d; i++) m = rot(m);
  if (moved) { g = m; add(); if (!canMove()) { over = true; best("orb", score); track("game_over", { game: "orb-merge", score }); } }
  draw();
}
function canMove() {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = g[y][x]; if (!v || (x < N - 1 && g[y][x + 1] === v) || (y < N - 1 && g[y + 1][x] === v)) return true;
  } return false;
}
function draw() {
  cx.fillStyle = "#14162b"; cx.fillRect(0, 0, cv.width, cv.height);
  g.forEach((r, y) => r.forEach((v, x) => {
    const px = x * S + S / 2, py = y * S + S / 2 + 40;
    cx.beginPath(); cx.arc(px, py, S * .42, 0, 7);
    cx.fillStyle = v ? `hsl(${(Math.log2(v) * 37) % 360},70%,55%)` : "#23264a"; cx.fill();
    if (v) { cx.fillStyle = "#fff"; cx.font = `bold ${v > 999 ? 18 : 24}px system-ui`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(v, px, py); }
  }));
  cx.fillStyle = "#fff"; cx.font = "bold 18px system-ui"; cx.textAlign = "left"; cx.textBaseline = "top";
  cx.fillText("Score " + score + "   Best " + best("orb"), 10, 10);
  if (over) { cx.textAlign = "center"; cx.fillText("No moves — tap to retry", cv.width / 2, cv.height / 2); }
}
addEventListener("keydown", e => {
  const k = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 }[e.key];
  if (k !== undefined) { e.preventDefault(); move(k); }
});
let sx, sy;
cv.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; });
cv.addEventListener("pointerup", e => {
  const dx = e.clientX - sx, dy = e.clientY - sy;
  if (over) return move(0);
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  move(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 2) : (dy < 0 ? 1 : 3));
});
reset();
