// Tint Tide: flood the board from the top-left corner, picking colors, within a move limit.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, N = 12, C = ["#ef476f","#ffd166","#06d6a0","#118ab2","#9b5de5","#f78c6b"], S = W / N;
let g, moves, lim, level, over, won, flash;
function reset(keep) { if (!keep) level = 1; g = []; for (let i = 0; i < N * N; i++) g.push(Math.random() * 6 | 0); moves = 0; lim = Math.max(16, 26 - level); over = won = false; flash = 0; track("game_start", { game: "tint-tide", level }); }
function region() { const t = g[0], seen = new Set([0]), q = [0]; while (q.length) { const i = q.pop(), x = i % N, y = i / N | 0; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy]) => { const a = x+dx, b = y+dy, j = b*N+a; if (a>=0&&b>=0&&a<N&&b<N&&!seen.has(j)&&g[j]===t) { seen.add(j); q.push(j); } }); } return seen; }
function pick(c) {
  if (over) { track("play_again", { game: "tint-tide" }); return reset(won); }
  if (c === g[0]) return; region().forEach(i => g[i] = c); moves++; flash = 8;
  if (region().size === N * N) { won = over = true; best("tinttide", level); track("level_clear", { game: "tint-tide", level, moves }); level++; }
  else if (moves >= lim) { over = true; best("tinttide", level - 1); track("game_over", { game: "tint-tide", score: level - 1 }); }
}
function loop() {
  cx.fillStyle = "#14213d"; cx.fillRect(0, 0, W, H);
  for (let i = 0; i < N * N; i++) { cx.fillStyle = C[g[i]]; cx.fillRect((i % N) * S, 70 + (i / N | 0) * S, S + 0.5, S + 0.5); }
  if (flash-- > 0) { cx.fillStyle = "rgba(255,255,255," + flash / 30 + ")"; cx.fillRect(0, 70, W, W); }
  const by = 90 + W, bw = W / 6;
  C.forEach((c, i) => { cx.fillStyle = c; cx.beginPath(); cx.arc(bw * i + bw / 2, by + 30, bw / 2 - 8, 0, 7); cx.fill(); cx.fillStyle = "#14213d"; cx.font = "bold 16px system-ui"; cx.textAlign = "center"; cx.fillText(i + 1, bw * i + bw / 2, by + 36); });
  cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 20px system-ui";
  cx.fillText("Level " + level + " · moves " + moves + "/" + lim + " · best " + best("tinttide"), W / 2, 42);
  cx.font = "15px system-ui"; if (!over && moves === 0) cx.fillText("Fill the whole board with one color", W / 2, by + 90);
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, H / 2 - 50, W, 90); cx.fillStyle = "#fff"; cx.font = "bold 24px system-ui"; cx.fillText(won ? "Flooded! Tap for next level" : "Out of moves! Tap to retry", W / 2, H / 2); }
  requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (over) return pick(0); if (y > 90 + W && y < 90 + W + 60) pick(Math.min(5, x / (W / 6) | 0)); else if (y > 70 && y < 70 + W) pick(g[(Math.min(N-1, (y - 70) / S | 0)) * N + Math.min(N-1, x / S | 0)]); });
addEventListener("keydown", e => { const k = +e.key; if (k >= 1 && k <= 6) pick(k - 1); else if (over && (e.code === "Space" || e.code === "Enter")) { e.preventDefault(); pick(0); } });
reset(); loop();
