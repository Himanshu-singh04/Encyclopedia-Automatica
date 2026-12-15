// Beam search on a toy next-word model: watch the beam keep the k best partial replies at each step.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const C = {
  bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8',
};

// A toy language model with invented probabilities: given the words so far,
// it gives the probability of each possible next word. Every reply is three words.
const PROMPT = 'I’d like a …';
const MODEL = {
  '': { cup: 0.45, large: 0.35, hot: 0.2 },
  cup: { of: 0.4, with: 0.35, to: 0.25 },
  large: { coffee: 0.5, latte: 0.3, tea: 0.2 },
  hot: { chocolate: 0.95, tea: 0.03, water: 0.02 },
  'cup of': { tea: 0.4, coffee: 0.35, soup: 0.25 },
  'cup with': { milk: 0.4, ice: 0.3, sugar: 0.3 },
  'cup to': { go: 0.9, share: 0.05, keep: 0.05 },
  'large coffee': { please: 0.6, now: 0.2, black: 0.2 },
  'large latte': { please: 0.5, now: 0.3, thanks: 0.2 },
  'large tea': { please: 0.4, thanks: 0.35, now: 0.25 },
  'hot chocolate': { please: 0.9, now: 0.06, thanks: 0.04 },
  'hot tea': { please: 0.5, now: 0.3, thanks: 0.2 },
  'hot water': { please: 0.6, now: 0.2, thanks: 0.2 },
};
const STEPS = 3;
const VOCAB_PER_STEP = 3;
const MAX_K = 4;

// Beam search. layers[t] holds every candidate scored at step t+1, best first,
// with `kept` marking the k that survive into the beam.
function runBeam(k) {
  let beam = [{ seq: [], p: 1, row: 0 }];
  const layers = [];
  for (let t = 0; t < STEPS; t++) {
    const cands = [];
    beam.forEach((h, parent) => {
      const next = MODEL[h.seq.join(' ')];
      for (const w of Object.keys(next)) {
        cands.push({ seq: h.seq.concat(w), p: h.p * next[w], parent });
      }
    });
    cands.sort((a, b) => b.p - a.p);
    cands.forEach((c, i) => { c.kept = i < k; c.row = i; });
    layers.push(cands);
    beam = cands.filter((c) => c.kept);
  }
  return layers;
}

// Exhaustive search over all 3 × 3 × 3 = 27 replies, to compare with.
function exactBest() {
  let best = null;
  let count = 0;
  (function rec(seq, p) {
    if (seq.length === STEPS) {
      count++;
      if (!best || p > best.p) best = { seq, p };
      return;
    }
    const next = MODEL[seq.join(' ')];
    for (const w of Object.keys(next)) rec(seq.concat(w), p * next[w]);
  })([], 1);
  return { best, count };
}
const EXACT = exactBest();

const s = { k: 2, shown: 0, layers: runBeam(2), playing: true, last: 0 };

// Layout
const COL_X = [10, 128, 298, 494];
const BOX_W = [106, 152, 178, 218];
const TOP = 74, PITCH = 22, BOX_H = 19;
const rowY = (row) => TOP + row * PITCH;

function fmt(p) { return p.toFixed(3); }

function nodeBox(t, c) {
  return { x: COL_X[t + 1], y: rowY(c.row), w: BOX_W[t + 1], h: BOX_H };
}
function parentAnchor(t, c) {
  if (t === 0) return { x: COL_X[0] + BOX_W[0], y: rowY(0) + BOX_H / 2 };
  const prevKept = s.layers[t - 1].filter((x) => x.kept);
  const par = prevKept[c.parent];
  const b = nodeBox(t - 1, par);
  return { x: b.x + b.w, y: b.y + b.h / 2 };
}
function isExactPrefix(seq) {
  return seq.every((w, i) => EXACT.best.seq[i] === w);
}

function draw() {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = C.ink;
  ctx.font = '600 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Beam width k = ${s.k}` + (s.k === 1 ? ' (greedy decoding)' : ''), 12, 22);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.textAlign = 'right';
  ctx.fillText('Toy model with made-up probabilities', W - 10, 22);

  // Column headers
  ctx.textAlign = 'left';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillStyle = C.ink;
  ctx.fillText('Prompt', COL_X[0], 46);
  for (let t = 0; t < STEPS; t++) {
    const n = t === 0 ? VOCAB_PER_STEP : Math.min(s.k, s.layers[t - 1].length) * VOCAB_PER_STEP;
    const keep = Math.min(s.k, n);
    ctx.fillStyle = t < s.shown ? C.ink : C.muted;
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText(`Word ${t + 1}`, COL_X[t + 1], 46);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`${n} candidates → keep ${keep}`, COL_X[t + 1], 64);
  }

  // Prompt node
  ctx.fillStyle = '#f3ede0';
  ctx.fillRect(COL_X[0], rowY(0), BOX_W[0], BOX_H);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(COL_X[0] + 0.5, rowY(0) + 0.5, BOX_W[0] - 1, BOX_H - 1);
  ctx.fillStyle = C.ink;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(PROMPT, COL_X[0] + 6, rowY(0) + 14);

  const done = s.shown >= STEPS;
  for (let t = 0; t < s.shown; t++) {
    const layer = s.layers[t];
    // Edges first
    layer.forEach((c) => {
      const a = parentAnchor(t, c);
      const b = nodeBox(t, c);
      const onExact = done && isExactPrefix(c.seq);
      ctx.strokeStyle = onExact ? C.gold : c.kept ? C.teal : C.rule;
      ctx.lineWidth = onExact ? 3 : c.kept ? 1.6 : 1;
      ctx.setLineDash(c.kept ? [] : [3, 3]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.bezierCurveTo(a.x + 18, a.y, b.x - 18, b.y + b.h / 2, b.x, b.y + b.h / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    });
    // Boxes
    layer.forEach((c) => {
      const b = nodeBox(t, c);
      const final = t === STEPS - 1;
      const winner = final && c.row === 0;
      ctx.fillStyle = c.kept ? (winner ? '#e6f1ef' : '#ffffff') : '#f6f2ea';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = c.kept ? C.teal : C.rule;
      ctx.lineWidth = winner ? 2.5 : 1;
      ctx.setLineDash(c.kept ? [] : [3, 3]);
      ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
      ctx.setLineDash([]);
      ctx.font = c.kept ? '600 13px system-ui, sans-serif' : '13px system-ui, sans-serif';
      ctx.fillStyle = c.kept ? C.ink : C.muted;
      ctx.textAlign = 'left';
      const label = t === 0 ? c.seq[0] : c.seq.join(' ');
      ctx.fillText((winner ? '★ ' : c.kept ? '' : '✕ ') + label, b.x + 6, b.y + 14);
      ctx.textAlign = 'right';
      ctx.font = '12px ui-monospace, monospace';
      ctx.fillText(fmt(c.p), b.x + b.w - 5, b.y + 14);
    });
    // The beam cut: everything below this line is pruned.
    if (layer.length > s.k) {
      const y = rowY(s.k) - 2;
      const x0 = COL_X[t + 1] - 4, x1 = COL_X[t + 1] + BOX_W[t + 1] + 4;
      ctx.strokeStyle = C.rust;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
    }
  }

  // Summary
  ctx.textAlign = 'left';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.fillText('Number: probability of the reply so far · teal: kept · ✕ grey: pruned · red line: beam cut · gold: best overall', 12, H - 44);
  if (done) {
    const found = s.layers[STEPS - 1][0];
    const ok = found.seq.join(' ') === EXACT.best.seq.join(' ');
    ctx.fillStyle = C.ink;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText(`★ Beam search answer: “${found.seq.join(' ')}”  p = ${fmt(found.p)}`, 12, H - 24);
    ctx.fillStyle = ok ? C.teal : C.rust;
    ctx.fillText(
      `Best of all ${EXACT.count} replies: “${EXACT.best.seq.join(' ')}”  p = ${fmt(EXACT.best.p)}  →  ${ok ? 'found it' : 'missed it'}`,
      12, H - 6);
  } else {
    ctx.fillStyle = C.ink;
    ctx.fillText(`Scoring word ${Math.min(s.shown + 1, STEPS)} of ${STEPS}… press “Next word” or watch.`, 12, H - 16);
  }
}

function setK(k) {
  s.k = Math.max(1, Math.min(MAX_K, k));
  s.layers = runBeam(s.k);
  s.shown = 0;
  s.playing = true;
  s.last = performance.now();
  draw();
}

function loop(now) {
  if (s.playing && now - s.last > 1100) {
    s.last = now;
    if (s.shown < STEPS) {
      s.shown++;
      draw();
    }
    if (s.shown >= STEPS) s.playing = false;
  }
  requestAnimationFrame(loop);
}

// Controls
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  kids.forEach((k) => node.append(k));
  return node;
}
const slider = el('input', { type: 'range', min: '1', max: String(MAX_K), step: '1', value: String(s.k) });
slider.setAttribute('aria-label', 'Beam width');
const kOut = el('output', { value: String(s.k) });
slider.addEventListener('input', () => {
  kOut.value = slider.value;
  setK(Number(slider.value));
});
const button = (label, fn) => {
  const b = el('button', { type: 'button', textContent: label });
  b.addEventListener('click', fn);
  return b;
};
controls.append(
  el('label', {}, 'Beam width k ', slider, kOut),
  button('Next word', () => {
    s.playing = false;
    if (s.shown < STEPS) s.shown++;
    else s.shown = 1;
    draw();
  }),
  button('Replay', () => setK(s.k)),
);

draw();
requestAnimationFrame(loop);
