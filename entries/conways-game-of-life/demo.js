// Conway's Game of Life: B3/S23 on a square grid, with famous starting patterns.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width, H = canvas.height;

const CELL = 8;
const VIEW_W = Math.floor(W / CELL);         // 90 visible columns
const VIEW_H = Math.floor((H - 40) / CELL);  // 45 visible rows (bottom 40 px is the status bar)
const PAD = 20;                              // hidden margin around the view
const GW = VIEW_W + 2 * PAD, GH = VIEW_H + 2 * PAD;

const COLORS = { bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf', born: '#1c7a82', dying: '#b4441f' };

let grid = new Uint8Array(GW * GH);
let next = new Uint8Array(GW * GH);
let prev = new Uint8Array(GW * GH);
let generation = 0;
let running = true;
let speed = 8;          // generations per second
let acc = 0;
let lastT = performance.now();
let showChanges = false;
let current = 'gun';

// Patterns as rows of text: 'O' is a live cell.
const PATTERNS = {
  blinker: { label: 'Blinker (oscillator)', rows: ['OOO'] },
  glider: { label: 'Glider (spaceship)', rows: ['.O.', '..O', 'OOO'] },
  block: { label: 'Block and beehive (still lifes)', rows: ['OO.......', 'OO....OO.', '.....O..O', '......OO.'] },
  rpent: { label: 'R-pentomino (long-lived)', rows: ['.OO', 'OO.', '.O.'] },
  gun: {
    label: 'Gosper glider gun',
    rows: [
      '........................O...........',
      '......................O.O...........',
      '............OO......OO............OO',
      '...........O...O....OO............OO',
      'OO........O.....O...OO..............',
      'OO........O...O.OO....O.O...........',
      '..........O.....O.......O...........',
      '...........O...O....................',
      '............OO......................',
    ],
  },
  random: { label: 'Random soup', rows: null },
};

const NOTES = {
  blinker: 'Period 2: flips between a row and a column',
  glider: 'Same shape every 4 generations, one square further diagonally',
  block: 'Still lifes: nothing ever changes',
  rpent: 'Five cells that keep changing for hundreds of generations',
  gun: 'Fires a new glider every 30 generations',
  random: '30% of cells alive at the start',
  edited: 'Your edited pattern',
};

function idx(x, y) { return y * GW + x; }

function load(name) {
  current = name;
  grid.fill(0); prev.fill(0);
  generation = 0;
  const p = PATTERNS[name];
  if (!p.rows) {
    for (let y = PAD; y < PAD + VIEW_H; y++)
      for (let x = PAD; x < PAD + VIEW_W; x++) grid[idx(x, y)] = Math.random() < 0.3 ? 1 : 0;
  } else {
    const ph = p.rows.length, pw = p.rows[0].length;
    let ox, oy;
    if (name === 'gun') { ox = PAD + 4; oy = PAD + 3; }
    else if (name === 'glider') { ox = PAD + 6; oy = PAD + 4; }
    else { ox = PAD + Math.floor((VIEW_W - pw) / 2); oy = PAD + Math.floor((VIEW_H - ph) / 2); }
    for (let r = 0; r < ph; r++)
      for (let c = 0; c < pw; c++) if (p.rows[r][c] === 'O') grid[idx(ox + c, oy + r)] = 1;
  }
  prev.set(grid);
  select.value = name;
  draw();
}

// One generation. Every cell is updated at once from the old grid.
function step() {
  prev.set(grid);
  for (let y = 1; y < GH - 1; y++) {
    for (let x = 1; x < GW - 1; x++) {
      const i = idx(x, y);
      const n = grid[i - GW - 1] + grid[i - GW] + grid[i - GW + 1]
              + grid[i - 1] + grid[i + 1]
              + grid[i + GW - 1] + grid[i + GW] + grid[i + GW + 1];
      next[i] = (n === 3 || (n === 2 && grid[i])) ? 1 : 0;
    }
  }
  // The world extends PAD cells past each visible edge and keeps evolving there.
  // Its outermost ring absorbs anything that reaches it,
  // so gliders that fly off screen disappear instead of piling up.
  for (let x = 0; x < GW; x++) { next[idx(x, 0)] = 0; next[idx(x, GH - 1)] = 0; next[idx(x, 1)] = 0; next[idx(x, GH - 2)] = 0; }
  for (let y = 0; y < GH; y++) { next[idx(0, y)] = 0; next[idx(GW - 1, y)] = 0; next[idx(1, y)] = 0; next[idx(GW - 2, y)] = 0; }
  const t = grid; grid = next; next = t;
  generation++;
}

function population() {
  let p = 0;
  for (let y = PAD; y < PAD + VIEW_H; y++)
    for (let x = PAD; x < PAD + VIEW_W; x++) p += grid[idx(x, y)];
  return p;
}

function draw() {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  // grid lines
  ctx.strokeStyle = COLORS.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= VIEW_W; x++) { ctx.moveTo(x * CELL + 0.5, 0); ctx.lineTo(x * CELL + 0.5, VIEW_H * CELL); }
  for (let y = 0; y <= VIEW_H; y++) { ctx.moveTo(0, y * CELL + 0.5); ctx.lineTo(VIEW_W * CELL, y * CELL + 0.5); }
  ctx.stroke();
  // cells
  for (let y = 0; y < VIEW_H; y++) {
    for (let x = 0; x < VIEW_W; x++) {
      const i = idx(x + PAD, y + PAD);
      const px = x * CELL + 1, py = y * CELL + 1;
      if (grid[i]) {
        ctx.fillStyle = (showChanges && !prev[i]) ? COLORS.born : COLORS.ink;
        ctx.fillRect(px, py, CELL - 1, CELL - 1);
      } else if (showChanges && prev[i]) {
        // a cell that just died: hollow outline
        ctx.strokeStyle = COLORS.dying;
        ctx.strokeRect(px + 1, py + 1, CELL - 3, CELL - 3);
      }
    }
  }
  // pattern caption, top right
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  const note = NOTES[current] || '';
  const tw = ctx.measureText(note).width;
  if (note) {
    ctx.fillStyle = 'rgba(255,253,248,0.92)';
    ctx.fillRect(W - tw - 18, 6, tw + 12, 24);
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(note, W - 12, 10);
  }
  ctx.textAlign = 'left';
  // status bar
  const top = VIEW_H * CELL;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, top + 1, W, H - top);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '15px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Generation ${generation}   ·   Live cells on screen: ${population()}`, 10, top + 20);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '13px system-ui, sans-serif';
  const hint = showChanges ? 'teal = just born · rust outline = just died · click cells to toggle'
                           : 'Click to toggle cells · grid runs 20 cells past each edge';
  ctx.textAlign = 'right';
  ctx.fillText(hint, W - 10, top + 20);
  ctx.textAlign = 'left';
  playBtn.textContent = running ? 'Pause' : 'Play';
  speedOut.value = `${speed} gen/s`;
}

function frame(t) {
  const dt = Math.min(0.25, (t - lastT) / 1000);
  lastT = t;
  if (running) {
    acc += dt * speed;
    let n = 0;
    while (acc >= 1 && n < 30) { step(); acc -= 1; n++; }
    if (n === 30) acc = 0;
    if (n > 0) draw();
  }
  requestAnimationFrame(frame);
}

// Controls
function el(tag, props = {}, parent = controls) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  parent.appendChild(e);
  return e;
}

const patLabel = el('label', { textContent: 'Pattern ' });
const select = el('select', {}, patLabel);
for (const [k, p] of Object.entries(PATTERNS)) el('option', { value: k, textContent: p.label }, select);
select.addEventListener('change', () => load(select.value));

const playBtn = el('button', { textContent: 'Pause' });
playBtn.addEventListener('click', () => { running = !running; draw(); });

const stepBtn = el('button', { textContent: 'Step one generation' });
stepBtn.addEventListener('click', () => { running = false; step(); draw(); });

const resetBtn = el('button', { textContent: 'Reset' });
resetBtn.addEventListener('click', () => load(PATTERNS[current] ? current : select.value));

const clearBtn = el('button', { textContent: 'Clear' });
clearBtn.addEventListener('click', () => { current = 'clear'; grid.fill(0); prev.fill(0); generation = 0; running = false; draw(); });

const speedLabel = el('label', { textContent: 'Speed ' });
const speedIn = el('input', { type: 'range', min: '1', max: '30', step: '1', value: String(speed) }, speedLabel);
const speedOut = el('output', {}, speedLabel);
speedIn.addEventListener('input', () => { speed = Number(speedIn.value) || 1; draw(); });

const chLabel = el('label', {});
const chBox = el('input', { type: 'checkbox' }, chLabel);
chLabel.appendChild(document.createTextNode(' Show births and deaths'));
chBox.addEventListener('change', () => { showChanges = chBox.checked; draw(); });

canvas.addEventListener('pointerdown', (ev) => {
  const r = canvas.getBoundingClientRect();
  const x = Math.floor(((ev.clientX - r.left) * W / r.width) / CELL);
  const y = Math.floor(((ev.clientY - r.top) * H / r.height) / CELL);
  if (x < 0 || y < 0 || x >= VIEW_W || y >= VIEW_H) return;
  const i = idx(x + PAD, y + PAD);
  grid[i] = grid[i] ? 0 : 1;
  prev[i] = grid[i];
  if (PATTERNS[current]) current = 'edited';
  draw();
});

load('gun');
requestAnimationFrame(frame);
