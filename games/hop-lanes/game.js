// Hop Lanes: hop a chick up through traffic lanes and drifting logs. Endless, faster as you climb.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, S = 40, COLSN = W / S;
let lanes, px, py, cam, score, over, hopT;
function mkLane(r) {
  if (r < 2) return { r, type: "grass", items: [] };
  const type = Math.random() < 0.3 ? "river" : Math.random() < 0.25 ? "grass" : "road";
  const dir = Math.random() < 0.5 ? 1 : -1, sp = (0.8 + Math.random() * 1.2 + r * 0.01) * dir, items = [];
  if (type !== "grass") { const len = type === "river" ? 3 : 1.5, n = type === "river" ? 3 : 2;
    for (let i = 0; i < n; i++) items.push({ x: i * (W / n) + Math.random() * 40, len: len * S }); }
  return { r, type, sp, items };
}
function lane(r) { while (lanes.length <= r) lanes.push(mkLane(lanes.length)); return lanes[r]; }
function reset() { lanes = []; px = 4; py = 0; cam = 0; score = 0; over = false; hopT = 0; track("game_start", { game: "hop-lanes" }); }
function hop(dx, dy) {
  if (over) { track("play_again", { game: "hop-lanes" }); return reset(); }
  px = Math.max(0, Math.min(COLSN - 1, Math.round(px + dx))); py = Math.max(0, py + dy); hopT = 6;
  if (py > score) score = py;
}
function onItem(L) { const x = px * S + S / 2; return L.items.some(it => x > it.x && x < it.x + it.len); }
function die() { over = true; best("hoplanes", score); track("game_over", { game: "hop-lanes", score }); }
function loop() {
  if (!over) {
    for (let r = Math.max(0, Math.floor(cam) - 1); r < cam + H / S + 2; r++) { const L = lane(r);
      L.items.forEach(it => { it.x += L.sp; if (it.x > W + 20) it.x = -it.len - 20; if (it.x < -it.len - 20) it.x = W + 20; }); }
    const L = lane(py);
    if (L.type === "road" && onItem(L)) die();
    if (L.type === "river") { if (!onItem(L)) die(); else { px += L.sp / S; if (px < -0.4 || px > COLSN - 0.6) die(); } }
    cam += 0.006 + score * 0.0004; if (cam < py - 6) cam = py - 6; if (py < cam - 0.5) die();
  }
  const y0 = r => H - (r - cam + 1) * S;
  for (let r = Math.floor(cam) - 1; r < cam + H / S + 1; r++) { if (r < 0) continue; const L = lane(r), y = y0(r);
    cx.fillStyle = L.type === "road" ? "#3d405b" : L.type === "river" ? "#219ebc" : "#81b29a"; cx.fillRect(0, y, W, S);
    L.items.forEach(it => { cx.fillStyle = L.type === "road" ? "#e07a5f" : "#8d5524"; cx.fillRect(it.x, y + 6, it.len, S - 12); });
  }
  const b = hopT-- > 0 ? 6 : 0; cx.fillStyle = "#f2cc8f"; cx.beginPath(); cx.arc(px * S + S / 2, y0(py) + S / 2 - b, 13, 0, 7); cx.fill();
  cx.fillStyle = "#e76f51"; cx.fillRect(px * S + S / 2 - 3, y0(py) + S / 2 - b + 3, 6, 4);
  cx.fillStyle = "#fff"; cx.font = "bold 22px system-ui"; cx.textAlign = "center"; cx.fillText("Score " + score + " · best " + best("hoplanes"), W / 2, 30);
  if (over) { cx.fillStyle = "rgba(0,0,0,.6)"; cx.fillRect(0, H / 2 - 40, W, 80); cx.fillStyle = "#fff"; cx.fillText("Splat! Tap to hop again", W / 2, H / 2 + 8); }
  requestAnimationFrame(loop);
}
let sx, sy;
cv.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; });
cv.addEventListener("pointerup", e => { const dx = e.clientX - sx, dy = e.clientY - sy;
  if (Math.abs(dx) < 20 && Math.abs(dy) < 20) hop(0, 1); else if (Math.abs(dx) > Math.abs(dy)) hop(Math.sign(dx), 0); else hop(0, dy < 0 ? 1 : -1); });
addEventListener("keydown", e => { const m = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], " ": [0, 1] }[e.key];
  if (m) { e.preventDefault(); hop(m[0], m[1]); } });
reset(); loop();
