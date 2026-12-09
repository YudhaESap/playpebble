// Slab Slot: original block-placement puzzle. Drag shapes onto the grid, clear full lines.
const cv = document.getElementById("c"), cx = cv.getContext("2d"), W = cv.width, H = cv.height;
const N = 8, S = 44, OX = 24, OY = 70, COL = ["#ef476f","#ffd166","#06d6a0","#118ab2","#8338ec","#fb8500"];
const SH = [[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],
 [[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[0,2],[1,2]]];
let g, hand, score, over, drag, sel, cur, fx;
function deal() { hand = [0,1,2].map(() => ({ s: SH[Math.floor(Math.random() * SH.length)], c: COL[Math.floor(Math.random() * 6)] })); }
function reset() { g = Array.from({ length: N }, () => Array(N).fill(null)); score = 0; over = false; drag = null; sel = 0; cur = [3,3]; fx = []; deal(); track("game_start", { game: "slab-slot" }); }
const fits = (s, x, y) => s.every(([a,b]) => x+a >= 0 && x+a < N && y+b >= 0 && y+b < N && !g[y+b][x+a]);
const anyFit = () => hand.some(h => h && g.some((r, y) => r.some((_, x) => fits(h.s, x, y))));
function place(i, x, y) {
  const h = hand[i]; if (!h || !fits(h.s, x, y)) return false;
  h.s.forEach(([a,b]) => g[y+b][x+a] = h.c); score += h.s.length; hand[i] = null;
  const rows = [], cols = []; for (let k = 0; k < N; k++) { if (g[k].every(v => v)) rows.push(k); if (g.every(r => r[k])) cols.push(k); }
  rows.forEach(r => { for (let k = 0; k < N; k++) { fx.push([k, r, 20]); g[r][k] = null; } }); cols.forEach(c => { for (let k = 0; k < N; k++) { fx.push([c, k, 20]); g[k][c] = null; } });
  const n = rows.length + cols.length; if (n) score += 10 * n * n;
  if (hand.every(v => !v)) deal(); sel = hand.findIndex(v => v);
  if (!anyFit()) { over = true; best("slabslot", score); track("game_over", { game: "slab-slot", score }); }
  return true; }
const slotX = i => 20 + i * 125, SY = 450, MS = 22;
function pt(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
cv.addEventListener("pointerdown", e => { const [x, y] = pt(e); if (over) { track("play_again", { game: "slab-slot" }); return reset(); }
  const i = Math.floor((x - 20) / 125); if (y > SY - 10 && i >= 0 && i < 3 && hand[i]) { drag = { i, x, y }; sel = i; } });
cv.addEventListener("pointermove", e => { if (drag) { [drag.x, drag.y] = pt(e); } });
cv.addEventListener("pointerup", () => { if (!drag) return; const p = dropCell(); place(drag.i, p[0], p[1]); drag = null; });
function dropCell() { return [Math.round((drag.x - OX - S) / S), Math.round((drag.y - OY - S * 2.2) / S)]; }
addEventListener("keydown", e => { if (over) { if (e.code === "Space" || e.code === "Enter") { track("play_again", { game: "slab-slot" }); reset(); } return; }
  const d = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[e.code];
  if (d) { cur = [Math.max(0, Math.min(N-1, cur[0]+d[0])), Math.max(0, Math.min(N-1, cur[1]+d[1]))]; e.preventDefault(); }
  if (/^Digit[123]$/.test(e.code) && hand[+e.code[5]-1]) sel = +e.code[5]-1;
  if (e.code === "Enter" || e.code === "Space") { place(sel, cur[0], cur[1]); e.preventDefault(); } });
function cell(x, y, c, s, a) { cx.globalAlpha = a; cx.fillStyle = c; cx.beginPath(); cx.roundRect(x+2, y+2, s-4, s-4, 6); cx.fill(); cx.globalAlpha = 1; }
function loop() {
  cx.fillStyle = "#1d1b2f"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 32px system-ui"; cx.fillText(score, W/2, 50);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) cell(OX + x*S, OY + y*S, g[y][x] || "#2e2b48", S, 1);
  let gh = null; if (drag) gh = [drag.i, ...dropCell()]; else if (hand[sel] && !over) gh = [sel, ...cur];
  if (gh && hand[gh[0]] && fits(hand[gh[0]].s, gh[1], gh[2])) hand[gh[0]].s.forEach(([a,b]) => cell(OX + (gh[1]+a)*S, OY + (gh[2]+b)*S, hand[gh[0]].c, S, .4));
  fx = fx.filter(f => f[2]-- > 0); fx.forEach(f => cell(OX + f[0]*S, OY + f[1]*S, "#fff", S, f[2]/20));
  hand.forEach((h, i) => { if (!h || (drag && drag.i === i)) return; h.s.forEach(([a,b]) => cell(slotX(i) + a*MS, SY + b*MS, h.c, MS, 1));
    if (i === sel) { cx.strokeStyle = "#fff4"; cx.strokeRect(slotX(i) - 4, SY - 4, 100, 100); } });
  if (drag) hand[drag.i].s.forEach(([a,b]) => cell(drag.x - S + a*S, drag.y - S*2.2 + b*S, hand[drag.i].c, S, .9));
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff"; cx.font = "bold 32px system-ui"; cx.fillText("No room left!", W/2, H/2 - 20); cx.font = "18px system-ui"; cx.fillText("Score " + score + " · tap to retry", W/2, H/2 + 20); }
  requestAnimationFrame(loop); }
reset(); loop();
