// A Hopfield network of 100 neurons (a 10 x 10 grid) recalling a stored picture from a damaged cue.
// Weights follow Hopfield's 1982 storage rule in its +1/-1 form: w_ij = (1/N) * sum over memories of x_i * x_j, w_ii = 0.
// Neurons update one at a time in random order: each takes the sign of its weighted input (a tie keeps its state).

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');

const N = 100;
const SIDE = 10;
const BG = '#fffdf8';
const INK = '#1d1b17';
const MUTED = '#6b655a';
const RULE = '#d9d1bf';
const RUST = '#b4441f';
const TEAL = '#1c7a82';

const GLYPHS = {
  Heart: ['..........', '.###..###.', '##########', '##########', '##########', '.########.', '..######..', '...####...', '....##....', '..........'],
  House: ['....##....', '...####...', '..######..', '.########.', '##########', '.##....##.', '.##.##.##.', '.##.##.##.', '.##.##.##.', '.########.'],
  Smile: ['..######..', '.#......#.', '#..#..#..#', '#..#..#..#', '#........#', '#.#....#.#', '#..####..#', '.#......#.', '..######..', '..........'],
  Tree: ['..........', '..........', '.....#....', '....###...', '...#####..', '..#######.', '.....#....', '.....#....', '..........', '..........'],
};
const NAMES = Object.keys(GLYPHS);
const PICTURES = NAMES.map((n) => GLYPHS[n].join('').split('').map((c) => (c === '#' ? 1 : -1)));

// Seeded random numbers, so the same settings always give the same run.
function makeRng(seed) {
  let x = seed % 2147483647 || 1;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}

const s = {
  extra: 0, // random memories stored on top of the four pictures
  noise: 25, // percent of cue pixels flipped
  target: 0, // which picture the cue was made from
  cueSeed: 11,
  w: new Float64Array(N * N),
  state: new Int8Array(N),
  order: [],
  pos: 0, // position in the current sweep
  changedThisSweep: 0,
  updates: 0,
  flips: 0,
  running: true,
  settled: false,
  last: -1, // neuron updated most recently
  trace: [], // energy after each update
  randomMems: [], // the extra random memories, kept to recognise them when the network settles
  rng: makeRng(5),
};

function buildWeights() {
  const mems = PICTURES.slice();
  const r = makeRng(1234);
  for (let k = 0; k < s.extra; k++) {
    const p = new Array(N);
    for (let i = 0; i < N; i++) p[i] = r() < 0.5 ? 1 : -1;
    mems.push(p);
  }
  s.randomMems = mems.slice(PICTURES.length);
  s.w.fill(0);
  for (const p of mems) {
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) if (i !== j) s.w[i * N + j] += (p[i] * p[j]) / N;
    }
  }
}

function field(i) {
  let h = 0;
  const row = i * N;
  for (let j = 0; j < N; j++) h += s.w[row + j] * s.state[j];
  return h;
}

function energy() {
  let e = 0;
  for (let i = 0; i < N; i++) e += s.state[i] * field(i);
  return -0.5 * e;
}

function newSweep() {
  s.order = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(s.rng() * (i + 1));
    [s.order[i], s.order[j]] = [s.order[j], s.order[i]];
  }
  s.pos = 0;
  s.changedThisSweep = 0;
}

function startFromCue() {
  const r = makeRng(s.cueSeed * 97 + s.target);
  const pic = PICTURES[s.target];
  for (let i = 0; i < N; i++) s.state[i] = r() * 100 < s.noise ? -pic[i] : pic[i];
  restart();
}

function restart() {
  s.rng = makeRng(5 + s.cueSeed);
  s.updates = 0;
  s.flips = 0;
  s.settled = false;
  s.last = -1;
  s.trace = [energy()];
  newSweep();
  runBtn.disabled = false;
  announce(`Cue: ${NAMES[s.target]} with ${s.noise}% of pixels flipped. ${memoryText()}. ${s.running ? 'Running.' : 'Paused.'}`);
}

function stepOne() {
  if (s.settled) return;
  const i = s.order[s.pos];
  const h = field(i);
  const next = h > 0 ? 1 : h < 0 ? -1 : s.state[i];
  if (next !== s.state[i]) {
    s.state[i] = next;
    s.flips++;
    s.changedThisSweep++;
  }
  s.last = i;
  s.updates++;
  s.trace.push(energy());
  if (s.trace.length > 2000) s.trace.splice(1, 1000);
  s.pos++;
  if (s.pos >= N) {
    if (s.changedThisSweep === 0) {
      s.settled = true;
      s.running = false;
      runBtn.textContent = 'Run';
      runBtn.disabled = true;
      announce(settledText());
    } else newSweep();
  }
}

function agreement(p) {
  let a = 0;
  for (let i = 0; i < N; i++) if (s.state[i] === p[i]) a++;
  return a; // out of 100, so also a percentage
}

function settledText() {
  const scores = PICTURES.map(agreement);
  let best = 0;
  let bestDist = -1;
  scores.forEach((a, k) => {
    const d = Math.max(a, N - a);
    if (d > bestDist) {
      bestDist = d;
      best = k;
    }
  });
  const a = scores[best];
  const list = NAMES.map((n, k) => `${n} ${scores[k]}%`).join(', ');
  let verdict;
  const randomHit = s.randomMems.map(agreement).find((r) => r === N || r === 0);
  if (a === N) verdict = `It recalled ${NAMES[best]} exactly.`;
  else if (a === 0) verdict = `It settled on the exact inverse of ${NAMES[best]}: the negative of a memory is stable too.`;
  else if (randomHit === N) verdict = 'It settled on one of the random memories instead of a picture.';
  else if (randomHit === 0) verdict = 'It settled on the inverse of one of the random memories.';
  else verdict = 'It settled in a spurious state that matches no stored memory or its inverse exactly.';
  return `Settled after ${s.updates} neuron updates and ${s.flips} flips. ${verdict} Pixel agreement: ${list}.`;
}

function memoryText() {
  const P = 4 + s.extra;
  return `${P} memories stored in ${N} neurons (load ${(P / N).toFixed(2)})`;
}

// ---------- drawing ----------
const GX = 24;
const GY = 52;
const CELL = 31;

function drawGrid() {
  ctx.fillStyle = INK;
  ctx.font = '22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Network: 100 neurons', GX, 34);
  for (let i = 0; i < N; i++) {
    const x = GX + (i % SIDE) * CELL;
    const y = GY + Math.floor(i / SIDE) * CELL;
    ctx.fillStyle = s.state[i] > 0 ? INK : BG;
    ctx.fillRect(x, y, CELL, CELL);
  }
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1;
  for (let k = 0; k <= SIDE; k++) {
    ctx.beginPath();
    ctx.moveTo(GX + k * CELL + 0.5, GY);
    ctx.lineTo(GX + k * CELL + 0.5, GY + SIDE * CELL);
    ctx.moveTo(GX, GY + k * CELL + 0.5);
    ctx.lineTo(GX + SIDE * CELL, GY + k * CELL + 0.5);
    ctx.stroke();
  }
  if (s.last >= 0 && !s.settled) {
    ctx.strokeStyle = RUST;
    ctx.lineWidth = 4;
    ctx.strokeRect(GX + (s.last % SIDE) * CELL + 2, GY + Math.floor(s.last / SIDE) * CELL + 2, CELL - 4, CELL - 4);
  }
  ctx.fillStyle = s.settled ? INK : MUTED;
  ctx.font = '20px sans-serif';
  ctx.fillText(s.settled ? 'Settled: no neuron will flip' : 'Orange box: neuron updating', GX, GY + SIDE * CELL + 28);
}

function drawMemories() {
  const x0 = 380;
  const y0 = 52;
  const t = 6.5;
  ctx.fillStyle = INK;
  ctx.font = '22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(s.extra ? `Stored: 4 pictures + ${s.extra} random` : 'Stored memories', x0, 34);
  PICTURES.forEach((p, k) => {
    const x = x0 + k * 82;
    ctx.fillStyle = BG;
    ctx.fillRect(x, y0, SIDE * t, SIDE * t);
    ctx.fillStyle = INK;
    for (let i = 0; i < N; i++) if (p[i] > 0) ctx.fillRect(x + (i % SIDE) * t, y0 + Math.floor(i / SIDE) * t, t, t);
    ctx.strokeStyle = k === s.target ? RUST : RULE;
    ctx.lineWidth = k === s.target ? 3 : 1;
    ctx.strokeRect(x - 1, y0 - 1, SIDE * t + 2, SIDE * t + 2);
    ctx.fillStyle = INK;
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${agreement(p)}%`, x + (SIDE * t) / 2, y0 + SIDE * t + 22);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = MUTED;
  ctx.font = '18px sans-serif';
  ctx.fillText('% = pixels matching the network', x0, y0 + SIDE * t + 46);
}

function drawEnergy() {
  const x0 = 400;
  const y0 = 222;
  const w = 300;
  const h = 120;
  const tr = s.trace;
  let lo = Infinity;
  let hi = -Infinity;
  for (const e of tr) {
    if (e < lo) lo = e;
    if (e > hi) hi = e;
  }
  if (hi - lo < 1) {
    hi += 0.5;
    lo -= 0.5;
  }
  ctx.fillStyle = INK;
  ctx.font = '22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Energy E = ${tr[tr.length - 1].toFixed(1)}`, 380, y0 - 14);
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1;
  ctx.strokeRect(x0, y0, w, h);
  ctx.fillStyle = MUTED;
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(hi.toFixed(0), x0 - 4, y0 + 12);
  ctx.fillText(lo.toFixed(0), x0 - 4, y0 + h);
  ctx.textAlign = 'left';
  ctx.fillText('neuron updates →', x0, y0 + h + 21);
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const n = Math.max(tr.length - 1, 1);
  tr.forEach((e, k) => {
    const x = x0 + (k / n) * w;
    const y = y0 + ((hi - e) / (hi - lo)) * h;
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = MUTED;
  ctx.font = '18px sans-serif';
  ctx.fillText('Updates never raise E', 380, y0 + h + 44);
}

function draw() {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawMemories();
  drawEnergy();
}

// ---------- controls ----------
function el(tag, props = {}, parent = controls) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  parent.appendChild(e);
  return e;
}

const cueRow = el('div');
el('span', { textContent: 'Damaged cue: ' }, cueRow);
NAMES.forEach((name, k) => {
  const b = el('button', { textContent: name, type: 'button' }, cueRow);
  b.setAttribute('aria-label', `Start from a damaged ${name}`);
  b.addEventListener('click', () => {
    s.target = k;
    s.cueSeed++;
    s.running = true;
    runBtn.textContent = 'Pause';
    startFromCue();
  });
});

const runRow = el('div');
const runBtn = el('button', { textContent: 'Pause', type: 'button' }, runRow);
runBtn.addEventListener('click', () => {
  if (s.settled) return;
  s.running = !s.running;
  runBtn.textContent = s.running ? 'Pause' : 'Run';
});
const stepBtn = el('button', { textContent: 'Update one neuron', type: 'button' }, runRow);
stepBtn.addEventListener('click', () => {
  s.running = false;
  runBtn.textContent = 'Run';
  stepOne();
});

const noiseLabel = el('label', { textContent: 'Pixels flipped in cue ' });
const noiseIn = el('input', { type: 'range', min: 0, max: 70, step: 5, value: s.noise }, noiseLabel);
const noiseOut = el('output', { textContent: `${s.noise}%` }, noiseLabel);
noiseIn.addEventListener('input', () => {
  s.noise = Number(noiseIn.value);
  noiseOut.textContent = `${s.noise}%`;
  s.running = true;
  runBtn.textContent = 'Pause';
  startFromCue();
});

const extraLabel = el('label', { textContent: 'Extra random memories ' });
const extraIn = el('input', { type: 'range', min: 0, max: 26, step: 1, value: s.extra }, extraLabel);
const extraOut = el('output', { textContent: '0 (load 0.04)' }, extraLabel);
extraIn.addEventListener('input', () => {
  s.extra = Number(extraIn.value);
  extraOut.textContent = `${s.extra} (load ${((4 + s.extra) / N).toFixed(2)})`;
  buildWeights();
  s.running = true;
  runBtn.textContent = 'Pause';
  startFromCue();
});

const status = el('output', { className: 'status' });
status.setAttribute('aria-live', 'polite');
status.style.display = 'block';
function announce(text) {
  status.textContent = text;
}

el('p', { textContent: 'Click a cell to flip it by hand. Random patterns can be stored up to a load of about 0.14; these four drawings resemble each other, so adding random memories makes them unreliable from about 0.1.' });

canvas.addEventListener('pointerdown', (ev) => {
  const r = canvas.getBoundingClientRect();
  const x = ((ev.clientX - r.left) / r.width) * canvas.width;
  const y = ((ev.clientY - r.top) / r.height) * canvas.height;
  const cx = Math.floor((x - GX) / CELL);
  const cy = Math.floor((y - GY) / CELL);
  if (cx < 0 || cy < 0 || cx >= SIDE || cy >= SIDE) return;
  const i = cy * SIDE + cx;
  s.state[i] = -s.state[i];
  s.settled = false;
  s.trace.push(energy());
  newSweep();
  runBtn.disabled = false;
  announce(`You flipped the cell in row ${cy + 1}, column ${cx + 1}, which can raise the energy. ${s.running ? 'The network will now respond.' : 'Press Run to let the network respond.'}`);
});

// ---------- loop ----------
buildWeights();
startFromCue();
let acc = 0;
function frame() {
  if (s.running && !s.settled) {
    acc += 1.5; // neuron updates per frame
    while (acc >= 1 && !s.settled) {
      stepOne();
      acc -= 1;
    }
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
