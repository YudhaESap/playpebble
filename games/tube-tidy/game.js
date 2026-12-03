// Tube Tidy: pour balls between tubes until each tube holds one color. More colors each level.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, CAP = 4, COLS = ["#e63946","#ffb703","#2a9d8f","#8338ec","#fb8500","#3a86ff","#ff006e"];
let tubes, sel, lvl, moves, score, won, t;
function level(n) {
  lvl = n; const k = Math.min(2 + n, 7); let b = [];
  for (let c = 0; c < k; c++) for (let i = 0; i < CAP; i++) b.push(c);
  b.sort(() => Math.random() - 0.5); tubes = [];
  for (let i = 0; i < k; i++) tubes.push(b.slice(i * CAP, i * CAP + CAP));
  tubes.push([], []); sel = -1; moves = 0; won = 0;
}
function reset() { score = 0; level(1); track("game_start", { game: "tube-tidy" }); }
function tx(i) { const n = tubes.length, gap = W / n; return gap * i + gap / 2; }
function done() { return tubes.every(tb => !tb.length || (tb.length === CAP && tb.every(c => c === tb[0]))); }
function pick(i) {
  if (won) { score += Math.max(10, 50 - moves) * lvl; best("tubetidy", score); track("level_up", { game: "tube-tidy", level: lvl + 1 }); return level(lvl + 1); }
  if (i < 0 || i >= tubes.length) return;
  if (sel < 0) { if (tubes[i].length) sel = i; return; }
  const a = tubes[sel], b = tubes[i];
  if (i !== sel && b.length < CAP && (!b.length || b[b.length - 1] === a[a.length - 1])) {
    const c = a[a.length - 1]; while (a.length && a[a.length - 1] === c && b.length < CAP) b.push(a.pop());
    moves++; if (done()) { won = 1; track("level_clear", { game: "tube-tidy", level: lvl, moves }); }
  }
  sel = -1;
}
function loop() {
  cx.fillStyle = "#1b263b"; cx.fillRect(0, 0, W, H);
  const n = tubes.length, tw = Math.min(40, W / n - 8), top = 160, bh = tw - 4;
  tubes.forEach((tb, i) => {
    const x = tx(i), lift = i === sel ? -25 : 0;
    cx.strokeStyle = i === sel ? "#fff" : "#9aa5b1"; cx.lineWidth = 3;
    cx.strokeRect(x - tw / 2, top + lift, tw, CAP * bh + 10);
    tb.forEach((c, j) => { cx.fillStyle = COLS[c]; cx.beginPath(); cx.arc(x, top + lift + CAP * bh + 5 - bh / 2 - j * bh, bh / 2 - 2, 0, 7); cx.fill(); });
    cx.fillStyle = "#9aa5b1"; cx.font = "14px system-ui"; cx.textAlign = "center"; cx.fillText(i + 1, x, top + CAP * bh + 35);
  });
  cx.fillStyle = "#fff"; cx.font = "bold 20px system-ui"; cx.textAlign = "center";
  cx.fillText("Level " + lvl + " · moves " + moves + " · score " + score, W / 2, 40);
  cx.font = "16px system-ui"; cx.fillText("best " + best("tubetidy"), W / 2, 66);
  if (won) { cx.fillStyle = "#ffb703"; cx.font = "bold 26px system-ui"; cx.fillText("Tidy! Tap for next level", W / 2, H - 50); }
  else { cx.font = "14px system-ui"; cx.fillStyle = "#9aa5b1"; cx.fillText("Stuck? Press R or tap here to restart level", W / 2, H - 30); }
  requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown", e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (!won && y > H - 60) { track("play_again", { game: "tube-tidy" }); return level(lvl); }
  pick(Math.floor(x / (W / tubes.length)));
});
addEventListener("keydown", e => {
  if (e.key === "r" || e.key === "R") { track("play_again", { game: "tube-tidy" }); return level(lvl); }
  if (won && (e.key === " " || e.key === "Enter")) return pick(0);
  const d = parseInt(e.key); if (d >= 1 && d <= 9) pick(d - 1);
});
reset(); loop();
