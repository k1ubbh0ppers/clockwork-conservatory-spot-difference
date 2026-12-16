// Clockwork Conservatory — Spot the Difference.
// Eight glasshouse wings, each wound twice: once true, once with faults.
// Find every fault before the gears run down. Pure Canvas 2D, no assets.

import { THEMES, DIFFICULTIES, ACHIEVEMENTS, buildScene, PANEL_W, PANEL_H } from './scenes.js';
import { paintPicture, paintObject, paintIcon, star, rr, circle, shade } from './paint.js';
import { sfx, setMuted, isMuted, unlockAudio, ambience } from './audio.js';

const W = 1280, H = 680;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const INK = '#f3e9d2', DIM = '#c9b992', BRASS = '#d8b26a', BRASS_D = '#8a6a34';
const PANEL_BG = '#1c2b23', CARD = '#24382c', GOOD = '#7fe8a8', BAD = '#ff8a7a';
const FONT = '"Georgia", "Times New Roman", serif';
const SANS = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

// ------------------------------------------------------------- saved state
const SAVE_KEY = 'clockwork-conservatory-v1';
let save = { stars: {}, ach: {}, totalFound: 0, bestScore: 0, muted: false,
             shake: true, contrast: false, lastDiff: 1 };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { /* fresh */ }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } }
setMuted(!!save.muted);

const starKey = (t, d) => t + ':' + d;
const starsOf = (t, d) => save.stars[starKey(t, d)] || 0;
const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);

// ------------------------------------------------------------------- state
const S = {
  screen: 'menu',           // menu | wings | collection | settings | play
  themeIdx: 0, diffIdx: save.lastDiff ?? 1, round: 0,
  scene: null,              // { theme, left, right, diffs }
  found: 0, score: 0, streak: 0, bestStreak: 0, mistakes: 0,
  hintsLeft: 0, hintsUsed: 0, elapsed: 0, playing: false, paused: false, won: false,
  hintDiff: null, hintUntil: 0, message: '', messageUntil: 0,
  cross: { x: PANEL_W / 2, y: PANEL_H / 2, on: false },
  particles: [], floaters: [], shakeUntil: 0, wrongMark: null,
  toasts: [], winAt: 0, winStars: 0, timeBonus: 0, newAch: [],
  hover: null, mouse: { x: -99, y: -99 },
};
let buttons = [];           // rebuilt every frame: {x,y,w,h,label,fn,style}
const PANEL_Y = 108, LEFT_X = 26, RIGHT_X = W - 26 - PANEL_W;

function say(text) { statusEl.textContent = text; }
function toast(title, sub) {
  S.toasts.push({ title, sub, until: performance.now() + 3400 });
  sfx.unlock();
}
function award(id) {
  if (save.ach[id]) return;
  save.ach[id] = Date.now(); persist();
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (a) { S.newAch.push(a); toast('Badge earned — ' + a.name, a.desc); }
}

// -------------------------------------------------------------------- game
function startGame(themeIdx, diffIdx, round = 0) {
  S.themeIdx = themeIdx; S.diffIdx = diffIdx; S.round = round;
  save.lastDiff = diffIdx; persist();
  S.scene = buildScene(themeIdx, diffIdx, round);
  S.found = 0; S.score = 0; S.streak = 0; S.bestStreak = 0; S.mistakes = 0;
  S.hintsLeft = DIFFICULTIES[diffIdx].hints; S.hintsUsed = 0;
  S.elapsed = 0; S.playing = true; S.paused = false; S.won = false;
  S.hintDiff = null; S.particles = []; S.floaters = []; S.wrongMark = null;
  S.starSfx0 = S.starSfx1 = S.starSfx2 = false; S.newAch = [];
  S.cross = { x: PANEL_W / 2, y: PANEL_H / 2, on: false };
  S.screen = 'play';
  setMessage('Find ' + S.scene.diffs.length + ' differences — click either picture', 3600);
  say(S.scene.theme.name + '. Find ' + S.scene.diffs.length + ' differences.');
}

function setMessage(text, ms = 2400) {
  S.message = text; S.messageUntil = performance.now() + ms;
}
const remaining = () => S.scene.diffs.length - S.found;
const comboMult = () => Math.min(5, 1 + Math.floor(S.streak / 2));

function burst(x, y, color, n = 22) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 150;
    S.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
                       life: 0, ttl: 0.55 + Math.random() * 0.5,
                       r: 2 + Math.random() * 3.4, color });
  }
}
function floater(x, y, text, color) {
  S.floaters.push({ x, y, text, color, life: 0, ttl: 1.25 });
}

// A guess in panel coordinates (either picture maps to the same panel space).
function guess(px, py, side) {
  if (!S.playing || S.paused || S.won) return;
  const d = S.scene.diffs.find(dd => !dd.found && Math.hypot(dd.x - px, dd.y - py) <= dd.r + 6);
  const ox = (side === 'left' ? LEFT_X : RIGHT_X) + px, oy = PANEL_Y + py;
  if (d) {
    d.found = true; S.found++; S.streak++;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    const gain = 100 * comboMult();
    S.score += gain;
    save.totalFound++; persist();
    sfx.found(S.streak);
    burst(ox, oy, GOOD); burst(ox, oy, BRASS, 12);
    floater(ox, oy - 34, '+' + gain + (comboMult() > 1 ? '  ×' + comboMult() : ''), GOOD);
    if (S.hintDiff === d) S.hintDiff = null;
    award('first-fault');
    if (S.streak >= 5) award('streak-5');
    if (S.streak >= 10) award('streak-10');
    if (save.totalFound >= 100) award('century');
    say('Found. ' + remaining() + ' remaining.');
    if (remaining() === 0) winGame();
    else setMessage(pickPraise() + '  ·  ' + remaining() + ' to go', 1800);
  } else {
    S.mistakes++; S.streak = 0;
    S.score = Math.max(0, S.score - 25);
    S.wrongMark = { x: ox, y: oy, until: performance.now() + 650 };
    if (save.shake) S.shakeUntil = performance.now() + 260;
    sfx.wrong();
    floater(ox, oy - 30, '−25', BAD);
    setMessage('No fault there — the gears grumble (−25)', 1700);
    say('Not a difference. ' + remaining() + ' remaining.');
  }
}
const PRAISE = ['Well spotted', 'The gear clicks true', 'Sharp eyes', 'A fault unwound',
                'Tick — found it', 'The conservatory approves'];
let praiseIdx = 0;
function pickPraise() { return PRAISE[praiseIdx++ % PRAISE.length]; }

function useHint() {
  if (!S.playing || S.paused || S.won) return;
  if (S.hintsLeft <= 0) { setMessage('No hints left — trust your eyes', 1800); sfx.wrong(); return; }
  const pool = S.scene.diffs.filter(d => !d.found);
  if (!pool.length) return;
  S.hintDiff = pool[(Math.random() * pool.length) | 0];
  S.hintUntil = performance.now() + 4200;
  S.hintsLeft--; S.hintsUsed++;
  S.score = Math.max(0, S.score - 50);
  S.streak = 0;
  sfx.hint();
  setMessage('A chime rings near one fault… (−50)', 2200);
  say('Hint shown. ' + S.hintsLeft + ' hints left.');
}

function winGame() {
  S.won = true; S.playing = false; S.winAt = performance.now();
  const par = DIFFICULTIES[S.diffIdx].par;
  S.timeBonus = Math.max(0, Math.round((par * 1.6 - S.elapsed) * 2));
  S.score += S.timeBonus;
  S.winStars = 1 + (S.elapsed <= par ? 1 : 0) + (S.mistakes <= 2 && S.hintsUsed === 0 ? 1 : 0);
  const key = starKey(S.themeIdx, S.diffIdx);
  if ((save.stars[key] || 0) < S.winStars) save.stars[key] = S.winStars;
  if (S.score > save.bestScore) save.bestScore = S.score;
  persist();
  sfx.win();
  for (let i = 0; i < 5; i++)
    setTimeout(() => burst(180 + i * 230, 240 + (i % 2) * 130, [GOOD, BRASS, '#f2a7c3', '#7fc8bc'][i % 4], 30), i * 160);
  if (S.mistakes === 0) award('sharp-eyes');
  if (S.hintsUsed === 0) award('no-hints');
  if (S.winStars === 3) award('three-stars');
  if (S.diffIdx === 0 && S.elapsed < 45) award('speedster');
  if (S.diffIdx === 3) award('master');
  if (S.themeIdx === 7) award('night-owl');
  if (THEMES.every((_, i) => DIFFICULTIES.some((_, d) => starsOf(i, d) > 0))) award('all-wings');
  if (totalStars() >= 16) award('collector');
  say('Wing cleared in ' + fmtTime(S.elapsed) + '. ' + S.winStars + ' stars.');
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}

// ------------------------------------------------------------------ widgets
function text(str, x, y, size, color = INK, align = 'left', font = SANS, weight = '') {
  ctx.font = (weight ? weight + ' ' : '') + size + 'px ' + font;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
function button(x, y, w, h, label, fn, opts = {}) {
  const hot = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
  buttons.push({ x, y, w, h, fn });
  const r = Math.min(12, h / 2);
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = opts.primary ? (hot ? '#e8c67e' : BRASS) : (hot ? '#33503e' : CARD);
  ctx.fill();
  ctx.strokeStyle = opts.primary ? BRASS_D : 'rgba(216,178,106,.55)';
  ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
  if (opts.icon) paintIcon(ctx, opts.icon, x + 26, y + h / 2, 13, opts.primary ? '#5a4632' : BRASS, '#f3e9d2');
  text(label, x + w / 2 + (opts.icon ? 12 : 0), y + h / 2 + 1, opts.size || 17,
       opts.primary ? '#3a2c14' : INK, 'center', SANS, '600');
  if (hot) S.hover = true;
  return hot;
}
function pill(x, y, w, h, fill = 'rgba(16,26,20,.82)') {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(216,178,106,.6)'; ctx.lineWidth = 1.6; ctx.stroke();
}
function drawStars(x, y, n, r = 11, gap = 27) {
  for (let i = 0; i < 3; i++)
    star(ctx, x + i * gap, y, r, i < n ? '#f2c14e' : 'rgba(243,233,210,.22)');
}
function backdrop() {
  const g = ctx.createRadialGradient(W / 2, 240, 120, W / 2, 380, 900);
  g.addColorStop(0, '#274434'); g.addColorStop(0.6, '#1a2d22'); g.addColorStop(1, '#101a14');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint giant gears turning behind the glass
  const t = performance.now() / 1000;
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#f3e9d2';
  for (const [gx, gy, gr, sp] of [[1120, 90, 190, 0.05], [90, 610, 150, -0.07], [640, 700, 230, 0.035]]) {
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(t * sp);
    paintObject(ctx, { kind: 'gear', x: 0, y: 0, s: gr, rot: 0, flip: 1, c: '#f3e9d2', c2: '#f3e9d2', v: 1, seed: 7 });
    ctx.restore();
  }
  ctx.restore();
  // brass frame
  ctx.strokeStyle = 'rgba(216,178,106,.5)'; ctx.lineWidth = 2;
  rr(ctx, 10, 10, W - 20, H - 20, 16); ctx.stroke();
  ctx.strokeStyle = 'rgba(216,178,106,.22)'; ctx.lineWidth = 1;
  rr(ctx, 16, 16, W - 32, H - 32, 12); ctx.stroke();
}
function headerBar(title, sub) {
  text(title, 44, 46, 30, INK, 'left', FONT, '700');
  if (sub) text(sub, 46, 76, 15, DIM);
  button(W - 196, 28, 152, 42, '←  Menu', () => { S.screen = 'menu'; sfx.page(); });
}

// --------------------------------------------------------------------- menu
let menuScene = null;
function drawMenu(now) {
  if (!menuScene) menuScene = buildScene(0, 1, 0);
  // live preview: the Fern Dome pair, small, with two faults already ringed
  const pw = 536, ph = pw * PANEL_H / PANEL_W;
  for (const [i, objs] of [menuScene.left, menuScene.right].entries()) {
    ctx.save();
    ctx.translate(672 + i * (pw / 2 + 14), 118);
    ctx.scale(pw / 2 / PANEL_W, pw / 2 / PANEL_W);
    paintPicture(ctx, menuScene.theme, objs, 1234);
    ctx.restore();
  }
  text('the same wing, wound twice', 672 + pw / 2 + 7, 118 + ph / 2 + 30, 15, DIM, 'center', FONT, 'italic');
  // sample rings on the preview
  for (const d of menuScene.diffs.slice(0, 3)) {
    for (const i of [0, 1]) {
      const x = 672 + i * (pw / 2 + 14) + d.x * (pw / 2 / PANEL_W);
      const y = 118 + d.y * (pw / 2 / PANEL_W);
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2);
      ctx.strokeStyle = GOOD; ctx.lineWidth = 3; ctx.stroke();
    }
  }

  paintIcon(ctx, 'gear', 96, 104, 34, BRASS, '#7fe8a8');
  paintIcon(ctx, 'fern', 152, 108, 30, '#43a35f', BRASS);
  text('CLOCKWORK', 60, 176, 58, INK, 'left', FONT, '700');
  text('CONSERVATORY', 60, 232, 58, BRASS, 'left', FONT, '700');
  text('Spot the Difference', 63, 278, 27, '#a8d8b8', 'left', FONT, 'italic');
  text('Eight glasshouse wings of brass and leaf. Each is pictured twice —', 63, 322, 16.5, DIM);
  text('once true, once with clockwork faults wound in. Find them all.', 63, 346, 16.5, DIM);

  button(63, 386, 270, 56, '▶  Enter the Wings', () => { sfx.click(); S.screen = 'wings'; },
         { primary: true, size: 19 });
  button(349, 386, 240, 56, 'Collection', () => { sfx.page(); S.screen = 'collection'; },
         { icon: 'book' });
  button(63, 458, 270, 50, 'How to Play', () => { sfx.click(); S.screen = 'help'; }, { icon: 'key' });
  button(349, 458, 240, 50, 'Settings', () => { sfx.click(); S.screen = 'settings'; }, { icon: 'gear' });

  // lifetime strip
  pill(63, 536, 526, 52);
  text('★ ' + totalStars() + ' stars', 92, 562, 17, '#f2c14e', 'left', SANS, '700');
  text('⚙ ' + save.totalFound + ' faults found', 212, 562, 16, INK);
  text('🏆 best ' + save.bestScore.toLocaleString(), 412, 562, 16, INK);
  text('8 wings · 4 difficulties · 5–15 faults a picture', 63, 626, 15, DIM);
  text('Mouse or keyboard — arrows + Space, H hint, P pause', 688, 626, 15, DIM);
  void now;
}

function drawHelp() {
  headerBar('How to Play', 'The head gardener explains, briefly');
  const lines = [
    ['👀  Compare', 'Two pictures of the same wing sit side by side. Somewhere between'],
    ['', '5 and 15 faults are wound into the right-hand one: things vanish,'],
    ['', 'change colour, move, shrink, flip, swap — or appear from nowhere.'],
    ['🖱  Click', 'Click a fault in either picture to ring it. A wrong click costs'],
    ['', '25 points and breaks your streak. Hints (H) chime near a fault'],
    ['', 'but cost 50 points and a star.'],
    ['🔥  Streaks', 'Finds in a row raise your multiplier up to ×5. Speed and a clean'],
    ['', 'sheet earn up to 3 stars per wing and difficulty.'],
    ['⌨  Keyboard', 'Arrow keys move the brass crosshair, Space rings a fault,'],
    ['', 'H asks for a hint, P pauses, Esc steps back, M mutes.'],
  ];
  let y = 150;
  for (const [head, body] of lines) {
    if (head) text(head, 120, y, 19, BRASS, 'left', SANS, '700');
    text(body, 330, y, 17.5, INK);
    y += 40;
  }
  button(W / 2 - 140, 596, 280, 50, '▶  Choose a Wing', () => { sfx.click(); S.screen = 'wings'; },
         { primary: true });
}

// -------------------------------------------------------------------- wings
function thumb(themeIdx, x, y, w) {
  const sc = buildScene(themeIdx, 1, 0);
  const k = w / PANEL_W;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  paintPicture(ctx, sc.theme, sc.right, 900 + themeIdx * 37);
  ctx.restore();
  return PANEL_H * k;
}
function drawWings() {
  headerBar('Choose Your Wing', 'Pick a difficulty, then a glasshouse wing');
  // difficulty tabs
  DIFFICULTIES.forEach((d, i) => {
    const x = 44 + i * 252;
    const active = S.diffIdx === i;
    buttons.push({ x, y: 100, w: 238, h: 58, fn: () => { S.diffIdx = i; sfx.click(); } });
    rr(ctx, x, 100, 238, 58, 12);
    ctx.fillStyle = active ? BRASS : CARD; ctx.fill();
    ctx.strokeStyle = active ? BRASS_D : 'rgba(216,178,106,.5)'; ctx.lineWidth = active ? 2.6 : 1.6; ctx.stroke();
    text(d.name, x + 119, 121, 18, active ? '#3a2c14' : INK, 'center', SANS, '700');
    text(d.blurb + ' · ' + d.hints + ' hints', x + 119, 144, 13.5, active ? '#5a4632' : DIM, 'center');
  });
  // wing cards 4 x 2
  THEMES.forEach((theme, i) => {
    const col = i % 4, row = (i / 4) | 0;
    const x = 44 + col * 304, y = 178 + row * 238, w = 288, h = 222;
    const hot = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
    buttons.push({ x, y, w, h, fn: () => { sfx.click(); startGame(i, S.diffIdx, (Math.random() * 3) | 0); } });
    rr(ctx, x, y, w, h, 14);
    ctx.fillStyle = hot ? '#2c4636' : CARD; ctx.fill();
    ctx.strokeStyle = hot ? BRASS : 'rgba(216,178,106,.4)'; ctx.lineWidth = hot ? 2.6 : 1.6; ctx.stroke();
    thumb(i, x + 34, y + 10, w - 68);
    text(theme.name, x + 16, y + 190, 17.5, INK, 'left', FONT, '700');
    drawStars(x + w - 84, y + 190, starsOf(i, S.diffIdx), 10, 24);
    text(theme.sub, x + 16, y + 211, 13.5, DIM);
    if (hot) S.hover = true;
  });
}

// --------------------------------------------------------------- collection
function drawCollection() {
  headerBar('The Collection', 'Every wing you have cleared, and the badges on the wall');
  THEMES.forEach((theme, i) => {
    const col = i % 4, row = (i / 4) | 0;
    const x = 44 + col * 304, y = 104 + row * 190, w = 288, h = 182;
    const best = Math.max(...DIFFICULTIES.map((_, d) => starsOf(i, d)));
    rr(ctx, x, y, w, h, 14);
    ctx.fillStyle = CARD; ctx.fill();
    ctx.strokeStyle = best ? 'rgba(242,193,78,.75)' : 'rgba(216,178,106,.35)';
    ctx.lineWidth = best ? 2.2 : 1.4; ctx.stroke();
    ctx.save();
    if (!best) ctx.globalAlpha = 0.55;
    thumb(i, x + 24, y + 6, w - 48);
    ctx.restore();
    // name band across the foot of the picture
    ctx.fillStyle = 'rgba(16,26,20,.88)';
    rr(ctx, x + 24, y + h - 36, w - 48, 30, 8); ctx.fill();
    text(theme.name, x + 36, y + h - 21, 15.5, INK, 'left', FONT, '700');
    drawStars(x + w - 96, y + h - 21, best, 9, 21);
  });
  // achievement wall
  const ay = 498;
  text('Achievement Wall', 44, ay + 4, 21, BRASS, 'left', FONT, '700');
  text(Object.keys(save.ach).length + ' / ' + ACHIEVEMENTS.length + ' badges · ★ ' + totalStars() + ' stars total',
       W - 44, ay + 4, 15, DIM, 'right');
  ACHIEVEMENTS.forEach((a, i) => {
    const x = 44 + i * 100.5, y = ay + 30, got = !!save.ach[a.id];
    rr(ctx, x, y, 92, 104, 12);
    ctx.fillStyle = got ? '#33503e' : 'rgba(28,43,35,.75)'; ctx.fill();
    ctx.strokeStyle = got ? '#f2c14e' : 'rgba(216,178,106,.3)'; ctx.lineWidth = got ? 2.2 : 1.3; ctx.stroke();
    ctx.save(); if (!got) ctx.globalAlpha = 0.32;
    paintIcon(ctx, a.icon, x + 46, y + 40, 21, got ? BRASS : '#9a8a68', got ? '#7fe8a8' : '#6a5f48');
    ctx.restore();
    // badge name, wrapped to two short lines
    const words = a.name.split(' ');
    const mid = Math.ceil(words.length / 2);
    text(words.slice(0, mid).join(' '), x + 46, y + 76, 12.5, got ? INK : DIM, 'center', SANS, '600');
    text(words.slice(mid).join(' ') || ' ', x + 46, y + 92, 12.5, got ? INK : DIM, 'center', SANS, '600');
  });
}

// ----------------------------------------------------------------- settings
function drawSettings() {
  headerBar('Settings', 'Oil the hinges to your liking');
  const rows = [
    ['Sound', isMuted() ? 'Muted' : 'On', () => {
      setMuted(!isMuted()); save.muted = isMuted(); persist(); sfx.click();
    }],
    ['Screen shake on mistakes', save.shake ? 'On' : 'Off', () => { save.shake = !save.shake; persist(); sfx.click(); }],
    ['High-contrast fault rings', save.contrast ? 'On' : 'Off', () => { save.contrast = !save.contrast; persist(); sfx.click(); }],
  ];
  rows.forEach(([label, value, fn], i) => {
    const y = 170 + i * 92;
    rr(ctx, 340, y, 600, 72, 14);
    ctx.fillStyle = CARD; ctx.fill();
    ctx.strokeStyle = 'rgba(216,178,106,.4)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(label, 376, y + 36, 19, INK, 'left', SANS, '600');
    button(760, y + 14, 144, 44, value, fn, { primary: value === 'On' });
  });
  button(470, 470, 340, 52, 'Reset all progress', () => {
    save = { stars: {}, ach: {}, totalFound: 0, bestScore: 0, muted: save.muted,
             shake: save.shake, contrast: save.contrast, lastDiff: 1 };
    persist(); sfx.wrong(); toast('The album is blank again', 'Stars and badges cleared');
  });
  text('Progress is kept in this browser only. No accounts, no network.', W / 2, 576, 15, DIM, 'center');
}

// --------------------------------------------------------------------- play
function drawPlay(now) {
  const { theme, left, right, diffs } = S.scene;
  const diff = DIFFICULTIES[S.diffIdx];

  // header: wing name, the big remaining counter, score cluster, controls
  text(theme.name, 30, 34, 25, INK, 'left', FONT, '700');
  text(diff.name + ' · ' + diff.diffs + ' faults · par ' + fmtTime(diff.par), 31, 62, 14.5, DIM);

  const rem = remaining();
  pill(W / 2 - 168, 18, 336, 62, rem === 0 ? 'rgba(38,84,54,.92)' : 'rgba(16,26,20,.88)');
  paintIcon(ctx, 'gear', W / 2 - 128, 49, 17, BRASS, GOOD);
  text(rem === 0 ? 'All faults found!' : rem + (rem === 1 ? ' difference' : ' differences') + ' remaining',
       W / 2 + 16, 49, 23, rem === 0 ? GOOD : INK, 'center', SANS, '700');

  pill(852, 18, 196, 62);
  text('SCORE', 884, 36, 12, DIM, 'left', SANS, '700');
  text(S.score.toLocaleString(), 884, 60, 24, INK, 'left', SANS, '700');
  text('⏱ ' + fmtTime(S.elapsed), 978, 60, 19, S.elapsed > diff.par ? '#f2a65a' : INK, 'left', SANS, '600');
  if (S.streak >= 2) {
    text('🔥 ×' + comboMult() + ' · ' + S.streak + ' streak', 972, 36, 13.5, '#f2a65a', 'left', SANS, '700');
  } else {
    text('best streak ' + S.bestStreak, 978, 36, 13.5, DIM);
  }
  button(1062, 18, 88, 62, '💡 ' + S.hintsLeft, useHint, { size: 19 });
  button(1160, 18, 44, 62, S.paused ? '▶' : '❚❚', togglePause, { size: 17 });
  button(1212, 18, 44, 62, isMuted() ? '🔇' : '🔊', toggleMute, { size: 17 });

  // the two pictures, with a brass divider gear between them
  let shX = 0, shY = 0;
  if (now < S.shakeUntil) {
    const k = (S.shakeUntil - now) / 260;
    shX = Math.sin(now / 16) * 6 * k; shY = Math.cos(now / 21) * 4 * k;
  }
  ctx.save(); ctx.translate(shX, shY);
  for (const [objs, ox, seed] of [[left, LEFT_X, 555], [right, RIGHT_X, 555]]) {
    ctx.save(); ctx.translate(ox, PANEL_Y);
    paintPicture(ctx, theme, objs, seed + S.themeIdx * 37);
    ctx.restore();
  }
  text('ORIGINAL', LEFT_X + PANEL_W / 2, PANEL_Y - 14, 13, DIM, 'center', SANS, '700');
  text('WOUND COPY', RIGHT_X + PANEL_W / 2, PANEL_Y - 14, 13, '#f2a65a', 'center', SANS, '700');
  ctx.save();
  ctx.translate(W / 2, PANEL_Y + PANEL_H / 2);
  ctx.rotate(now / 2400);
  paintObject(ctx, { kind: 'gear', x: 0, y: 0, s: 21, rot: 0, flip: 1, c: BRASS, c2: '#7fe8a8', v: 1, seed: 3 });
  ctx.restore();

  // found rings on both pictures, gently breathing
  const pulse = 1 + Math.sin(now / 280) * 0.05;
  for (const d of diffs) {
    if (!d.found) continue;
    for (const ox of [LEFT_X, RIGHT_X]) {
      const x = ox + d.x, y = PANEL_Y + d.y, r = Math.max(24, d.r * 0.82) * pulse;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = save.contrast ? '#00ff9d' : GOOD;
      ctx.lineWidth = save.contrast ? 5 : 3.6; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r + 4.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(20,40,28,.65)'; ctx.lineWidth = 2; ctx.stroke();
      // a tick badge at the ring's shoulder
      circle(ctx, x + r * 0.72, y - r * 0.72, 10, GOOD);
      text('✓', x + r * 0.72, y - r * 0.71, 13, '#14301e', 'center', SANS, '700');
    }
  }
  // hint chime: expanding golden rings around one unfound fault
  if (S.hintDiff && now < S.hintUntil && !S.hintDiff.found) {
    const d = S.hintDiff;
    for (const ox of [LEFT_X, RIGHT_X]) {
      const x = ox + d.x, y = PANEL_Y + d.y;
      for (let i = 0; i < 3; i++) {
        const t = ((now / 620) + i / 3) % 1;
        ctx.beginPath(); ctx.arc(x, y, 14 + t * 58, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(242,193,78,' + (0.95 * (1 - t)).toFixed(3) + ')';
        ctx.lineWidth = 4 - t * 2; ctx.stroke();
      }
      text('💡', x, y - 52 - Math.sin(now / 200) * 4, 24, '#f2c14e', 'center');
    }
  }
  // wrong-click cross
  if (S.wrongMark && now < S.wrongMark.until) {
    const { x, y } = S.wrongMark, r = 15;
    ctx.strokeStyle = BAD; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r);
    ctx.stroke();
  }
  // keyboard crosshair, mirrored on both pictures
  if (S.cross.on && !S.won) {
    for (const ox of [LEFT_X, RIGHT_X]) {
      const x = ox + S.cross.x, y = PANEL_Y + S.cross.y;
      ctx.strokeStyle = BRASS; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      for (const [dx, dy] of [[-27, 0], [27, 0], [0, -27], [0, 27]]) {
        ctx.moveTo(x + dx * 0.72, y + dy * 0.72); ctx.lineTo(x + dx, y + dy);
      }
      ctx.stroke();
      circle(ctx, x, y, 2.6, BRASS);
    }
  }
  ctx.restore();

  // footer: progress pips, message, controls reminder
  const fy = PANEL_Y + PANEL_H + 40;
  diffs.forEach((d, i) => {
    const x = 44 + i * 34;
    circle(ctx, x, fy, 12, d.found ? GOOD : 'rgba(243,233,210,.14)');
    ctx.beginPath(); ctx.arc(x, fy, 12, 0, Math.PI * 2);
    ctx.strokeStyle = d.found ? GOOD : 'rgba(216,178,106,.55)'; ctx.lineWidth = 1.8; ctx.stroke();
    text(d.found ? '✓' : String(i + 1), x, fy + 0.5, 12.5, d.found ? '#14301e' : DIM, 'center', SANS, '700');
  });
  text(S.found + ' / ' + diffs.length + ' found', 52 + diffs.length * 34, fy, 16, INK, 'left', SANS, '600');
  if (now < S.messageUntil && !S.won && !S.paused)
    text(S.message, W / 2 + 90, fy, 16.5, '#f2d492', 'center', FONT, 'italic');
  text('H hint · P pause · Esc menu', W - 30, fy, 14, DIM, 'right');

  if (S.paused) drawPause();
  if (S.won) drawWin(now);
}

function overlayPanel(w, h) {
  ctx.fillStyle = 'rgba(10,16,12,.66)'; ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = '#22382b'; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.4; ctx.stroke();
  return { x, y };
}
function drawPause() {
  const { x, y } = overlayPanel(440, 380);
  paintIcon(ctx, 'clock', W / 2, y + 66, 30, BRASS, GOOD);
  text('The gears rest', W / 2, y + 128, 32, INK, 'center', FONT, '700');
  text(S.scene.theme.name + ' · ' + remaining() + ' differences remaining', W / 2, y + 162, 16, DIM, 'center');
  button(x + 70, y + 192, 300, 52, '▶  Keep Looking', togglePause, { primary: true });
  button(x + 70, y + 256, 300, 48, '↻  Restart Wing', () => { sfx.click(); startGame(S.themeIdx, S.diffIdx, S.round); });
  button(x + 70, y + 312, 300, 48, '←  Back to Wings', () => { sfx.page(); S.screen = 'wings'; S.paused = false; });
}
function drawWin(now) {
  const { x, y } = overlayPanel(560, 470);
  const t = Math.min(1, (now - S.winAt) / 500);
  text('Wing Cleared!', W / 2, y + 58, 40, INK, 'center', FONT, '700');
  text(S.scene.theme.name + ' · ' + DIFFICULTIES[S.diffIdx].name, W / 2, y + 94, 17, DIM, 'center');
  // stars pop in one by one
  for (let i = 0; i < 3; i++) {
    const local = Math.max(0, Math.min(1, t * 2.2 - i * 0.45));
    const r = (i === 1 ? 40 : 31) * (0.4 + 0.6 * local);
    if (i < S.winStars && local > 0.55 && !S['starSfx' + i]) { S['starSfx' + i] = true; sfx.star(i); }
    star(ctx, W / 2 + (i - 1) * 92, y + 152, r, i < S.winStars ? '#f2c14e' : 'rgba(243,233,210,.2)');
  }
  const rows = [
    ['Time', fmtTime(S.elapsed) + '  (par ' + fmtTime(DIFFICULTIES[S.diffIdx].par) + ')'],
    ['Mistakes', String(S.mistakes)],
    ['Hints used', String(S.hintsUsed)],
    ['Best streak', '🔥 ' + S.bestStreak],
    ['Time bonus', '+' + S.timeBonus],
    ['Score', S.score.toLocaleString()],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 212 + i * 30;
    text(k, x + 120, ry, 16.5, DIM);
    text(v, x + 440, ry, 16.5, i === 5 ? '#f2c14e' : INK, 'right', SANS, '700');
  });
  const next = (S.themeIdx + 1) % THEMES.length;
  button(x + 40, y + 402, 228, 50, '▶  Next: ' + THEMES[next].name.replace(/^The /, ''), () => {
    sfx.click(); startGame(next, S.diffIdx, (Math.random() * 3) | 0);
  }, { primary: true, size: 15.5 });
  button(x + 282, y + 402, 118, 50, '↻ Replay', () => { sfx.click(); startGame(S.themeIdx, S.diffIdx, S.round + 1); });
  button(x + 414, y + 402, 106, 50, 'Wings', () => { sfx.page(); S.screen = 'wings'; });
}
function togglePause() {
  if (S.screen !== 'play' || S.won) return;
  S.paused = !S.paused; sfx.click();
  say(S.paused ? 'Paused.' : 'Resumed. ' + remaining() + ' remaining.');
}
function toggleMute() {
  setMuted(!isMuted()); save.muted = isMuted(); persist();
  if (!isMuted()) sfx.click();
}

// -------------------------------------------------------------------- input
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('pointermove', e => { S.mouse = toLogical(e); });
canvas.addEventListener('pointerdown', e => {
  unlockAudio();
  const p = toLogical(e); S.mouse = p;
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.fn(); return; }
  }
  if (S.screen === 'play' && !S.paused && !S.won) {
    for (const [side, ox] of [['left', LEFT_X], ['right', RIGHT_X]]) {
      if (p.x >= ox && p.x <= ox + PANEL_W && p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
        S.cross.x = p.x - ox; S.cross.y = p.y - PANEL_Y;
        guess(p.x - ox, p.y - PANEL_Y, side);
        return;
      }
    }
  }
});
window.addEventListener('keydown', e => {
  unlockAudio();
  const k = e.key;
  if (k === 'm' || k === 'M') { toggleMute(); return; }
  if (S.screen === 'play') {
    const step = e.shiftKey ? 42 : 17;
    if (k.startsWith('Arrow')) {
      S.cross.on = true;
      if (k === 'ArrowLeft') S.cross.x = Math.max(8, S.cross.x - step);
      if (k === 'ArrowRight') S.cross.x = Math.min(PANEL_W - 8, S.cross.x + step);
      if (k === 'ArrowUp') S.cross.y = Math.max(8, S.cross.y - step);
      if (k === 'ArrowDown') S.cross.y = Math.min(PANEL_H - 8, S.cross.y + step);
      e.preventDefault();
    } else if (k === ' ' || k === 'Enter') {
      S.cross.on = true; guess(S.cross.x, S.cross.y, 'right'); e.preventDefault();
    } else if (k === 'h' || k === 'H') useHint();
    else if (k === 'p' || k === 'P') togglePause();
    else if (k === 'Escape') {
      if (S.paused) togglePause();
      else { S.screen = 'wings'; sfx.page(); }
    }
  } else if (k === 'Escape') S.screen = 'menu';
  else if (k === 'Enter' && S.screen === 'menu') S.screen = 'wings';
});

function fitCanvas() {
  const k = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = Math.floor(W * k) + 'px';
  canvas.style.height = Math.floor(H * k) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// --------------------------------------------------------------------- loop
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (S.screen === 'play' && S.playing && !S.paused && !S.won) {
    S.elapsed += dt;
    ambience(now);
  }
  buttons = []; S.hover = false;
  backdrop();
  if (S.screen === 'menu') drawMenu(now);
  else if (S.screen === 'wings') drawWings();
  else if (S.screen === 'collection') drawCollection();
  else if (S.screen === 'settings') drawSettings();
  else if (S.screen === 'help') drawHelp();
  else if (S.screen === 'play') drawPlay(now);

  // particles + floating score text ride above every screen
  S.particles = S.particles.filter(p => (p.life += dt) < p.ttl);
  for (const p of S.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 0.985;
    ctx.globalAlpha = 1 - p.life / p.ttl;
    circle(ctx, p.x, p.y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  S.floaters = S.floaters.filter(f => (f.life += dt) < f.ttl);
  for (const f of S.floaters) {
    ctx.globalAlpha = 1 - (f.life / f.ttl) ** 2;
    text(f.text, f.x, f.y - f.life * 46, 21, f.color, 'center', SANS, '700');
  }
  ctx.globalAlpha = 1;

  // badge toasts slide in at the top-right
  S.toasts = S.toasts.filter(t => now < t.until);
  S.toasts.forEach((t, i) => {
    const x = W - 356, y = 92 + i * 76;
    rr(ctx, x, y, 330, 64, 14);
    ctx.fillStyle = 'rgba(34,56,43,.96)'; ctx.fill();
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2; ctx.stroke();
    paintIcon(ctx, 'gear', x + 34, y + 32, 17, '#f2c14e', GOOD);
    text(t.title, x + 64, y + 22, 15.5, INK, 'left', SANS, '700');
    text(t.sub, x + 64, y + 44, 13.5, DIM);
  });

  canvas.style.cursor = S.hover ? 'pointer' : (S.screen === 'play' ? 'crosshair' : 'default');
  requestAnimationFrame(frame);
}

// ------------------------------------------------- screenshot / demo presets
// ?shot=1..4 stages the exact moments used for the entry screenshots, and
// ?screen=wings|collection|settings|help jumps straight to a screen.
// These only arrange state; normal play is untouched.
function applyPresets() {
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot');
  const stage = (theme, diff, foundCount, extra = {}) => {
    startGame(theme, diff, 0);
    S.scene.diffs.slice(0, foundCount).forEach(d => { d.found = true; });
    S.found = foundCount;
    Object.assign(S, extra);
    S.playing = false; // freeze the clock for a crisp capture
  };
  if (shot === '1') {
    stage(0, 1, 5, { score: 1450, streak: 4, bestStreak: 5, elapsed: 68, hintsLeft: 2, hintsUsed: 1, mistakes: 1 });
    setMessage('Well spotted  ·  3 to go', 600000);
  } else if (shot === '2') {
    stage(1, 2, 3, { score: 820, streak: 2, bestStreak: 3, elapsed: 97, hintsLeft: 2, hintsUsed: 1, mistakes: 0 });
    S.hintDiff = S.scene.diffs.find(d => !d.found);
    S.hintUntil = performance.now() + 600000;
    setMessage('A chime rings near one fault… (−50)', 600000);
  } else if (shot === '3') {
    // a well-travelled album: stars on every wing, most badges earned
    THEMES.forEach((_, i) => { save.stars[starKey(i, 1)] = [3, 3, 2, 3, 2, 3, 2, 3][i]; });
    ACHIEVEMENTS.slice(0, 9).forEach(a => { save.ach[a.id] = 1; });
    save.totalFound = 132; save.bestScore = 4860;
    S.screen = 'collection';
  } else if (shot === '4') {
    stage(7, 3, 15, { score: 3940, streak: 9, bestStreak: 11, elapsed: 173,
                      hintsLeft: 2, hintsUsed: 0, mistakes: 1, timeBonus: 420, winStars: 3 });
    S.won = true; S.winAt = performance.now() - 2400;
    S.starSfx0 = S.starSfx1 = S.starSfx2 = true;
  } else if (q.get('screen')) {
    const scr = q.get('screen');
    if (['menu', 'wings', 'collection', 'settings', 'help'].includes(scr)) S.screen = scr;
    if (scr === 'play') startGame(Number(q.get('theme') || 0), Number(q.get('diff') || 1), 0);
  }
}
applyPresets();
requestAnimationFrame(frame);
