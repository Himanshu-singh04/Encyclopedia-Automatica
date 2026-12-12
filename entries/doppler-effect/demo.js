// Doppler effect: a train sounds its horn while passing a level crossing.
// Top: the horn's wave crests (one ring per 0.1 s). Bottom: the pitch heard at the crossing over time.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const C = { bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf', rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8' };

const F_HORN = 150; // Hz, the horn's own pitch
const V_SOUND = 340; // m/s, speed of sound in air
const RING_DT = 0.1; // s between drawn rings (15 horn cycles)
const X_MIN = -240, X_MAX = 240; // metres of track covered by one pass

// Scene layout (top panel) and graph layout (bottom panel).
const SCENE = { top: 0, bottom: 222, trackY: 46 };
const SCALE = W / (X_MAX - X_MIN); // px per metre (1.5)
const sx = (x) => (x - X_MIN) * SCALE;
const G = { left: 64, right: W - 18, top: 256, bottom: H - 36 };
const F_LO = 100, F_HI = 220;

const s = { vs: 35, d: 10, t: 0, running: true, curve: [], tStart: 0, tEnd: 1, rings: [] };

function heard(te) {
  // Sound emitted at time te from the moving horn; when and at what pitch it reaches the listener at (0, d).
  const xs = X_MIN + s.vs * te;
  const dist = Math.hypot(xs, s.d);
  const cosA = -xs / dist; // cosine of angle between the train's velocity and the line to the listener
  return { tr: te + dist / V_SOUND, f: F_HORN / (1 - (s.vs * cosA) / V_SOUND) };
}

function rebuild() {
  const T = (X_MAX - X_MIN) / s.vs;
  const N = 500;
  s.curve = [];
  for (let i = 0; i <= N; i++) s.curve.push(heard((T * i) / N));
  s.tEmitEnd = T;
  s.tStart = s.curve[0].tr;
  s.tEnd = s.curve[N].tr;
  s.t = 0;
  s.rings = [];
  s.nextRing = 0;
}

function freqAt(t) {
  // Pitch heard at the crossing at time t (linear interpolation along the precomputed curve).
  const c = s.curve;
  if (t < c[0].tr || t > c[c.length - 1].tr) return null;
  let lo = 0, hi = c.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (c[mid].tr <= t) lo = mid; else hi = mid;
  }
  const a = c[lo], b = c[hi];
  const u = b.tr === a.tr ? 0 : (t - a.tr) / (b.tr - a.tr);
  return a.f + u * (b.f - a.f);
}

const gx = (t) => G.left + (t / (s.tEnd + 0.5)) * (G.right - G.left);
const gy = (f) => G.bottom - ((f - F_LO) / (F_HI - F_LO)) * (G.bottom - G.top);

function drawScene() {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, SCENE.top, W, SCENE.bottom - SCENE.top);
  ctx.clip();

  // Rings (wave crests), clipped to the scene.
  const trainX = Math.min(X_MAX, X_MIN + s.vs * s.t);
  ctx.strokeStyle = C.teal;
  ctx.lineWidth = 1.3;
  for (const te of s.rings) {
    const r = V_SOUND * (s.t - te) * SCALE;
    const cx = sx(X_MIN + s.vs * te);
    ctx.globalAlpha = Math.max(0.15, 1 - r / 700);
    ctx.beginPath();
    ctx.arc(cx, SCENE.trackY, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Track and road.
  ctx.strokeStyle = C.muted;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, SCENE.trackY - 4); ctx.lineTo(W, SCENE.trackY - 4);
  ctx.moveTo(0, SCENE.trackY + 4); ctx.lineTo(W, SCENE.trackY + 4);
  ctx.stroke();
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(sx(0), SCENE.trackY + 10); ctx.lineTo(sx(0), SCENE.bottom);
  ctx.stroke();

  // Train (only while it is on screen) with the horn as a dot.
  if (s.t <= s.tEmitEnd) {
    const px = sx(trainX);
    ctx.fillStyle = C.rust;
    ctx.fillRect(px - 34, SCENE.trackY - 11, 40, 22);
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.arc(px, SCENE.trackY, 4, 0, Math.PI * 2); ctx.fill();
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('train →', Math.max(40, Math.min(W - 40, px - 14)), SCENE.trackY - 18);
  }

  // Listener at the crossing.
  const ly = SCENE.trackY + s.d * SCALE;
  ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.arc(sx(0), ly, 7, 0, Math.PI * 2); ctx.fill();
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`listener, ${s.d} m from track`, sx(0) + 14, Math.min(SCENE.bottom - 30, ly + 5));
  ctx.restore();

  ctx.fillStyle = C.muted;
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Rings: one crest drawn every 0.1 s (15 horn cycles)', 10, SCENE.bottom - 8);
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, SCENE.bottom + 0.5); ctx.lineTo(W, SCENE.bottom + 0.5); ctx.stroke();
}

function drawGraph() {
  const fApp = (F_HORN * V_SOUND) / (V_SOUND - s.vs);
  const fRec = (F_HORN * V_SOUND) / (V_SOUND + s.vs);

  // Axes and grid.
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.textAlign = 'right';
  for (let f = F_LO; f <= F_HI; f += 40) {
    ctx.beginPath(); ctx.moveTo(G.left, gy(f)); ctx.lineTo(G.right, gy(f)); ctx.stroke();
    ctx.fillText(`${f}`, G.left - 6, gy(f) + 5);
  }
  ctx.save();
  ctx.translate(16, (G.top + G.bottom) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillText('pitch heard (Hz)', 0, 0);
  ctx.restore();
  ctx.textAlign = 'center';
  const step = s.tEnd > 30 ? 10 : s.tEnd > 12 ? 5 : 2;
  for (let t = 0; t <= s.tEnd; t += step) ctx.fillText(`${t}`, gx(t), G.bottom + 19);
  ctx.textAlign = 'right';
  ctx.fillText('time (s)', G.right, G.bottom + 34);

  // Reference levels: the horn's own pitch, and the formula's values straight ahead and straight behind.
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = C.muted;
  ctx.beginPath(); ctx.moveTo(G.left, gy(F_HORN)); ctx.lineTo(G.right, gy(F_HORN)); ctx.stroke();
  ctx.setLineDash([2, 4]);
  ctx.strokeStyle = C.violet;
  ctx.beginPath();
  ctx.moveTo(G.left, gy(fApp)); ctx.lineTo(G.right, gy(fApp));
  ctx.moveTo(G.left, gy(fRec)); ctx.lineTo(G.right, gy(fRec));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = 'right';
  ctx.fillStyle = C.violet;
  ctx.fillText(`approaching: ${fApp.toFixed(0)} Hz`, G.right - 4, gy(fApp) - 5);
  ctx.fillText(`receding: ${fRec.toFixed(0)} Hz`, G.right - 4, gy(fRec) + 16);
  ctx.fillStyle = C.muted;
  ctx.textAlign = 'left';
  ctx.fillText(`horn's own note: ${F_HORN} Hz`, G.left + 6, gy(F_HORN) + (s.vs < 40 ? 20 : -6));

  // Whole predicted curve (thin), and the part already heard (thick).
  ctx.strokeStyle = C.muted;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  s.curve.forEach((p, i) => (i ? ctx.lineTo(gx(p.tr), gy(p.f)) : ctx.moveTo(gx(p.tr), gy(p.f))));
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = C.rust;
  ctx.lineWidth = 4;
  ctx.beginPath();
  let started = false;
  for (const p of s.curve) {
    if (p.tr > s.t) break;
    if (started) ctx.lineTo(gx(p.tr), gy(p.f)); else { ctx.moveTo(gx(p.tr), gy(p.f)); started = true; }
  }
  ctx.stroke();

  const f = freqAt(s.t);
  ctx.textAlign = 'left';
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillStyle = C.ink;
  if (f !== null) {
    ctx.fillStyle = C.rust;
    ctx.beginPath(); ctx.arc(gx(s.t), gy(f), 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.fillText(`Heard now: ${f.toFixed(0)} Hz`, G.left + 6, G.top - 8);
  } else {
    ctx.fillText(s.t < s.tStart ? 'Heard now: (sound not arrived yet)' : 'Heard now: (train gone)', G.left + 6, G.top - 8);
  }
}

function draw() {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  drawScene();
  drawGraph();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (s.running) {
    s.t += dt;
    while (s.nextRing <= Math.min(s.t, s.tEmitEnd)) {
      s.rings.push(s.nextRing);
      s.nextRing += RING_DT;
    }
    // Drop rings that have grown far past the scene.
    while (s.rings.length && V_SOUND * (s.t - s.rings[0]) > 900) s.rings.shift();
    if (s.t > s.tEnd + 1.5) rebuild();
  }
  draw();
  requestAnimationFrame(frame);
}

// Controls.
function slider(label, min, max, step, value, onInput, fmt) {
  const wrap = document.createElement('label');
  wrap.textContent = label + ' ';
  const input = document.createElement('input');
  Object.assign(input, { type: 'range', min, max, step, value });
  const out = document.createElement('output');
  out.textContent = fmt(value);
  input.addEventListener('input', () => {
    const v = Number(input.value);
    out.textContent = fmt(v);
    onInput(v);
  });
  wrap.append(input, ' ', out);
  controls.append(wrap);
}

slider('Train speed', 10, 100, 5, s.vs, (v) => { s.vs = v; rebuild(); }, (v) => `${v} m/s (${Math.round(v * 3.6)} km/h)`);
slider('Listener distance from track', 2, 100, 2, s.d, (v) => { s.d = v; rebuild(); }, (v) => `${v} m`);

const pause = document.createElement('button');
pause.type = 'button';
pause.textContent = 'Pause';
pause.addEventListener('click', () => {
  s.running = !s.running;
  pause.textContent = s.running ? 'Pause' : 'Play';
});
const restart = document.createElement('button');
restart.type = 'button';
restart.textContent = 'Restart pass';
restart.addEventListener('click', () => rebuild());
controls.append(pause, restart);

rebuild();
requestAnimationFrame(frame);
