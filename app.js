const canvas = document.getElementById('clock');
const ctx = canvas.getContext('2d');
const timeDisplay = document.getElementById('timeDisplay');
const intervalDisplay = document.getElementById('intervalDisplay');
const lapDisplay = document.getElementById('lapDisplay');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const resetBtn = document.getElementById('resetBtn');
const intervalBtns = [...document.querySelectorAll('[data-interval]')];

let running = false;
let startStamp = 0;
let elapsedBefore = 0;
let intervalSeconds = 30;
let laps = 0;
let lastIntervalIndex = 0;

function elapsedMs() {
  return elapsedBefore + (running ? performance.now() - startStamp : 0);
}

function formatTime(ms) {
  const totalTenths = Math.floor(ms / 100);
  const minutes = Math.floor(totalTenths / 600);
  const seconds = Math.floor((totalTenths % 600) / 10);
  const tenths = totalTenths % 10;
  return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${tenths}`;
}

function formatInterval(s) {
  return `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
}

function angle(sec) {
  return (sec / 60) * Math.PI * 2 - Math.PI / 2;
}

function drawHand(cx, cy, r, sec, color) {
  const a = angle(sec);
  const endX = cx + Math.cos(a) * r * 0.74;
  const endY = cy + Math.sin(a) * r * 0.74;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.025;
  ctx.lineCap = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = r * 0.012;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  ctx.restore();
}

function drawClock() {
  const w = canvas.width, h = canvas.height;
  const cx = w / 2, cy = h / 2;
  const r = Math.min(w, h) * 0.455;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(cx, cy);
  const grd = ctx.createRadialGradient(0, 0, r * .05, 0, 0, r);
  grd.addColorStop(0, '#101010');
  grd.addColorStop(0.72, '#030303');
  grd.addColorStop(1, '#000000');
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#333';
  ctx.lineWidth = r * .018;
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0;
    const a = angle(i);
    const outer = r * 0.96;
    const inner = major ? r * 0.86 : r * 0.91;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = major ? r * 0.014 : r * 0.006;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.stroke();
  }

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${r * 0.096}px -apple-system, BlinkMacSystemFont, Segoe UI, Arial`;
  for (let n = 5; n <= 60; n += 5) {
    const shown = n === 60 ? '60' : String(n);
    const a = angle(n === 60 ? 0 : n);
    const tr = r * 0.745;
    ctx.fillText(shown, cx + Math.cos(a) * tr, cy + Math.sin(a) * tr);
  }

  const sec = (elapsedMs() / 1000) % 60;
  drawHand(cx, cy, r, sec, '#ff2a23');
  drawHand(cx, cy, r, (sec + 15) % 60, '#1d8cff');
  drawHand(cx, cy, r, (sec + 30) % 60, '#ffd51c');
  drawHand(cx, cy, r, (sec + 45) % 60, '#47e32a');

  ctx.fillStyle = '#0d0d0d';
  ctx.strokeStyle = '#444';
  ctx.lineWidth = r * .008;
  ctx.beginPath();
  ctx.arc(cx, cy, r * .052, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const ms = elapsedMs();
  timeDisplay.textContent = formatTime(ms);
  const intervalIndex = Math.floor(ms / 1000 / intervalSeconds);
  if (running && intervalIndex > lastIntervalIndex) {
    laps += intervalIndex - lastIntervalIndex;
    lapDisplay.textContent = String(laps);
  }
  lastIntervalIndex = intervalIndex;

  requestAnimationFrame(drawClock);
}

startBtn.addEventListener('click', async () => {
  if (!running) {
    running = true;
    startStamp = performance.now();
    if (document.documentElement.requestFullscreen && window.innerWidth < 1200) {
      try { await document.documentElement.requestFullscreen(); } catch (e) {}
    }
  }
});
stopBtn.addEventListener('click', () => {
  if (running) {
    elapsedBefore = elapsedMs();
    running = false;
  }
});
resetBtn.addEventListener('click', () => {
  running = false; elapsedBefore = 0; laps = 0; lastIntervalIndex = 0;
  lapDisplay.textContent = '0';
});
intervalBtns.forEach(btn => btn.addEventListener('click', () => {
  intervalSeconds = Number(btn.dataset.interval);
  intervalDisplay.textContent = formatInterval(intervalSeconds);
  intervalBtns.forEach(b => b.classList.toggle('active', b === btn));
  laps = 0; lastIntervalIndex = Math.floor(elapsedMs() / 1000 / intervalSeconds);
  lapDisplay.textContent = '0';
}));

intervalDisplay.textContent = formatInterval(intervalSeconds);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
drawClock();
