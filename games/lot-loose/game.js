// Lot Loose: original parking-jam puzzle. Tap cars to drive them out in their arrow direction.
const cv = document.getElementById("c"), cx = cv.getContext("2d"), W = cv.width, H = cv.height;
const N = 7, S = 52, OX = 18, OY = 110, D = [[1,0],[0,1],[-1,0],[0,-1]], COL = ["#ef476f","#ffd166","#06d6a0","#118ab2","#8338ec","#fb8500","#3a86ff"];
let cars, level, score, t, over, cur, fx, shake, last;
const occ = (x, y, skip) => cars.find(c => c !== skip && !c.gone && c.cells.some(p => p[0] === x && p[1] === y));
function pathClear(c) { const [dx, dy] = D[c.d]; let [x, y] = c.cells[c.d < 2 ? c.cells.length - 1 : 0];
  for (x += dx, y += dy; x >= 0 && y >= 0 && x < N && y < N; x += dx, y += dy) if (occ(x, y, c)) return false; return true; }
function gen() { cars = []; const want = Math.min(6 + level * 2, 22); let tries = 0;
  while (cars.length < want && tries++ < 3000) { const d = Math.floor(Math.random() * 4), L = Math.random() < 0.3 ? 3 : 2, hz = d % 2 === 0;
    const x = Math.floor(Math.random() * (N - (hz ? L - 1 : 0))), y = Math.floor(Math.random() * (N - (hz ? 0 : L - 1)));
    const cells = []; for (let i = 0; i < L; i++) cells.push(hz ? [x + i, y] : [x, y + i]);
    if (cells.some(p => occ(p[0], p[1]))) continue; const c = { cells, d, col: COL[cars.length % 7], off: 0 };
    if (pathClear(c)) cars.push(c); }
  t = 25 + cars.length * 1.5; }
function reset() { level = 1; score = 0; over = false; cur = [3, 3]; fx = []; shake = null; gen(); track("game_start", { game: "lot-loose" }); }
function tap(x, y) { const c = occ(x, y); if (!c || c.moving) return;
  if (pathClear(c)) { c.moving = true; score += 10; } else { shake = { c, k: 12 }; t -= 2; } }
function step(dt) { if (over) return; t -= dt;
  cars.forEach(c => { if (c.moving) { c.off += dt * 14; if (c.off > N + 3) { c.gone = true; c.moving = false; fx.push({ c: c.col, k: 20, p: c.cells[0] }); } } });
  if (cars.every(c => c.gone)) { score += Math.ceil(t) * 5 + 50; level++; gen(); }
  else if (t <= 0) { t = 0; over = true; best("lotloose", score); track("game_over", { game: "lot-loose", score }); }
  if (shake && --shake.k <= 0) shake = null; fx = fx.filter(f => --f.k > 0); }
function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect(x, y, w, h, r); cx.fill(); }
function draw() { cx.fillStyle = "#2b2d42"; cx.fillRect(0, 0, W, H);
  cx.fillStyle = "#fff"; cx.font = "bold 22px sans-serif"; cx.textAlign = "left"; cx.fillText("Lot " + level, 18, 36); cx.textAlign = "right"; cx.fillText(score, W - 18, 36);
  cx.font = "14px sans-serif"; cx.fillText("Best " + best("lotloose"), W - 18, 58);
  cx.fillStyle = "#444a66"; rr(18, 72, W - 36, 14, 7); cx.fillStyle = t < 6 ? "#ef476f" : "#06d6a0"; rr(18, 72, (W - 36) * Math.min(1, t / 40), 14, 7);
  cx.fillStyle = "#3d405b"; rr(OX - 6, OY - 6, N * S + 12, N * S + 12, 10);
  cx.strokeStyle = "#5c6081"; cx.setLineDash([6, 6]); for (let i = 1; i < N; i++) { cx.beginPath(); cx.moveTo(OX + i * S, OY); cx.lineTo(OX + i * S, OY + N * S); cx.stroke(); cx.beginPath(); cx.moveTo(OX, OY + i * S); cx.lineTo(OX + N * S, OY + i * S); cx.stroke(); } cx.setLineDash([]);
  cx.save(); cx.beginPath(); cx.rect(0, OY - 6, W, N * S + 12); cx.clip();
  cars.forEach(c => { if (c.gone) return; const [dx, dy] = D[c.d]; let ox = dx * c.off * S, oy = dy * c.off * S;
    if (shake && shake.c === c) { ox += Math.sin(shake.k * 2) * 4; }
    const xs = c.cells.map(p => p[0]), ys = c.cells.map(p => p[1]), x = OX + Math.min(...xs) * S + 5 + ox, y = OY + Math.min(...ys) * S + 5 + oy;
    const w = (Math.max(...xs) - Math.min(...xs) + 1) * S - 10, h = (Math.max(...ys) - Math.min(...ys) + 1) * S - 10;
    cx.fillStyle = c.col; rr(x, y, w, h, 10); cx.fillStyle = "rgba(255,255,255,.35)"; rr(x + w / 2 - w / 4 + dx * w / 5, y + h / 2 - h / 4 + dy * h / 5, w / 2, h / 2, 6);
    cx.fillStyle = "#1d1f33"; cx.save(); cx.translate(x + w / 2, y + h / 2); cx.rotate(Math.atan2(dy, dx)); cx.beginPath(); cx.moveTo(12, 0); cx.lineTo(-6, -9); cx.lineTo(-6, 9); cx.fill(); cx.restore(); });
  cx.restore();
  fx.forEach(f => { cx.globalAlpha = f.k / 20; cx.fillStyle = f.c; cx.font = "bold 20px sans-serif"; cx.textAlign = "center"; cx.fillText("+10", OX + f.p[0] * S + S / 2, OY + f.p[1] * S - (20 - f.k)); cx.globalAlpha = 1; });
  cx.strokeStyle = "#fff"; cx.lineWidth = 2; cx.strokeRect(OX + cur[0] * S + 2, OY + cur[1] * S + 2, S - 4, S - 4); cx.lineWidth = 1;
  cx.fillStyle = "#ccc"; cx.font = "15px sans-serif"; cx.textAlign = "center"; cx.fillText("Tap a car to drive it out its arrow way", W / 2, OY + N * S + 40);
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff"; cx.font = "bold 34px sans-serif"; cx.fillText("Time's up!", W / 2, H / 2 - 30);
    cx.font = "20px sans-serif"; cx.fillText("Score " + score + "  ·  Best " + best("lotloose"), W / 2, H / 2 + 10); cx.fillText("Tap or press Space to retry", W / 2, H / 2 + 46); } }
cv.addEventListener("pointerdown", e => { if (over) { track("play_again", { game: "lot-loose" }); return reset(); }
  const r = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) * W / r.width - OX) / S), y = Math.floor(((e.clientY - r.top) * H / r.height - OY) / S);
  if (x >= 0 && y >= 0 && x < N && y < N) { cur = [x, y]; tap(x, y); } });
addEventListener("keydown", e => { if (over) { if (e.code === "Space" || e.code === "Enter") { track("play_again", { game: "lot-loose" }); reset(); } return; }
  const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
  if (m) { cur = [Math.max(0, Math.min(N - 1, cur[0] + m[0])), Math.max(0, Math.min(N - 1, cur[1] + m[1]))]; e.preventDefault(); }
  if (e.code === "Space" || e.code === "Enter") { tap(cur[0], cur[1]); e.preventDefault(); } });
function loop(ts) { const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; step(dt); draw(); requestAnimationFrame(loop); }
reset(); requestAnimationFrame(loop);
