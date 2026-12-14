// Monty Hall problem: play by hand, or run many games and compare "always stick" with "always switch".
// Two hosts: one who knows where the car is and always shows a goat, and one who opens an unpicked door at random.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const C = {
  bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8', door: '#efe6d2',
};

const s = {
  randomHost: false,
  auto: true,
  frame: 0,
  tally: { stick: { plays: 0, wins: 0 }, switch: { plays: 0, wins: 0 }, spoiled: 0 },
  game: null, // { car, pick, opened, phase: 'pick'|'decide'|'done'|'spoiled', final, manual }
  message: '',
};

const randInt = (n) => Math.floor(Math.random() * n);

// The host's move. Returns the door he opens (never the contestant's).
function hostOpens(car, pick, randomHost) {
  const others = [0, 1, 2].filter((d) => d !== pick);
  if (randomHost) return others[randInt(2)];
  const goats = others.filter((d) => d !== car);
  return goats[randInt(goats.length)]; // two goats if the pick is the car, otherwise one
}

const otherClosed = (g) => [0, 1, 2].find((d) => d !== g.pick && d !== g.opened);

// One automatic game: both strategies are scored on the same game.
function simulateOne() {
  const car = randInt(3), pick = randInt(3);
  const opened = hostOpens(car, pick, s.randomHost);
  const g = { car, pick, opened, manual: false };
  if (opened === car) {
    s.tally.spoiled++;
    g.phase = 'spoiled';
    g.final = -1;
  } else {
    s.tally.stick.plays++;
    s.tally.switch.plays++;
    if (pick === car) s.tally.stick.wins++;
    else s.tally.switch.wins++;
    g.phase = 'done';
    g.final = -1;
  }
  s.game = g;
}

function newManualGame() {
  s.auto = false;
  s.game = { car: randInt(3), pick: -1, opened: -1, phase: 'pick', final: -1, manual: true };
  s.message = 'Pick a door: click it, or use the Door buttons.';
  sync();
}

function pickDoor(d) {
  let g = s.game;
  if (g && g.manual && g.phase === 'decide') {
    // Choosing a closed door at this point is the stick-or-switch decision.
    if (d !== g.opened) decide(d !== g.pick);
    return;
  }
  if (!g || !g.manual || g.phase !== 'pick') {
    newManualGame();
    g = s.game;
  }
  g.pick = d;
  g.opened = hostOpens(g.car, d, s.randomHost);
  if (g.opened === g.car) {
    g.phase = 'spoiled';
    s.tally.spoiled++;
    s.message = `The host opened door ${g.opened + 1} and revealed the car. Game spoiled: not counted.`;
  } else {
    g.phase = 'decide';
    s.message = `Host opened door ${g.opened + 1}: a goat. Stick with door ${d + 1} or switch to door ${otherClosed(g) + 1}?`;
  }
  sync();
}

function decide(doSwitch) {
  const g = s.game;
  if (!g || g.phase !== 'decide') {
    s.message = 'First pick a door: the host then opens one, and you can stick or switch.';
    sync();
    return;
  }
  g.final = doSwitch ? otherClosed(g) : g.pick;
  g.phase = 'done';
  const t = doSwitch ? s.tally.switch : s.tally.stick;
  const won = g.final === g.car;
  t.plays++;
  if (won) t.wins++;
  s.message = `You ${doSwitch ? 'switched' : 'stuck'} to door ${g.final + 1}: ${won ? 'you win the CAR' : 'a GOAT'}. The car was behind door ${g.car + 1}.`;
  sync();
}

function resetTally() {
  s.tally = { stick: { plays: 0, wins: 0 }, switch: { plays: 0, wins: 0 }, spoiled: 0 };
}

// ---------- drawing ----------
const DOOR = { x0: 24, y: 96, w: 104, h: 168, gap: 18 };
const doorX = (d) => DOOR.x0 + d * (DOOR.w + DOOR.gap);

function drawDoor(d) {
  const g = s.game;
  const x = doorX(d), y = DOOR.y;
  const revealAll = g && (g.phase === 'done' || g.phase === 'spoiled');
  const isOpen = g && (d === g.opened || revealAll);
  const hasCar = g && g.car === d;

  ctx.fillStyle = isOpen ? '#f7f1e3' : C.door;
  ctx.fillRect(x, y, DOOR.w, DOOR.h);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, DOOR.w, DOOR.h);

  ctx.textAlign = 'center';
  if (isOpen) {
    ctx.fillStyle = hasCar ? C.gold : C.muted;
    ctx.font = hasCar ? '700 26px system-ui, sans-serif' : '600 22px system-ui, sans-serif';
    ctx.fillText(hasCar ? 'CAR' : 'goat', x + DOOR.w / 2, y + DOOR.h / 2 + 8);
    if (d === g.opened) {
      ctx.fillStyle = C.violet;
      ctx.font = '600 17px system-ui, sans-serif';
      ctx.fillText('host', x + DOOR.w / 2, y + 26);
      ctx.fillText('opened', x + DOOR.w / 2, y + 46);
    }
  } else {
    ctx.fillStyle = C.ink;
    ctx.font = '700 40px Georgia, serif';
    ctx.fillText(String(d + 1), x + DOOR.w / 2, y + DOOR.h / 2 + 14);
    ctx.beginPath();
    ctx.arc(x + DOOR.w - 16, y + DOOR.h / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Markers under the door: the first pick (solid bar) and the final choice (outlined box).
  ctx.font = '600 17px system-ui, sans-serif';
  if (g && g.pick === d) {
    ctx.fillStyle = C.teal;
    ctx.fillRect(x, y + DOOR.h + 8, DOOR.w, 6);
    ctx.fillText(g.manual ? 'your pick' : 'first pick', x + DOOR.w / 2, y + DOOR.h + 34);
  }
  if (g && g.final === d && g.final !== g.pick) {
    ctx.strokeStyle = C.rust;
    ctx.lineWidth = 4;
    ctx.strokeRect(x - 5, y - 5, DOOR.w + 10, DOOR.h + 10);
    ctx.fillStyle = C.rust;
    ctx.fillText('switched here', x + DOOR.w / 2, y + DOOR.h + 34);
  }
}

const CH = { x: 440, y: 76, w: 260, h: 206 };
const pctY = (p) => CH.y + CH.h - p * CH.h;

function drawChart() {
  const t = s.tally;
  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('Share of games won', CH.x - 30, 34);

  // Axis and gridlines.
  ctx.font = '17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  for (const p of [0, 0.5, 1]) {
    ctx.beginPath();
    ctx.moveTo(CH.x, pctY(p));
    ctx.lineTo(CH.x + CH.w, pctY(p));
    ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.fillText(`${Math.round(p * 100)}%`, CH.x - 6, pctY(p) + 5);
  }
  // Reference lines at 1/3 and 2/3 (dashed).
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = C.muted;
  for (const [p, lab] of [[1 / 3, '1/3'], [2 / 3, '2/3']]) {
    ctx.beginPath();
    ctx.moveTo(CH.x, pctY(p));
    ctx.lineTo(CH.x + CH.w, pctY(p));
    ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.fillText(lab, CH.x - 6, pctY(p) + 5);
  }
  ctx.setLineDash([]);

  const bars = [
    { key: 'stick', label: 'stick', colour: C.teal, x: CH.x + 30 },
    { key: 'switch', label: 'switch', colour: C.rust, x: CH.x + 150 },
  ];
  const bw = 80;
  ctx.textAlign = 'center';
  for (const b of bars) {
    const { plays, wins } = t[b.key];
    const p = plays ? wins / plays : 0;
    const top = pctY(p);
    ctx.fillStyle = b.colour;
    ctx.fillRect(b.x, top, bw, CH.y + CH.h - top);
    if (b.key === 'switch') {
      // Diagonal hatching so the two bars differ by more than colour.
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x, top, bw, CH.y + CH.h - top);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,253,248,0.55)';
      ctx.lineWidth = 3;
      for (let k = -CH.h; k < bw + CH.h; k += 14) {
        ctx.beginPath();
        ctx.moveTo(b.x + k, CH.y + CH.h);
        ctx.lineTo(b.x + k + CH.h, CH.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.fillStyle = C.ink;
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(plays ? `${Math.round(p * 100)}%` : '–', b.x + bw / 2, Math.min(top, CH.y + CH.h) - 8);
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(b.label, b.x + bw / 2, CH.y + CH.h + 24);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = C.muted;
    ctx.fillText(`${wins}/${plays}`, b.x + bw / 2, CH.y + CH.h + 44);
  }
}

function wrap(text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = w;
      y += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
}

function draw() {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText(s.randomHost ? 'Host opens an unpicked door at random' : 'Host knows, and always shows a goat', 24, 34);
  ctx.fillStyle = C.muted;
  ctx.font = '17px system-ui, sans-serif';
  const spoil = s.randomHost ? ` · ${s.tally.spoiled} spoiled` : '';
  ctx.fillText(`${s.auto ? 'Running games' : 'Playing by hand'}${spoil}`, 24, 60);

  for (let d = 0; d < 3; d++) drawDoor(d);
  drawChart();

  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = '19px system-ui, sans-serif';
  wrap(s.message, 24, 350, 672, 24);
}

// ---------- controls ----------
function el(tag, props = {}, parent = controls) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  parent.appendChild(e);
  return e;
}

const row1 = el('div');
[0, 1, 2].forEach((d) => {
  const b = el('button', { textContent: `Door ${d + 1}` }, row1);
  b.addEventListener('click', () => pickDoor(d));
});
const stickBtn = el('button', { textContent: 'Stick' }, row1);
stickBtn.addEventListener('click', () => decide(false));
const switchBtn = el('button', { textContent: 'Switch' }, row1);
switchBtn.addEventListener('click', () => decide(true));
const newBtn = el('button', { textContent: 'New game' }, row1);
newBtn.addEventListener('click', newManualGame);

const row2 = el('div');
const autoBtn = el('button', { textContent: 'Pause' }, row2);
autoBtn.addEventListener('click', () => {
  s.auto = !s.auto;
  if (s.auto) s.message = 'Running games: each one is scored for both strategies.';
  sync();
});
const manyBtn = el('button', { textContent: 'Play 1,000 games' }, row2);
manyBtn.addEventListener('click', () => {
  for (let i = 0; i < 1000; i++) simulateOne();
  s.message = 'Played 1,000 games at once. Each is scored for both strategies.';
  sync();
});
const resetBtn = el('button', { textContent: 'Reset scores' }, row2);
resetBtn.addEventListener('click', () => {
  resetTally();
  s.message = 'Scores reset.';
  sync();
});
const lab = el('label', {}, row2);
const randomBox = el('input', { type: 'checkbox' }, lab);
lab.appendChild(document.createTextNode(' Host opens a door at random'));
randomBox.addEventListener('change', () => {
  s.randomHost = randomBox.checked;
  resetTally();
  s.message = s.randomHost
    ? 'Random host: games where he shows the car are thrown away. Watch both bars head for 1/2.'
    : 'Knowing host: watch stick head for 1/3 and switch for 2/3.';
  if (s.game && s.game.manual && s.game.phase !== 'pick') s.game = null;
  sync();
});

// The game's state and next step, announced only when it changes (not on every automatic game).
const msgOut = el('output');
msgOut.setAttribute('aria-live', 'polite');
msgOut.style.display = 'block';
const out = el('output');
out.setAttribute('aria-live', 'off'); // <output> is a polite live region by default; the tally changes too often
let lastMsg = '';

function pct(t) {
  return t.plays ? `${Math.round((100 * t.wins) / t.plays)}%` : 'no games yet';
}

function sync() {
  autoBtn.textContent = s.auto ? 'Pause' : 'Run games';
  const t = s.tally;
  if (s.message !== lastMsg) {
    lastMsg = s.message;
    msgOut.textContent = s.message;
  }
  out.textContent = `Stick won ${t.stick.wins} of ${t.stick.plays} (${pct(t.stick)}); switch won ${t.switch.wins} of ${t.switch.plays} (${pct(t.switch)}).` +
    (s.randomHost ? ` Spoiled games: ${t.spoiled}.` : '');
  draw();
}

canvas.addEventListener('click', (ev) => {
  const r = canvas.getBoundingClientRect();
  const x = ((ev.clientX - r.left) / r.width) * W;
  const y = ((ev.clientY - r.top) / r.height) * H;
  for (let d = 0; d < 3; d++) {
    if (x >= doorX(d) && x <= doorX(d) + DOOR.w && y >= DOOR.y && y <= DOOR.y + DOOR.h) {
      pickDoor(d);
      return;
    }
  }
});

// ---------- loop ----------
s.message = 'Running games: each one is scored for both strategies. Click a door to play by hand.';
function tick() {
  s.frame++;
  if (s.auto && s.frame % 6 === 0) {
    simulateOne();
    sync();
  }
  requestAnimationFrame(tick);
}
sync();
requestAnimationFrame(tick);
