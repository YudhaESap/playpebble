// Trio Tray: original triple-match. Tap tiles into the tray; three alike vanish. Fill the tray (7) and it's over.
const cv = document.getElementById("c"), cx = cv.getContext("2d"), W = cv.width, H = cv.height;
const COL = ["#e63946","#f4a261","#2a9d8f","#457b9d","#9b5de5","#ffb703","#06d6a0","#ef476f"];
let tiles, tray, score, over, level, fx;
function deal() { const kinds = Math.min(COL.length, 4 + level), n = 6 + level * 3; let ids = []; for (let i = 0; i < n; i++) { const k = i % kinds; ids.push(k, k, k); } ids.sort(() => Math.random() - .5);
  tiles = ids.map((k, i) => { const layer = Math.floor(i / 20); return { k, x: 30 + ((i * 7) % 6) * 56 + (layer % 2) * 28, y: 70 + ((i * 3 + layer) % 7) * 52 + (layer % 2) * 26, z: layer, gone: false }; }); }
function reset() { tray = []; score = 0; over = false; level = 1; fx = []; deal(); track("game_start", { game: "trio-tray" }); }
function covered(t) { return tiles.some(o => !o.gone && o.z > t.z && Math.abs(o.x - t.x) < 48 && Math.abs(o.y - t.y) < 48); }
function pick(px, py) {
  if (over) { track("play_again", { game: "trio-tray" }); return reset(); }
  for (let i = tiles.length - 1; i >= 0; i--) { const t = tiles[i]; if (t.gone || px < t.x || px > t.x + 48 || py < t.y || py > t.y + 48 || covered(t)) continue;
    t.gone = true; tray.push(t.k); tray.sort((a, b) => a - b);
    const k = t.k; if (tray.filter(v => v === k).length === 3) { tray = tray.filter(v => v !== k); score += 30; fx.push({ t: 20 }); }
    if (tiles.every(o => o.gone)) { score += 100 * level; level++; deal(); }
    else if (tray.length >= 7) { over = true; best("triotray", score); track("game_over", { game: "trio-tray", score }); }
    return; } }
cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(); pick((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height); });
addEventListener("keydown", e => { if (over && (e.code === "Space" || e.code === "Enter")) pick(0, 0); else if (/^Digit[1-8]$/.test(e.code)) { const k = +e.code[5] - 1, t = [...tiles].reverse().find(o => !o.gone && o.k === k && !covered(o)); if (t) pick(t.x + 24, t.y + 24); } });
function tile(x, y, k, dim) { cx.fillStyle = dim ? "#adb5bd" : "#fff"; cx.fillRect(x, y, 48, 48); cx.strokeStyle = "#343a40"; cx.strokeRect(x, y, 48, 48);
  cx.fillStyle = dim ? "#6c757d" : COL[k]; cx.beginPath(); if (k % 2) cx.arc(x + 24, y + 24, 14, 0, 7); else { cx.moveTo(x + 24, y + 8); cx.lineTo(x + 40, y + 38); cx.lineTo(x + 8, y + 38); } cx.fill();
  cx.fillStyle = "#fff"; cx.font = "bold 12px system-ui"; cx.textAlign = "center"; cx.fillText(k + 1, x + 24, y + 29); }
function loop() {
  cx.fillStyle = "#264653"; cx.fillRect(0, 0, W, H);
  tiles.forEach(t => { if (!t.gone) tile(t.x, t.y, t.k, covered(t)); });
  cx.fillStyle = "#1b2f38"; cx.fillRect(10, H - 80, W - 20, 64); for (let i = 0; i < 7; i++) { cx.strokeStyle = "#577590"; cx.strokeRect(18 + i * 53, H - 72, 48, 48); if (tray[i] !== undefined) tile(18 + i * 53, H - 72, tray[i]); }
  fx = fx.filter(f => f.t-- > 0); cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold " + (24 + (fx.length ? 6 : 0)) + "px system-ui"; cx.fillText(score + "  ·  Lv " + level, W / 2, 40);
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff"; cx.font = "bold 32px system-ui"; cx.fillText("Tray full!", W / 2, H / 2 - 20); cx.font = "18px system-ui"; cx.fillText("Score " + score + " · tap to retry", W / 2, H / 2 + 20); }
  requestAnimationFrame(loop); }
reset(); loop();
