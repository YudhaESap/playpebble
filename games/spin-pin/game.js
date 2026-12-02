// Spin Pin: tap to throw a pin into the spinning wheel; don't hit other pins. Clear the quota to level up.
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const W = cv.width, H = cv.height, CX = W / 2, CY = 170, R = 70;
let pins, ang, spd, left, lvl, score, over, fly, flash;
function level(n) { lvl = n; pins = []; for (let i = 0; i < Math.min(n, 6); i++) pins.push(Math.random() * 6.28); left = 5 + n; spd = 0.025 + n * 0.006; fly = null; }
function reset() { score = 0; over = false; flash = 0; ang = 0; level(1); track("game_start", { game: "spin-pin" }); }
function throwPin() { if (over) { track("play_again", { game: "spin-pin" }); return reset(); } if (!fly) fly = { y: H - 60 }; }
function loop() {
  if (!over) {
    const wob = lvl > 2 ? Math.sin(Date.now() / 700) * 0.6 + 1 : 1; ang += spd * wob;
    if (fly) { fly.y -= 22; if (fly.y <= CY + R) {
      const a = (Math.PI / 2 - ang + 62.8) % 6.28;
      if (pins.some(p => Math.abs(((p - a + 9.42) % 6.28) - 3.14) < 0.2)) { over = true; best("spinpin", score); track("game_over", { game: "spin-pin", score, level: lvl }); }
      else { pins.push(a); score++; left--; fly = null; flash = 6; if (!left) { score += lvl * 5; level(lvl + 1); } }
    } }
  }
  cx.fillStyle = over ? "#3a0d1a" : "#14213d"; cx.fillRect(0, 0, W, H);
  cx.strokeStyle = "#e5e5e5"; cx.lineWidth = 3;
  pins.forEach(p => { const a = p + ang; cx.beginPath(); cx.moveTo(CX + Math.cos(a) * R, CY + Math.sin(a) * R); cx.lineTo(CX + Math.cos(a) * (R + 50), CY + Math.sin(a) * (R + 50)); cx.stroke(); cx.fillStyle = "#fca311"; cx.beginPath(); cx.arc(CX + Math.cos(a) * (R + 50), CY + Math.sin(a) * (R + 50), 6, 0, 7); cx.fill(); });
  cx.fillStyle = flash-- > 0 ? "#fff" : "#fca311"; cx.beginPath(); cx.arc(CX, CY, R, 0, 7); cx.fill();
  cx.fillStyle = "#14213d"; cx.font = "bold 34px system-ui"; cx.textAlign = "center"; cx.fillText(lvl, CX, CY + 12);
  if (fly) { cx.strokeStyle = "#e5e5e5"; cx.beginPath(); cx.moveTo(CX, fly.y); cx.lineTo(CX, fly.y + 50); cx.stroke(); }
  else if (!over) { cx.strokeStyle = "#e5e5e5"; cx.beginPath(); cx.moveTo(CX, H - 60); cx.lineTo(CX, H - 10); cx.stroke(); }
  cx.fillStyle = "#fff"; cx.font = "bold 20px system-ui"; cx.fillText("Score " + score + "  ·  pins left " + left + "  ·  best " + best("spinpin"), CX, 30);
  if (over) cx.fillText("Pins clashed! Tap to retry", CX, H / 2 + 60);
  requestAnimationFrame(loop);
}
cv.addEventListener("pointerdown", throwPin);
addEventListener("keydown", e => { if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); throwPin(); } });
reset(); loop();
