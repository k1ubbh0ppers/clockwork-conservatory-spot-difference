// Clockwork Conservatory — the eight glasshouse wings and the procedural
// scene generator. A scene is a list of painted objects; the right-hand
// picture is the same list with a handful of clockwork "faults" wound into
// it (a gear repainted, a fern spirited away, a clock nudged...). Every
// fault remembers where it lives so clicks can be judged fairly.

// Deterministic RNG so a scene+difficulty always deals the same pair of
// pictures — fair for star-chasing, and screenshots are reproducible.
export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (rng, arr) => arr[(rng() * arr.length) | 0];
export const range = (rng, lo, hi) => lo + rng() * (hi - lo);

// Panel coordinate space every scene is composed in.
export const PANEL_W = 596, PANEL_H = 452;

export const DIFFICULTIES = [
  { id: 'seedling',   name: 'Seedling',       diffs: 5,  hints: 4, par: 75,  blurb: '5 faults · gentle' },
  { id: 'gardener',   name: 'Gardener',       diffs: 8,  hints: 3, par: 120, blurb: '8 faults · classic' },
  { id: 'horologist', name: 'Horologist',     diffs: 12, hints: 3, par: 180, blurb: '12 faults · keen eyes' },
  { id: 'master',     name: 'Master Winder',  diffs: 15, hints: 2, par: 240, blurb: '15 faults · merciless' },
];

// Each wing: its own light, palette, shelf dressing and signature props.
// `kinds` is a weighted menu the generator draws objects from.
export const THEMES = [
  {
    id: 'fern-dome', name: 'The Fern Dome', sub: 'Brass ribs, emerald shade',
    sky: ['#bfe3c8', '#5f9e72'], far: '#3d6b4c', floor: '#5a4632', shelf: '#7a5a38',
    accent: '#d8b26a', glow: '#fff3c4', backdrop: 'dome',
    kinds: ['fern', 'fern', 'fern', 'gear', 'pot', 'snail', 'lamp', 'butterfly', 'key', 'fern', 'clock', 'can'],
    colors: ['#2e7d4f', '#43a35f', '#1f5c3a', '#7fb069', '#d8b26a', '#b87333'],
  },
  {
    id: 'orchid-clocktower', name: 'Orchid Clocktower', sub: 'Petals keeping time',
    sky: ['#f6d9e8', '#c98bb8'], far: '#8a5a86', floor: '#4c3a4a', shelf: '#6e4a5e',
    accent: '#f2c14e', glow: '#ffe9f4', backdrop: 'tower',
    kinds: ['orchid', 'orchid', 'clock', 'gear', 'butterfly', 'pot', 'lamp', 'orchid', 'key', 'flower', 'teapot', 'gear'],
    colors: ['#e56aa0', '#f2a7c3', '#b83a72', '#f6e3ee', '#f2c14e', '#7a4a8a'],
  },
  {
    id: 'desert-glasshouse', name: 'Desert Glasshouse', sub: 'Sun trapped in glass',
    sky: ['#ffe3ae', '#e89a5a'], far: '#b06a3c', floor: '#8a5a34', shelf: '#9c6b3f',
    accent: '#c0392b', glow: '#fff6d8', backdrop: 'dunes',
    kinds: ['cactus', 'cactus', 'cactus', 'gear', 'pot', 'crystal', 'lamp', 'snail', 'flower', 'key', 'cactus', 'clock'],
    colors: ['#4a7c59', '#6aa84f', '#2f5d3a', '#e8b04b', '#c0392b', '#d97b4f'],
  },
  {
    id: 'lotus-atrium', name: 'The Lotus Atrium', sub: 'Still water, ticking reeds',
    sky: ['#c4e8e2', '#6fb3ac'], far: '#3f7d78', floor: '#33544e', shelf: '#4a6e5e',
    accent: '#e58bb1', glow: '#eafff8', backdrop: 'pond',
    kinds: ['lily', 'lily', 'flower', 'fern', 'butterfly', 'lamp', 'pot', 'gear', 'snail', 'lily', 'teapot', 'key'],
    colors: ['#3a9a6b', '#e58bb1', '#f6c6da', '#2f7d5c', '#f2c14e', '#7fc8bc'],
  },
  {
    id: 'mushroom-grotto', name: 'Mushroom Grotto', sub: 'Glow-caps and damp gears',
    sky: ['#3a4a7a', '#1d2748'], far: '#141c36', floor: '#2c2a3e', shelf: '#453f5e',
    accent: '#7fe8d8', glow: '#c8fff2', backdrop: 'cave',
    kinds: ['mushroom', 'mushroom', 'mushroom', 'crystal', 'gear', 'lamp', 'snail', 'fern', 'key', 'mushroom', 'clock', 'pot'],
    colors: ['#e05555', '#f2a65a', '#7fe8d8', '#b88ae0', '#f6e3c8', '#5ac8a8'],
  },
  {
    id: 'vine-library', name: 'The Vine Library', sub: 'Where the ivy reads',
    sky: ['#e8dcc0', '#b89a6a'], far: '#7a6242', floor: '#4e3a26', shelf: '#6b4a2e',
    accent: '#8a3324', glow: '#fff2d0', backdrop: 'shelves',
    kinds: ['book', 'book', 'book', 'fern', 'lamp', 'clock', 'teapot', 'gear', 'pot', 'key', 'book', 'butterfly'],
    colors: ['#8a3324', '#2e5a6b', '#4a6b3a', '#b8862e', '#6b3a5e', '#d8c9a3'],
  },
  {
    id: 'cedar-winterhouse', name: 'Cedar Winterhouse', sub: 'Frost on the inside',
    sky: ['#dceef8', '#9ac4de'], far: '#5e86a3', floor: '#5a4a3a', shelf: '#7a5c40',
    accent: '#c0392b', glow: '#ffffff', backdrop: 'snow',
    kinds: ['pine', 'pine', 'pine', 'lamp', 'gear', 'pot', 'clock', 'flower', 'key', 'pine', 'teapot', 'crystal'],
    colors: ['#2f6b4f', '#3f8a63', '#e8f2f8', '#c0392b', '#d8b26a', '#7aa8c4'],
  },
  {
    id: 'starlight-orangery', name: 'Starlight Orangery', sub: 'Citrus under constellations',
    sky: ['#2a3566', '#141b3d'], far: '#0e1430', floor: '#33304a', shelf: '#54486e',
    accent: '#f2a541', glow: '#ffe9b8', backdrop: 'stars',
    kinds: ['flower', 'flower', 'gear', 'clock', 'lamp', 'butterfly', 'crystal', 'pot', 'key', 'fern', 'flower', 'teapot'],
    colors: ['#f2a541', '#e56a3a', '#f6d87c', '#7fb069', '#b8c8f0', '#e58bb1'],
  },
];

const BIG = new Set(['clock', 'gear', 'pine', 'cactus', 'mushroom']);
const HANGING = new Set(['lamp', 'butterfly', 'key']);

// Compose one wing: three shelf rows plus a floor row and a hanging rail,
// objects jittered inside their slots so no two visits look stamped out.
function compose(theme, rng) {
  const objs = [];
  const rows = [
    { y: 118, n: 6, hang: true },
    { y: 212, n: 7, hang: false },
    { y: 306, n: 7, hang: false },
    { y: 402, n: 6, hang: false },
  ];
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      if (rng() < 0.12) continue; // breathing room
      let kind = pick(rng, theme.kinds);
      if (row.hang && !HANGING.has(kind) && rng() < 0.75) kind = pick(rng, ['lamp', 'butterfly', 'key', 'gear']);
      if (!row.hang && kind === 'butterfly' && rng() < 0.6) kind = pick(rng, theme.kinds);
      const slotW = PANEL_W / row.n;
      objs.push({
        kind,
        x: slotW * (i + 0.5) + range(rng, -16, 16),
        y: row.y + range(rng, -7, 7),
        s: (BIG.has(kind) ? range(rng, 30, 40) : range(rng, 24, 34)),
        rot: range(rng, -0.14, 0.14),
        flip: rng() < 0.5 ? 1 : -1,
        c: pick(rng, theme.colors),
        c2: pick(rng, theme.colors),
        v: (rng() * 4) | 0,          // variant: petals, teeth, spots...
        seed: (rng() * 1e9) | 0,
      });
    }
  }
  return objs;
}

const MUTATIONS = ['vanish', 'recolor', 'nudge', 'resize', 'flip', 'swap', 'appear', 'recolor2'];

// Build a playable pair. Returns { left, right, diffs } where each diff is
// { x, y, r, kind, label } in panel coordinates (judged on either picture).
export function buildScene(themeIdx, diffIdx, round = 0) {
  const theme = THEMES[themeIdx];
  const diff = DIFFICULTIES[diffIdx];
  const rng = mulberry(0xC10C + themeIdx * 7919 + diffIdx * 104729 + round * 1299709);
  const left = compose(theme, rng);
  const right = left.map(o => ({ ...o }));

  // Choose fault sites spread across the picture so they never overlap.
  const order = left.map((_, i) => i).sort(() => rng() - 0.5);
  const chosen = [];
  for (const idx of order) {
    if (chosen.length >= diff.diffs) break;
    const o = left[idx];
    if (chosen.some(c => Math.hypot(left[c].x - o.x, left[c].y - o.y) < 92)) continue;
    chosen.push(idx);
  }
  for (const idx of order) { // top up if the spread rule starved us
    if (chosen.length >= diff.diffs) break;
    if (!chosen.includes(idx)) chosen.push(idx);
  }

  const diffs = [];
  chosen.forEach((idx, k) => {
    const src = left[idx], dst = right[idx];
    let mut = MUTATIONS[(rng() * MUTATIONS.length) | 0];
    if (mut === 'flip' && ['gear', 'clock', 'pot', 'crystal'].includes(src.kind)) mut = 'recolor';
    if (mut === 'appear') mut = 'vanish'; // handled below as its own site
    const d = { x: src.x, y: src.y, r: Math.max(30, src.s * 0.95), kind: mut, found: false };
    switch (mut) {
      case 'vanish': dst.gone = true; d.label = 'something vanished'; break;
      case 'recolor': {
        let c = pick(rng, theme.colors);
        if (c === src.c) c = theme.accent;
        dst.c = c; d.label = 'a colour changed'; break;
      }
      case 'recolor2': dst.c2 = dst.c2 === theme.accent ? '#ffffff' : theme.accent; d.label = 'an accent changed'; break;
      case 'nudge': {
        const dx = (rng() < 0.5 ? -1 : 1) * range(rng, 20, 30);
        const dy = range(rng, -12, 12);
        dst.x += dx; dst.y += dy;
        d.x = src.x + dx / 2; d.y = src.y + dy / 2; d.r = Math.max(36, src.s);
        d.label = 'something moved'; break;
      }
      case 'resize': dst.s = src.s * (rng() < 0.5 ? 0.62 : 1.45); d.label = 'a size changed'; break;
      case 'flip': dst.flip = -src.flip; dst.rot = -src.rot + 0.35; d.label = 'something flipped'; break;
      case 'swap': {
        const pool = theme.kinds.filter(kk => kk !== src.kind);
        dst.kind = pick(rng, pool); d.label = 'something was swapped'; break;
      }
    }
    diffs.push(d);
    void k;
  });

  // One "appear" fault on the harder settings: a new object materialises
  // in the right picture only, in a gap the spread rule left empty.
  if (diff.diffs >= 8 && diffs.length >= 2) {
    const last = diffs[diffs.length - 1];
    const host = left[chosen[chosen.length - 1]];
    right[chosen[chosen.length - 1]] = { ...host }; // undo its mutation
    let spot = null;
    for (let tries = 0; tries < 60 && !spot; tries++) {
      const x = range(rng, 50, PANEL_W - 50), y = pick(rng, [118, 212, 306, 402]) + range(rng, -6, 6);
      if (left.some(o => Math.hypot(o.x - x, o.y - y) < 62)) continue;
      if (diffs.some(d => d !== last && Math.hypot(d.x - x, d.y - y) < 92)) continue;
      spot = { x, y };
    }
    if (spot) {
      const kind = pick(rng, theme.kinds);
      right.push({ kind, x: spot.x, y: spot.y, s: range(rng, 26, 34), rot: range(rng, -0.1, 0.1),
                   flip: rng() < 0.5 ? 1 : -1, c: pick(rng, theme.colors), c2: pick(rng, theme.colors),
                   v: (rng() * 4) | 0, seed: (rng() * 1e9) | 0 });
      last.x = spot.x; last.y = spot.y; last.r = 34; last.kind = 'appear';
      last.label = 'something appeared';
    }
  }
  return { theme, left, right, diffs };
}

// The twelve badges on the achievement wall.
export const ACHIEVEMENTS = [
  { id: 'first-fault', icon: 'gear',      name: 'First Fault',      desc: 'Find your first difference' },
  { id: 'sharp-eyes',  icon: 'butterfly', name: 'Sharp Eyes',       desc: 'Clear a wing with no mistakes' },
  { id: 'no-hints',    icon: 'key',       name: 'No Hints Needed',  desc: 'Clear a wing without a hint' },
  { id: 'streak-5',    icon: 'lamp',      name: 'On a Roll',        desc: 'Chain 5 finds in a row' },
  { id: 'streak-10',   icon: 'crystal',   name: 'Unstoppable',      desc: 'Chain 10 finds in a row' },
  { id: 'speedster',   icon: 'clock',     name: 'Against the Clock',desc: 'Clear Seedling under 45 seconds' },
  { id: 'three-stars', icon: 'flower',    name: 'Gilded',           desc: 'Earn a 3-star clear' },
  { id: 'all-wings',   icon: 'fern',      name: 'Grand Tour',       desc: 'Clear all 8 wings' },
  { id: 'master',      icon: 'mushroom',  name: 'Master Winder',    desc: 'Clear any wing on Master Winder' },
  { id: 'collector',   icon: 'book',      name: 'Collector',        desc: 'Earn 16 stars in total' },
  { id: 'century',     icon: 'snail',     name: 'Century',          desc: 'Find 100 differences in total' },
  { id: 'night-owl',   icon: 'teapot',    name: 'Night Owl',        desc: 'Clear the Starlight Orangery' },
];
