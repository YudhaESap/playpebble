// Boing Ladder: original endless vertical jumper. Steer left/right, land on pads, climb.
const cv = document.getElementById("c"), cx = cv.getContext("2d"), W = cv.width, H = cv.height;
let p, pads, cam, score, over, tx, keys = {};
function pad(y) { const r = Math.random(), lvl = Math.min(1, -y / 8000); return { x: 20 + Math.random() * (W - 100), y, w: 64, t: r < .12 + lvl * .25 ? "move" : r < .2 + lvl * .3 ? "crumble" : "n", vx: 1 + lvl * 2 }; }
function reset() { p = { x: W / 2, y: H - 80, vx: 0, vy: -11 }; pads = []; for (let y = H - 40; y > -H; y -= 70) pads.push(pad(y)); pads[0].x = W / 2 - 32; pads[0].t = "n"; cam = 0; score = 0; over = false; tx = null; track("game_start", { game: "boing-ladder" }); }
function end() { over = true; best("boingladder", score); track("game_over", { game: "boing-ladder", score }); }
function retry() { track("play_again", { game: "boing-ladder" }); reset(); }
cv.addEventListener("pointerdown", e => { if (over) return retry(); move(e); });
cv.addEventListener("pointermove", e => { if (e.buttons || e.pointerType !== "mouse") move(e); });
cv.addEventListener("pointerup", () => tx = null);
function move(e) { const r = cv.getBoundingClientRect(); tx = (e.clientX - r.left) * W / r.width; }
addEventListener("keydown", e => { if (over && (e.code === "Space" || e.code === "Enter")) return retry(); keys[e.code] = 1; });
addEventListener("keyup", e => keys[e.code] = 0);
function step() {
  if (over) return;
  let ax = (keys.ArrowLeft || keys.KeyA ? -1 : 0) + (keys.ArrowRight || keys.KeyD ? 1 : 0);
  if (tx !== null) ax = Math.max(-1, Math.min(1, (tx - p.x) / 40));
  p.vx = p.vx * .85 + ax * 1.2; p.x += p.vx; if (p.x < 0) p.x += W; if (p.x > W) p.x -= W;
  p.vy += .4; const py = p.y; p.y += p.vy;
  for (const q of pads) { if (q.t === "move") { q.x += q.vx; if (q.x < 0 || q.x > W - q.w) q.vx *= -1; }
    if (!q.gone && p.vy > 0 && py + 12 <= q.y && p.y + 12 >= q.y && p.x > q.x - 8 && p.x < q.x + q.w + 8) { if (q.t === "crumble") { q.gone = true; } else { p.vy = -11; q.hit = 8; } } }
  if (p.y < cam + H * .4) cam = p.y - H * .4;
  score = Math.max(score, Math.floor((H - 80 - p.y) / 10));
  pads = pads.filter(q => q.y < cam + H + 20); let top = Math.min(...pads.map(q => q.y)); while (top > cam - 80) { top -= 60 + Math.min(40, score / 60); pads.push(pad(top)); }
  if (p.y > cam + H + 30) end(); }
function loop() {
  step(); const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1d3557"); g.addColorStop(1, "#457b9d"); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  for (const q of pads) { if (q.gone) continue; const y = q.y - cam - (q.hit > 0 ? q.hit-- / 2 : 0); cx.fillStyle = q.t === "move" ? "#ffd166" : q.t === "crumble" ? "#bc6c25" : "#80ed99"; cx.beginPath(); cx.roundRect(q.x, y, q.w, 12, 6); cx.fill(); if (q.t === "crumble") { cx.strokeStyle = "#5a3a12"; cx.beginPath(); cx.moveTo(q.x + 20, y); cx.lineTo(q.x + 28, y + 12); cx.moveTo(q.x + 44, y); cx.lineTo(q.x + 38, y + 12); cx.stroke(); } }
  const y = p.y - cam, s = p.vy < 0 ? 1.1 : .92; cx.fillStyle = "#f72585"; cx.beginPath(); cx.ellipse(p.x, y, 13 / s, 13 * s, 0, 0, 7); cx.fill(); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(p.x - 4, y - 3, 3.5, 0, 7); cx.arc(p.x + 5, y - 3, 3.5, 0, 7); cx.fill(); cx.fillStyle = "#000"; cx.beginPath(); cx.arc(p.x - 4 + p.vx * .3, y - 3, 1.6, 0, 7); cx.arc(p.x + 5 + p.vx * .3, y - 3, 1.6, 0, 7); cx.fill();
  cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 32px system-ui"; cx.fillText(score, W / 2, 46);
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff"; cx.font = "bold 32px system-ui"; cx.fillText("You fell!", W / 2, H / 2 - 20); cx.font = "18px system-ui"; cx.fillText("Height " + score + " · tap to retry", W / 2, H / 2 + 20); }
  requestAnimationFrame(loop); }
reset(); loop();
