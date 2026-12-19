// Add nitrogen to an equilibrium mixture of N2 + 3 H2 <=> 2 NH3 (ideal gases, toy K).
// At constant volume the added N2 always pushes the reaction forward.
// At constant pressure the container must grow, diluting H2 and NH3; for a small puff the
// reaction runs backward whenever N2 is already more than half the gas (Corti & Franses, 2003).

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width, H = canvas.height;

const C = {
  bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8',
};
const K = 4;          // toy equilibrium constant (dimensionless, fixed temperature and pressure)
const PUFF = 0.01;    // the puff of N2 is 1% of the moles already present
const TOTAL = 10;     // moles of N2 + H2 fed in before reacting

// ---------- chemistry ----------
// n = [N2, H2, NH3] in mol. Q is written with mole numbers; the "volume" factor is the total
// moles at constant pressure, and the original total moles at constant volume.
function lnQ(n, mode, nRef) {
  const v = mode === 'P' ? n[0] + n[1] + n[2] : nRef;
  return 2 * Math.log(n[2]) + 2 * Math.log(v) - Math.log(n[0]) - 3 * Math.log(n[1]);
}
function equilibrate(n, mode, nRef) {
  let lo = -n[2] / 2, hi = Math.min(n[0], n[1] / 3);
  const span = hi - lo;
  lo += span * 1e-12; hi -= span * 1e-12;
  const target = Math.log(K);
  for (let i = 0; i < 120; i++) {
    const m = (lo + hi) / 2;
    const t = [n[0] - m, n[1] - 3 * m, n[2] + 2 * m];
    if (lnQ(t, mode, nRef) > target) hi = m; else lo = m;
  }
  const m = (lo + hi) / 2;
  return [n[0] - m, n[1] - 3 * m, n[2] + 2 * m];
}
const sum = (n) => n[0] + n[1] + n[2];
function eqFromFeed(share) {
  return equilibrate([TOTAL * share, TOTAL * (1 - share), 1e-9], 'P', TOTAL);
}
// Feed share that gives a chosen N2 mole fraction at equilibrium (monotonic, so bisect).
function eqForFraction(x) {
  let lo = 0.001, hi = 0.999;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    const e = eqFromFeed(m);
    if (e[0] / sum(e) > x) hi = m; else lo = m;
  }
  return eqFromFeed((lo + hi) / 2);
}
// Everything about one puff experiment, starting from an equilibrium mixture e.
function experiment(e, mode) {
  const tot = sum(e), d = PUFF * tot;
  const added = [e[0] + d, e[1], e[2]];
  const after = equilibrate(added, mode, tot);
  return {
    before: e, added, after, puff: d,
    qOverK: Math.exp(lnQ(added, mode, tot)) / K,
    dNH3: after[2] - e[2],
  };
}

// Precompute the response curves (change in NH3 per mole of N2 added) once.
const XS = [];
for (let x = 0.03; x <= 0.9001; x += 0.0125) XS.push(x);
const curves = { P: [], V: [] };
for (const x of XS) {
  const e = eqForFraction(x);
  curves.P.push(experiment(e, 'P').dNH3 / (PUFF * sum(e)));
  curves.V.push(experiment(e, 'V').dNH3 / (PUFF * sum(e)));
}
// Square-root scale, so the small negative dip stays visible next to the large positive values.
const sq = (y) => Math.sign(y) * Math.sqrt(Math.abs(y));
const yMin = sq(Math.min(...curves.P, ...curves.V) * 1.6);
const yMax = sq(Math.max(...curves.P, ...curves.V) * 1.05);

// ---------- state ----------
const s = { x: 0.65, mode: 'P', eq: null, exp: null, t0: 0 };
let lastStatus = '';
function recompute() {
  s.eq = eqForFraction(s.x);
  s.exp = experiment(s.eq, s.mode);
  s.t0 = performance.now();
  const e = s.exp, d = e.dNH3 * 1000;
  const msg = `${s.mode === 'P' ? 'Constant pressure' : 'Constant volume'}, N₂ fraction ${s.x.toFixed(2)}: ` +
    `after the puff Q/K = ${e.qOverK.toFixed(4)}, so the reaction runs ${e.qOverK < 1 ? 'forward' : 'backward'} ` +
    `and ammonia ${d >= 0 ? 'rises' : 'falls'} by ${Math.abs(d).toFixed(2)} mmol.`;
  if (msg !== lastStatus) { lastStatus = msg; statusEl.textContent = msg; }
}

// ---------- controls ----------
function el(tag, props, parent) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  if (parent) parent.appendChild(e);
  return e;
}
const lab = el('label', { textContent: 'N₂ share of the gas at equilibrium ' }, controls);
const slider = el('input', { type: 'range', min: '0.05', max: '0.9', step: '0.01', value: String(s.x) }, lab);
slider.setAttribute('aria-label', 'Nitrogen mole fraction at equilibrium');
const out = el('output', { textContent: s.x.toFixed(2) }, lab);
const lab2 = el('label', { textContent: ' Hold pressure constant ' }, controls);
const box = el('input', { type: 'checkbox', checked: true }, lab2);
box.setAttribute('aria-label', 'Hold pressure constant (unchecked: hold volume constant)');
const btn = el('button', { type: 'button', textContent: 'Add a puff of N₂' }, controls);
const statusEl = el('p', { className: 'demo-status' }, controls);
statusEl.setAttribute('role', 'status');
statusEl.setAttribute('aria-live', 'polite');

slider.addEventListener('input', () => {
  s.x = Math.max(0.05, Math.min(0.9, parseFloat(slider.value) || 0.65));
  out.textContent = s.x.toFixed(2);
  recompute();
});
box.addEventListener('change', () => { s.mode = box.checked ? 'P' : 'V'; recompute(); });
btn.addEventListener('click', () => { s.t0 = performance.now(); });

// ---------- drawing ----------
const PL = { x: 62, y: 52, w: 340, h: 268 };
const px = (x) => PL.x + (x / 0.92) * PL.w;
const py = (y) => PL.y + PL.h - ((sq(y) - yMin) / (yMax - yMin)) * PL.h;

function text(str, x, y, opts = {}) {
  ctx.fillStyle = opts.color || C.ink;
  ctx.font = `${opts.bold ? '600 ' : ''}${opts.size || 13}px system-ui, sans-serif`;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.base || 'alphabetic';
  ctx.fillText(str, x, y);
}

function drawPlot() {
  text('Change in NH₃ per mole of N₂ added', PL.x - 50, 24, { bold: true, size: 14 });
  text('(puff = 1% of the gas; square-root scale)', PL.x - 50, 40, { color: C.muted, size: 12 });
  ctx.strokeStyle = C.rule; ctx.lineWidth = 1;
  ctx.strokeRect(PL.x, PL.y, PL.w, PL.h);
  // gridlines and y labels
  for (const y of [-0.02, 0, 0.02, 0.1, 0.25, 0.5, 1]) {
    if (sq(y) < yMin || sq(y) > yMax) continue;
    const yy = py(y);
    ctx.strokeStyle = y === 0 ? C.ink : C.rule;
    ctx.lineWidth = y === 0 ? 1.5 : 1;
    ctx.beginPath(); ctx.moveTo(PL.x, yy); ctx.lineTo(PL.x + PL.w, yy); ctx.stroke();
    text(String(y), PL.x - 6, yy, { align: 'right', base: 'middle', size: 11, color: C.muted });
  }
  for (let x = 0; x <= 0.9001; x += 0.1) {
    text(x.toFixed(1), px(x), PL.y + PL.h + 15, { align: 'center', size: 11, color: C.muted });
  }
  text('N₂ mole fraction before the puff', PL.x + PL.w / 2, PL.y + PL.h + 34, { align: 'center', size: 12 });
  text('more NH₃ ▲', PL.x + PL.w - 6, py(0) - 8, { size: 11, color: C.muted, align: 'right' });
  text('less NH₃ ▼', PL.x + PL.w - 6, py(0) + 16, { size: 11, color: C.muted, align: 'right' });
  // Threshold for this finite puff: Q/K = (1 + PUFF)^2 / (1 + PUFF/x) = 1 at x = 1/(2 + PUFF).
  // For an infinitesimal puff it is exactly 0.5.
  const xT = 1 / (2 + PUFF);
  ctx.setLineDash([3, 4]); ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(px(xT), PL.y); ctx.lineTo(px(xT), PL.y + PL.h); ctx.stroke();
  ctx.setLineDash([]);
  text(`${xT.toFixed(3)} (0.5 for a tiny puff)`, px(xT) + 4, PL.y + 14, { size: 11, color: C.muted });
  // curves (clipped to the plot)
  ctx.save();
  ctx.beginPath(); ctx.rect(PL.x, PL.y, PL.w, PL.h); ctx.clip();
  for (const mode of ['V', 'P']) {
    ctx.strokeStyle = mode === 'P' ? C.rust : C.teal;
    ctx.lineWidth = s.mode === mode ? 3 : 1.5;
    ctx.setLineDash(mode === 'P' ? [] : [7, 5]);
    ctx.beginPath();
    curves[mode].forEach((y, i) => { const X = px(XS[i]), Y = py(y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
  // legend
  const ly = PL.y + PL.h + 52;
  ctx.lineWidth = 3; ctx.strokeStyle = C.rust;
  ctx.beginPath(); ctx.moveTo(PL.x - 50, ly - 4); ctx.lineTo(PL.x - 26, ly - 4); ctx.stroke();
  text('constant pressure', PL.x - 20, ly, { size: 12 });
  ctx.strokeStyle = C.teal; ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.moveTo(PL.x + 120, ly - 4); ctx.lineTo(PL.x + 144, ly - 4); ctx.stroke();
  ctx.setLineDash([]);
  text('constant volume', PL.x + 150, ly, { size: 12 });
  // current point
  const e = s.exp;
  const y = e.dNH3 / e.puff;
  ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.arc(px(s.x), py(Math.max(yMin, Math.min(yMax, y))), 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.bg;
  ctx.beginPath(); ctx.arc(px(s.x), py(Math.max(yMin, Math.min(yMax, y))), 2.5, 0, Math.PI * 2); ctx.fill();
}

function drawGauge(now) {
  const X = 440, Y = 52, GW = 260;
  const e = s.exp;
  text(s.mode === 'P' ? 'Constant pressure' : 'Constant volume', X, 24, { bold: true, size: 14 });
  text(`Before: N₂ ${e.before[0].toFixed(2)}, H₂ ${e.before[1].toFixed(2)}, NH₃ ${e.before[2].toFixed(3)} mol`, X, 44, { size: 12, color: C.muted });

  // animation phases: 0–0.6 s the puff raises/lowers Q; 0.6–2.2 s Q relaxes back to K
  const t = (now - s.t0) / 1000;
  const ln = Math.log(e.qOverK);
  let cur;
  if (t < 0.6) cur = ln * (t / 0.6);
  else if (t < 2.2) cur = ln * (1 - (t - 0.6) / 1.6);
  else cur = 0;
  const range = Math.max(0.012, Math.abs(ln) * 1.6);
  const gx = (v) => X + GW / 2 + (v / range) * (GW / 2);
  const gy = Y + 62;
  text('Q right after the puff, compared with K', X, gy - 36, { size: 12 });
  ctx.strokeStyle = C.rule; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(X, gy); ctx.lineTo(X + GW, gy); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(gx(0), gy - 12); ctx.lineTo(gx(0), gy + 12); ctx.stroke();
  text('K', gx(0), gy + 26, { align: 'center', size: 12, bold: true });
  text('Q < K', X, gy + 26, { size: 11, color: C.muted });
  text('Q > K', X + GW, gy + 26, { size: 11, color: C.muted, align: 'right' });
  ctx.fillStyle = C.violet;
  ctx.beginPath(); ctx.moveTo(gx(cur), gy - 6); ctx.lineTo(gx(cur) - 7, gy - 18); ctx.lineTo(gx(cur) + 7, gy - 18); ctx.closePath(); ctx.fill();
  text('Q', gx(cur), gy - 22, { align: 'center', size: 12, color: C.violet, bold: true });

  const forward = e.qOverK < 1;
  const lines = [
    `Q/K after the puff = ${e.qOverK.toFixed(4)}`,
    forward ? 'Q < K, so the reaction runs forward:' : 'Q > K, so the reaction runs backward:',
    forward ? 'some N₂ and H₂ turn into NH₃.' : 'some NH₃ breaks down into N₂ and H₂.',
  ];
  lines.forEach((l, i) => text(l, X, gy + 52 + i * 19, { size: 13, bold: i === 1 }));

  const d = e.dNH3 * 1000;
  const sign = d >= 0 ? '+' : '−';
  text(`NH₃ at the new equilibrium: ${e.after[2].toFixed(3)} mol`, X, gy + 120, { size: 13 });
  text(`change: ${sign}${Math.abs(d).toFixed(2)} mmol ${d >= 0 ? '▲ more ammonia' : '▼ less ammonia'}`, X, gy + 140, {
    size: 14, bold: true, color: d >= 0 ? C.teal : C.rust,
  });
  if (s.mode === 'P') {
    text('The added gas makes the container grow,', X, gy + 172, { size: 12, color: C.muted });
    text('diluting H₂ and NH₃ as well.', X, gy + 188, { size: 12, color: C.muted });
  } else {
    text('The container cannot grow, so only', X, gy + 172, { size: 12, color: C.muted });
    text('the N₂ concentration changes.', X, gy + 188, { size: 12, color: C.muted });
  }
  text('Ideal gases, toy K = 4, fixed temperature.', X, H - 12, { size: 11, color: C.muted });
}

function frame(now) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  drawPlot();
  drawGauge(now);
  requestAnimationFrame(frame);
}

recompute();
requestAnimationFrame(frame);
