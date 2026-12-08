// Echo Pads: original memory-sequence game. Watch the pads light up, then repeat the pattern.
const cv = document.getElementById("c"), cx = cv.getContext("2d"), W = cv.width, H = cv.height;
const C = ["#ef476f","#ffd166","#06d6a0","#118ab2"], P = [[40,120],[210,120],[40,290],[210,290]];
let seq, pos, show, timer, lit, over, score;
function reset() { seq = []; score = 0; over = false; lit = -1; next(); track("game_start", { game: "echo-pads" }); }
function next() { seq.push(Math.floor(Math.random() * 4)); pos = 0; show = 0; timer = 40; }
function press(i) {
  if (over) { track("play_again", { game: "echo-pads" }); return reset(); }
  if (show < seq.length || i < 0) return; lit = i; timer = 12;
  if (seq[pos] !== i) { over = true; best("echopads", score); track("game_over", { game: "echo-pads", score }); return; }
  if (++pos === seq.length) { score = seq.length; next(); timer = 50; } }
cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  press(P.findIndex(p => x > p[0] && x < p[0] + 150 && y > p[1] && y < p[1] + 150)); if (over && !P.some(p => x > p[0] && x < p[0] + 150 && y > p[1] && y < p[1] + 150)) press(0); });
addEventListener("keydown", e => { const k = { KeyQ: 0, KeyW: 1, KeyA: 2, KeyS: 3, ArrowUp: 0, ArrowRight: 1, ArrowLeft: 2, ArrowDown: 3 }[e.code]; if (k !== undefined) press(k); else if (over && e.code === "Space") press(0); });
function loop() {
  if (timer > 0) timer--; else if (show < seq.length && !over) { lit = lit === -1 ? seq[show] : -1; if (lit === -1) show++; timer = Math.max(8, 28 - seq.length); } else if (show >= seq.length) lit = -1;
  cx.fillStyle = "#1d1b2f"; cx.fillRect(0, 0, W, H);
  P.forEach((p, i) => { cx.globalAlpha = lit === i ? 1 : .35; cx.fillStyle = C[i]; cx.beginPath(); cx.roundRect(p[0], p[1], 150, 150, 24); cx.fill(); if (lit === i) { cx.strokeStyle = "#fff"; cx.lineWidth = 6; cx.stroke(); cx.lineWidth = 1; } });
  cx.globalAlpha = 1; cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = "bold 34px system-ui"; cx.fillText(score, W / 2, 70);
  cx.font = "16px system-ui"; cx.fillText(over ? "" : show < seq.length ? "Watch…" : "Your turn!", W / 2, 490);
  if (over) { cx.fillStyle = "rgba(0,0,0,.7)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff"; cx.font = "bold 32px system-ui"; cx.fillText("Wrong pad!", W / 2, H / 2 - 20); cx.font = "18px system-ui"; cx.fillText("Streak " + score + " · tap to retry", W / 2, H / 2 + 20); }
  requestAnimationFrame(loop); }
reset(); loop();
