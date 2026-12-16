// Clockwork Conservatory — all artwork is painted with Canvas 2D paths.
// Backdrops, brasswork and every plant/prop are drawn from code; there are
// no image files in the game at all.

import { mulberry, PANEL_W, PANEL_H } from './scenes.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function shade(hex, f) { // lighten (f>1) or darken (f<1) a #rrggbb colour
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

// ---------------------------------------------------------------- backdrop
export function paintBackdrop(ctx, theme, seedKey) {
  const rng = mulberry(seedKey);
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, theme.sky[0]); g.addColorStop(1, theme.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // distant scenery per wing
  ctx.fillStyle = theme.far;
  if (theme.backdrop === 'dunes') {
    circle(ctx, 492, 74, 34, theme.glow);
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.moveTo(0, 250);
    for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 250 - Math.sin(x * 0.012 + 1) * 42);
    ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (theme.backdrop === 'stars' || theme.backdrop === 'cave') {
    for (let i = 0; i < 90; i++) {
      const x = rng() * PANEL_W, y = rng() * 300, r = rng() * 1.8 + 0.4;
      ctx.globalAlpha = 0.35 + rng() * 0.65;
      circle(ctx, x, y, r, theme.backdrop === 'stars' ? '#ffffff' : theme.accent);
    }
    ctx.globalAlpha = 1;
    if (theme.backdrop === 'stars') { // crescent moon + constellation lines
      circle(ctx, 508, 66, 26, '#f6ecd0'); circle(ctx, 520, 58, 22, theme.sky[0]);
      const pts = [[70, 60], [130, 96], [196, 58], [258, 104], [330, 70]];
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      pts.forEach(([x, y]) => circle(ctx, x, y, 3, '#ffffff'));
    } else { // stalactites
      for (let i = 0; i < 9; i++) {
        const x = 30 + i * 66 + rng() * 20, len = 44 + rng() * 70;
        ctx.beginPath(); ctx.moveTo(x - 13, 0); ctx.lineTo(x + 13, 0); ctx.lineTo(x, len); ctx.fill();
      }
    }
  } else if (theme.backdrop === 'pond') {
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 7; i++) ellipse(ctx, 60 + i * 82 + rng() * 30, 356 + rng() * 66, 44, 9, 0, '#ffffff');
    ctx.globalAlpha = 1;
    circle(ctx, 96, 70, 28, theme.glow);
  } else if (theme.backdrop === 'snow') {
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.moveTo(0, 268);
    for (let x = 0; x <= PANEL_W; x += 34) ctx.lineTo(x, 268 - Math.abs(Math.sin(x * 0.02)) * 74);
    ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 70; i++) circle(ctx, rng() * PANEL_W, rng() * PANEL_H, rng() * 2.2 + 0.6, 'rgba(255,255,255,.85)');
  } else if (theme.backdrop === 'tower') {
    ctx.globalAlpha = 0.5; // neighbouring rooftops through the glass
    for (let i = 0; i < 6; i++) {
      const x = i * 104, h = 120 + rng() * 90;
      ctx.fillRect(x, 330 - h, 88, h);
      ctx.beginPath(); ctx.moveTo(x - 4, 330 - h); ctx.lineTo(x + 44, 330 - h - 34); ctx.lineTo(x + 92, 330 - h); ctx.fill();
    }
    ctx.globalAlpha = 1;
    circle(ctx, 92, 66, 27, theme.glow);
  } else if (theme.backdrop === 'shelves') {
    ctx.globalAlpha = 0.35; // ghostly book spines on the far wall
    for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) {
      ctx.fillStyle = ['#8a3324', '#2e5a6b', '#4a6b3a', '#b8862e'][(rng() * 4) | 0];
      ctx.fillRect(14 + i * 22.5, 52 + row * 96, 15, 62 + rng() * 16);
    }
    ctx.globalAlpha = 1; ctx.fillStyle = theme.far;
  } else { // dome: soft hills + sun
    circle(ctx, 500, 70, 30, theme.glow);
    ctx.globalAlpha = 0.45;
    ctx.beginPath(); ctx.moveTo(0, 300);
    for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 300 - Math.sin(x * 0.014) * 46);
    ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // glasshouse ribs: arched brass mullions over everything distant
  ctx.strokeStyle = 'rgba(70,52,30,.55)'; ctx.lineWidth = 5;
  for (let i = 0; i <= 4; i++) {
    const x = 8 + i * (PANEL_W - 16) / 4;
    ctx.beginPath(); ctx.moveTo(x, PANEL_H);
    ctx.quadraticCurveTo(x + (PANEL_W / 2 - x) * 0.24, 60, PANEL_W / 2, 6);
    ctx.stroke();
  }
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(70,52,30,.4)';
  for (const y of [96, 188, 282, 372]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke(); }
  // glass sheen
  const sheen = ctx.createLinearGradient(0, 0, PANEL_W, PANEL_H);
  sheen.addColorStop(0, 'rgba(255,255,255,.16)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(255,255,255,.07)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // hanging vines from the top rail
  const vrng = mulberry(seedKey ^ 0x9e37);
  ctx.strokeStyle = 'rgba(46,90,58,.8)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    const x = 36 + i * 88 + vrng() * 30, len = 40 + vrng() * 74;
    ctx.beginPath(); ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + 12, len * 0.55, x - 6, len); ctx.stroke();
    for (let j = 1; j <= 4; j++) {
      const t = j / 4.6, lx = x + Math.sin(t * 3) * 8, ly = len * t;
      ellipse(ctx, lx + (j % 2 ? 8 : -8), ly, 9, 4.6, j % 2 ? 0.6 : -0.6, 'rgba(64,130,80,.9)');
    }
  }

  // floor + shelf planks the objects stand on
  ctx.fillStyle = theme.floor; ctx.fillRect(0, PANEL_H - 34, PANEL_W, 34);
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  for (let x = 0; x < PANEL_W; x += 56) ctx.fillRect(x, PANEL_H - 34, 3, 34);
  for (const y of [146, 240, 334]) {
    ctx.fillStyle = theme.shelf; ctx.fillRect(10, y, PANEL_W - 20, 9);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(10, y, PANEL_W - 20, 2.5);
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    for (const bx of [40, PANEL_W / 2 - 8, PANEL_W - 56]) ctx.fillRect(bx, y + 9, 12, 14);
  }
}

// ------------------------------------------------------------------- props
// Every painter draws centred on (0,0) inside a box of roughly 2*s, with
// the object's base near y=+s so shelf rows line up.
function gearPath(ctx, r, teeth) {
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU, step = TAU / teeth;
    const pts = [[a, r * 0.82], [a + step * 0.28, r * 0.82], [a + step * 0.4, r],
                 [a + step * 0.62, r], [a + step * 0.74, r * 0.82]];
    for (const [ang, rad] of pts) {
      const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
      if (i === 0 && ang === a) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  }
  ctx.closePath();
}

const PAINTERS = {
  gear(ctx, o) {
    const teeth = 8 + o.v * 2;
    gearPath(ctx, o.s, teeth);
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = shade(o.c, 0.62); ctx.lineWidth = 2.4; ctx.stroke();
    circle(ctx, 0, 0, o.s * 0.52, shade(o.c, 1.22));
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU + o.v;
      circle(ctx, Math.cos(a) * o.s * 0.34, Math.sin(a) * o.s * 0.34, o.s * 0.11, shade(o.c, 0.55));
    }
    circle(ctx, 0, 0, o.s * 0.17, o.c2);
    circle(ctx, -o.s * 0.3, -o.s * 0.42, o.s * 0.13, 'rgba(255,255,255,.5)');
  },
  clock(ctx, o) {
    circle(ctx, 0, -o.s * 0.08, o.s * 0.94, shade(o.c, 0.7));
    circle(ctx, 0, -o.s * 0.08, o.s * 0.84, '#f8efdc');
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, r1 = o.s * 0.68, r2 = o.s * (i % 3 ? 0.76 : 0.8);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, -o.s * 0.08 + Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, -o.s * 0.08 + Math.sin(a) * r2); ctx.stroke();
    }
    const ha = -Math.PI / 2 + (o.v + 2) * 0.9, ma = -Math.PI / 2 + (o.seed % 12) * 0.52;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#3a2c1e'; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(0, -o.s * 0.08);
    ctx.lineTo(Math.cos(ha) * o.s * 0.44, -o.s * 0.08 + Math.sin(ha) * o.s * 0.44); ctx.stroke();
    ctx.lineWidth = 3.2; ctx.strokeStyle = o.c2;
    ctx.beginPath(); ctx.moveTo(0, -o.s * 0.08);
    ctx.lineTo(Math.cos(ma) * o.s * 0.66, -o.s * 0.08 + Math.sin(ma) * o.s * 0.66); ctx.stroke();
    circle(ctx, 0, -o.s * 0.08, 4, '#3a2c1e');
    ctx.fillStyle = shade(o.c, 0.7); // little feet + winding key on top
    ctx.fillRect(-o.s * 0.62, o.s * 0.8, o.s * 0.3, o.s * 0.2);
    ctx.fillRect(o.s * 0.32, o.s * 0.8, o.s * 0.3, o.s * 0.2);
    circle(ctx, 0, -o.s * 1.12, o.s * 0.2, o.c2);
    ctx.fillRect(-2.4, -o.s * 1.06, 4.8, o.s * 0.16);
  },
  fern(ctx, o) {
    const rng = mulberry(o.seed);
    potBase(ctx, o);
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.34 + range2(rng, -0.06, 0.06);
      const len = o.s * (1.25 + rng() * 0.5);
      const ex = Math.cos(a) * len, ey = o.s * 0.42 + Math.sin(a) * len;
      ctx.strokeStyle = shade(o.c, 0.75 + rng() * 0.45); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, o.s * 0.45);
      ctx.quadraticCurveTo(ex * 0.45, o.s * 0.45 + (ey - o.s * 0.45) * 0.7 - 8, ex, ey); ctx.stroke();
      for (let j = 2; j <= 6; j++) {
        const t = j / 7, lx = ex * t * 0.96, ly = o.s * 0.45 + (ey - o.s * 0.45) * t;
        ellipse(ctx, lx, ly, 7.5 * (1 - t * 0.5), 3, a + 0.9, shade(o.c, 1.05));
        ellipse(ctx, lx, ly, 7.5 * (1 - t * 0.5), 3, a - 0.9, shade(o.c, 0.9));
      }
    }
  },
  orchid(ctx, o) {
    potBase(ctx, o);
    ctx.strokeStyle = '#3f7d4c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, o.s * 0.45);
    ctx.quadraticCurveTo(o.s * 0.34, -o.s * 0.3, o.s * 0.1, -o.s * 0.95); ctx.stroke();
    ellipse(ctx, -o.s * 0.34, o.s * 0.4, o.s * 0.42, o.s * 0.15, -0.5, '#3f7d4c');
    ellipse(ctx, o.s * 0.36, o.s * 0.42, o.s * 0.42, o.s * 0.15, 0.5, '#356b40');
    const blooms = 3 + o.v;
    for (let i = 0; i < blooms; i++) {
      const t = i / Math.max(1, blooms - 1);
      const bx = o.s * (0.34 - t * 0.3) + (i % 2 ? o.s * 0.3 : -o.s * 0.16);
      const by = -o.s * (0.28 + t * 0.68);
      flowerHead(ctx, bx, by, o.s * 0.34, o.c, o.c2, 5);
    }
  },
  flower(ctx, o) {
    potBase(ctx, o);
    ctx.strokeStyle = '#3f7d4c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const dx of [-0.34, 0, 0.34]) {
      ctx.beginPath(); ctx.moveTo(0, o.s * 0.45);
      ctx.quadraticCurveTo(dx * o.s * 0.7, -o.s * 0.1, dx * o.s, -o.s * 0.52); ctx.stroke();
      flowerHead(ctx, dx * o.s, -o.s * 0.66, o.s * 0.36, dx === 0 ? o.c : o.c2, '#f8efdc', 6 + o.v);
    }
    ellipse(ctx, -o.s * 0.3, o.s * 0.16, o.s * 0.3, o.s * 0.11, -0.6, '#43a35f');
    ellipse(ctx, o.s * 0.3, o.s * 0.2, o.s * 0.3, o.s * 0.11, 0.6, '#3f7d4c');
  },
  cactus(ctx, o) {
    potBase(ctx, o);
    ctx.fillStyle = o.c;
    rr(ctx, -o.s * 0.3, -o.s * 1.02, o.s * 0.6, o.s * 1.5, o.s * 0.3); ctx.fill();
    rr(ctx, -o.s * 0.78, -o.s * 0.62, o.s * 0.34, o.s * 0.72, o.s * 0.17); ctx.fill();
    rr(ctx, -o.s * 0.78, -o.s * 0.3, o.s * 0.52, o.s * 0.3, o.s * 0.15); ctx.fill();
    if (o.v % 2 === 0) {
      rr(ctx, o.s * 0.44, -o.s * 0.84, o.s * 0.34, o.s * 0.8, o.s * 0.17); ctx.fill();
      rr(ctx, o.s * 0.2, -o.s * 0.42, o.s * 0.5, o.s * 0.3, o.s * 0.15); ctx.fill();
    }
    ctx.strokeStyle = shade(o.c, 0.7); ctx.lineWidth = 2;
    for (const dx of [-0.14, 0.02, 0.18]) {
      ctx.beginPath(); ctx.moveTo(dx * o.s, -o.s * 0.94); ctx.lineTo(dx * o.s, o.s * 0.4); ctx.stroke();
    }
    const rng = mulberry(o.seed);
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 12; i++) {
      const x = range2(rng, -0.24, 0.24) * o.s, y = range2(rng, -0.9, 0.3) * o.s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 4); ctx.stroke();
    }
    flowerHead(ctx, 0, -o.s * 1.12, o.s * 0.26, o.c2, '#fff3c4', 6);
  },
  lily(ctx, o) {
    ellipse(ctx, 0, o.s * 0.52, o.s * 1.02, o.s * 0.34, 0, shade(o.c, 0.8));
    ellipse(ctx, -o.s * 0.1, o.s * 0.46, o.s * 0.92, o.s * 0.3, 0, o.c);
    ctx.fillStyle = shade(o.c, 1.18); // the pad's notch
    ctx.beginPath(); ctx.moveTo(-o.s * 0.1, o.s * 0.46);
    ctx.lineTo(o.s * 0.86, o.s * 0.3); ctx.lineTo(o.s * 0.8, o.s * 0.6); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) { // lotus petals
      const a = Math.PI + (i / 6) * Math.PI;
      ellipse(ctx, Math.cos(a) * o.s * 0.34, o.s * 0.3 + Math.sin(a) * o.s * 0.3,
              o.s * 0.3, o.s * 0.14, a + Math.PI / 2, i % 2 ? o.c2 : shade(o.c2, 1.18));
    }
    circle(ctx, 0, o.s * 0.24, o.s * 0.17, '#f2c14e');
    const rng = mulberry(o.seed);
    for (let i = 0; i < 5; i++) circle(ctx, range2(rng, -0.7, 0.7) * o.s, o.s * 0.5 + range2(rng, -4, 6), 2.6, 'rgba(255,255,255,.8)');
  },
  mushroom(ctx, o) {
    ctx.fillStyle = '#f0e2c8';
    rr(ctx, -o.s * 0.26, -o.s * 0.16, o.s * 0.52, o.s * 0.92, o.s * 0.2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    rr(ctx, o.s * 0.05, -o.s * 0.16, o.s * 0.21, o.s * 0.92, o.s * 0.1); ctx.fill();
    ctx.beginPath(); // cap
    ctx.arc(0, -o.s * 0.1, o.s * 0.92, Math.PI, 0);
    ctx.quadraticCurveTo(0, o.s * 0.22, -o.s * 0.92, -o.s * 0.1);
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = shade(o.c, 0.65); ctx.lineWidth = 2.4; ctx.stroke();
    const rng = mulberry(o.seed);
    for (let i = 0; i < 6 + o.v; i++) {
      const a = Math.PI + rng() * Math.PI, r = o.s * (0.3 + rng() * 0.5);
      circle(ctx, Math.cos(a) * r, -o.s * 0.1 + Math.sin(a) * r * 0.82, o.s * (0.09 + rng() * 0.09), o.c2);
    }
    // baby mushroom + glow spores
    ctx.fillStyle = '#f0e2c8'; rr(ctx, o.s * 0.52, o.s * 0.34, o.s * 0.3, o.s * 0.42, 6); ctx.fill();
    ctx.beginPath(); ctx.arc(o.s * 0.67, o.s * 0.36, o.s * 0.34, Math.PI, 0);
    ctx.fillStyle = shade(o.c, 1.15); ctx.fill();
    for (let i = 0; i < 6; i++) circle(ctx, range2(rng, -0.9, 0.9) * o.s, range2(rng, -1.2, 0.2) * o.s, 2.2, 'rgba(200,255,242,.85)');
  },
  book(ctx, o) {
    const rng = mulberry(o.seed);
    let x = -o.s * 0.85;
    const cols = [o.c, o.c2, shade(o.c, 1.25), shade(o.c2, 0.8), o.c];
    for (let i = 0; i < 4; i++) {
      const w = o.s * (0.34 + rng() * 0.14), h = o.s * (1.35 + rng() * 0.4);
      const lean = i === 3 ? 0.16 : 0;
      ctx.save(); ctx.translate(x + w / 2, o.s * 0.78); ctx.rotate(lean);
      ctx.fillStyle = cols[i]; rr(ctx, -w / 2, -h, w, h, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,244,214,.9)';
      ctx.fillRect(-w / 2 + 3, -h + 7, w - 6, 3.4);
      ctx.fillRect(-w / 2 + 3, -h * 0.52, w - 6, 3.4);
      circle(ctx, 0, -h * 0.72, w * 0.22, 'rgba(255,244,214,.85)');
      ctx.restore();
      x += w + 3.5;
    }
    // a sprig of ivy over the spines
    ctx.strokeStyle = '#4a7c4f'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-o.s * 0.8, -o.s * 0.72);
    ctx.quadraticCurveTo(0, -o.s * 0.4, o.s * 0.78, -o.s * 0.66); ctx.stroke();
    for (let i = 0; i < 5; i++) ellipse(ctx, -o.s * 0.6 + i * o.s * 0.32, -o.s * (0.62 + (i % 2) * 0.1), 8, 4.2, i % 2 ? 0.7 : -0.7, '#5a9a63');
  },
  pine(ctx, o) {
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-o.s * 0.11, o.s * 0.42, o.s * 0.22, o.s * 0.4);
    potBase(ctx, o, true);
    for (let i = 0; i < 3; i++) {
      const w = o.s * (1.05 - i * 0.27), y = o.s * (0.52 - i * 0.52);
      ctx.beginPath();
      ctx.moveTo(-w, y); ctx.quadraticCurveTo(-w * 0.4, y - o.s * 0.34, 0, y - o.s * 0.72);
      ctx.quadraticCurveTo(w * 0.4, y - o.s * 0.34, w, y);
      ctx.quadraticCurveTo(0, y + o.s * 0.16, -w, y);
      ctx.fillStyle = shade(o.c, 0.85 + i * 0.14); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; // snow dusting
      ellipse(ctx, -w * 0.42, y - o.s * 0.1, w * 0.3, 4.4, -0.25, 'rgba(255,255,255,.75)');
      ellipse(ctx, w * 0.4, y - o.s * 0.08, w * 0.26, 4, 0.25, 'rgba(255,255,255,.7)');
    }
    const rng = mulberry(o.seed);
    for (let i = 0; i < 7; i++) {
      const y = range2(rng, -0.95, 0.35) * o.s;
      circle(ctx, range2(rng, -0.55, 0.55) * o.s * (1 - Math.abs(y) / (o.s * 2.4)), y, 3.6, i % 2 ? o.c2 : '#f2c14e');
    }
    star(ctx, 0, -o.s * 1.18, o.s * 0.2, '#f2c14e');
  },
  pot(ctx, o) {
    // a plant pot with a sprouting gear-flower: the conservatory's mascot
    ctx.strokeStyle = '#3f7d4c'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, o.s * 0.3); ctx.lineTo(0, -o.s * 0.42); ctx.stroke();
    ellipse(ctx, -o.s * 0.26, -o.s * 0.08, o.s * 0.3, o.s * 0.12, -0.6, '#43a35f');
    ellipse(ctx, o.s * 0.26, -o.s * 0.2, o.s * 0.3, o.s * 0.12, 0.6, '#3f7d4c');
    gearPath(ctx, o.s * 0.42, 9);
    ctx.save(); ctx.translate(0, -o.s * 0.66);
    ctx.fillStyle = o.c2; ctx.fill();
    circle(ctx, 0, 0, o.s * 0.17, o.c);
    ctx.restore();
    potBase(ctx, o, false, o.c);
  },
  butterfly(ctx, o) {
    const flap = 0.82 + (o.v % 3) * 0.09;
    for (const side of [-1, 1]) {
      ellipse(ctx, side * o.s * 0.52, -o.s * 0.34, o.s * 0.56 * flap, o.s * 0.36, side * -0.55, o.c);
      ellipse(ctx, side * o.s * 0.46, o.s * 0.3, o.s * 0.44 * flap, o.s * 0.3, side * 0.5, shade(o.c, 1.18));
      circle(ctx, side * o.s * 0.62, -o.s * 0.42, o.s * 0.13, o.c2);
      circle(ctx, side * o.s * 0.4, o.s * 0.3, o.s * 0.09, o.c2);
    }
    ellipse(ctx, 0, 0, o.s * 0.13, o.s * 0.52, 0, '#3a2c3e');
    circle(ctx, 0, -o.s * 0.56, o.s * 0.16, '#3a2c3e');
    ctx.strokeStyle = '#3a2c3e'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, -o.s * 0.66);
      ctx.quadraticCurveTo(side * o.s * 0.3, -o.s * 0.95, side * o.s * 0.46, -o.s * 0.9); ctx.stroke();
      circle(ctx, side * o.s * 0.48, -o.s * 0.9, 3.4, o.c2);
    }
  },
  lamp(ctx, o) {
    ctx.strokeStyle = '#4a3a26'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -o.s * 1.7); ctx.lineTo(0, -o.s * 0.62); ctx.stroke();
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, o.s * 1.5);
    glow.addColorStop(0, 'rgba(255,230,160,.75)'); glow.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = glow; circle(ctx, 0, 0, o.s * 1.5); ctx.fill();
    ctx.beginPath(); // brass shade
    ctx.moveTo(-o.s * 0.62, o.s * 0.18); ctx.lineTo(-o.s * 0.3, -o.s * 0.62);
    ctx.lineTo(o.s * 0.3, -o.s * 0.62); ctx.lineTo(o.s * 0.62, o.s * 0.18);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = shade(o.c, 0.6); ctx.lineWidth = 2.2; ctx.stroke();
    ellipse(ctx, 0, o.s * 0.18, o.s * 0.62, o.s * 0.14, 0, shade(o.c, 1.3));
    circle(ctx, 0, o.s * 0.3, o.s * 0.24, '#ffe9a8');
    circle(ctx, 0, -o.s * 0.72, o.s * 0.13, o.c2);
    for (let i = -1; i <= 1; i++) { // dangling beads
      ctx.strokeStyle = 'rgba(74,58,38,.7)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(i * o.s * 0.42, o.s * 0.24); ctx.lineTo(i * o.s * 0.42, o.s * 0.52); ctx.stroke();
      circle(ctx, i * o.s * 0.42, o.s * 0.58, 3.6, o.c2);
    }
  },
  snail(ctx, o) {
    ellipse(ctx, o.s * 0.08, o.s * 0.62, o.s * 0.86, o.s * 0.26, 0, shade(o.c2, 1.1)); // foot
    ctx.beginPath(); // body rising to the head
    ctx.moveTo(o.s * 0.3, o.s * 0.62);
    ctx.quadraticCurveTo(o.s * 0.86, o.s * 0.5, o.s * 0.88, -o.s * 0.12);
    ctx.quadraticCurveTo(o.s * 0.9, o.s * 0.3, o.s * 0.62, o.s * 0.62);
    ctx.closePath(); ctx.fillStyle = shade(o.c2, 1.1); ctx.fill();
    circle(ctx, -o.s * 0.22, o.s * 0.02, o.s * 0.68, o.c); // shell
    ctx.strokeStyle = shade(o.c, 0.62); ctx.lineWidth = 3;
    ctx.beginPath();
    for (let a = 0; a < TAU * 2.2; a += 0.24) {
      const r = o.s * 0.62 * (1 - a / (TAU * 2.6));
      const x = -o.s * 0.22 + Math.cos(a + o.v) * r, y = o.s * 0.02 + Math.sin(a + o.v) * r;
      a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    circle(ctx, -o.s * 0.22, o.s * 0.02, o.s * 0.12, shade(o.c, 1.3));
    ctx.strokeStyle = shade(o.c2, 0.8); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const dx of [0.72, 0.94]) {
      ctx.beginPath(); ctx.moveTo(o.s * dx, -o.s * 0.1);
      ctx.quadraticCurveTo(o.s * (dx + 0.08), -o.s * 0.44, o.s * (dx + 0.16), -o.s * 0.52); ctx.stroke();
      circle(ctx, o.s * (dx + 0.17), -o.s * 0.55, 4, '#3a2c1e');
    }
    circle(ctx, o.s * 0.86, o.s * 0.06, 3, 'rgba(240,140,140,.8)'); // cheek
  },
  key(ctx, o) {
    ctx.save(); ctx.rotate(0.5);
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.17; ctx.lineCap = 'round';
    circle(ctx, 0, -o.s * 0.58, o.s * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -o.s * 0.24); ctx.lineTo(0, o.s * 0.78); ctx.stroke();
    ctx.fillStyle = o.c;
    ctx.fillRect(0, o.s * 0.42, o.s * 0.4, o.s * 0.17);
    ctx.fillRect(0, o.s * 0.68, o.s * 0.3, o.s * 0.17);
    circle(ctx, 0, -o.s * 0.58, o.s * 0.13, o.c2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(74,58,38,.65)'; ctx.lineWidth = 2.2; // hanging cord
    ctx.beginPath(); ctx.moveTo(-o.s * 0.3, -o.s * 1.55);
    ctx.quadraticCurveTo(0, -o.s * 0.9, o.s * 0.26, -o.s * 0.86); ctx.stroke();
  },
  teapot(ctx, o) {
    ellipse(ctx, 0, o.s * 0.28, o.s * 0.72, o.s * 0.56, 0, o.c);
    ellipse(ctx, -o.s * 0.22, o.s * 0.06, o.s * 0.3, o.s * 0.2, -0.5, 'rgba(255,255,255,.35)');
    ctx.beginPath(); // spout
    ctx.moveTo(o.s * 0.58, o.s * 0.34);
    ctx.quadraticCurveTo(o.s * 1.06, o.s * 0.1, o.s * 1.02, -o.s * 0.34);
    ctx.quadraticCurveTo(o.s * 0.82, -o.s * 0.3, o.s * 0.6, -o.s * 0.02);
    ctx.closePath(); ctx.fillStyle = shade(o.c, 0.9); ctx.fill();
    ctx.strokeStyle = shade(o.c, 0.75); ctx.lineWidth = o.s * 0.15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-o.s * 0.72, o.s * 0.24, o.s * 0.34, Math.PI * 0.55, Math.PI * 1.5); ctx.stroke();
    ellipse(ctx, 0, -o.s * 0.26, o.s * 0.4, o.s * 0.13, 0, shade(o.c, 0.8)); // lid
    circle(ctx, 0, -o.s * 0.42, o.s * 0.13, o.c2);
    ctx.fillStyle = o.c2; // painted band + dots
    ctx.fillRect(-o.s * 0.68, o.s * 0.42, o.s * 1.36, o.s * 0.13);
    for (let i = -2; i <= 2; i++) circle(ctx, i * o.s * 0.27, o.s * 0.14, 3.4, o.c2);
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2.4; // steam curls
    for (const dx of [0.92, 1.06]) {
      ctx.beginPath(); ctx.moveTo(o.s * dx, -o.s * 0.46);
      ctx.bezierCurveTo(o.s * (dx - 0.14), -o.s * 0.66, o.s * (dx + 0.14), -o.s * 0.8, o.s * dx, -o.s * 1.02);
      ctx.stroke();
    }
  },
  can(ctx, o) { // watering can
    ctx.fillStyle = o.c;
    rr(ctx, -o.s * 0.52, -o.s * 0.24, o.s * 1.04, o.s * 1.0, o.s * 0.16); ctx.fill();
    ctx.strokeStyle = shade(o.c, 0.65); ctx.lineWidth = 2.4;
    rr(ctx, -o.s * 0.52, -o.s * 0.24, o.s * 1.04, o.s * 1.0, o.s * 0.16); ctx.stroke();
    ctx.beginPath(); // long spout with rose head
    ctx.moveTo(-o.s * 0.48, o.s * 0.5); ctx.lineTo(-o.s * 1.08, -o.s * 0.34);
    ctx.lineTo(-o.s * 0.92, -o.s * 0.48); ctx.lineTo(-o.s * 0.34, o.s * 0.28);
    ctx.closePath(); ctx.fillStyle = shade(o.c, 0.9); ctx.fill();
    ellipse(ctx, -o.s * 1.02, -o.s * 0.44, o.s * 0.2, o.s * 0.11, -0.7, o.c2);
    ctx.strokeStyle = shade(o.c, 0.7); ctx.lineWidth = o.s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(o.s * 0.1, -o.s * 0.26, o.s * 0.44, Math.PI, 0); ctx.stroke(); // handle
    ctx.beginPath(); ctx.arc(o.s * 0.56, o.s * 0.26, o.s * 0.3, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    flowerHead(ctx, 0, o.s * 0.26, o.s * 0.3, o.c2, '#fff3c4', 6); // painted bloom
    const rng = mulberry(o.seed);
    for (let i = 0; i < 6; i++) // droplets
      ellipse(ctx, -o.s * (1.0 + rng() * 0.24), -o.s * (0.2 - rng() * 0.62), 2.6, 4, 0.3, 'rgba(140,200,240,.9)');
  },
  crystal(ctx, o) {
    const shards = [[0, 1.15, 0.34], [-0.44, 0.78, 0.26], [0.46, 0.66, 0.24]];
    for (const [dx, h, w] of shards) {
      ctx.beginPath();
      ctx.moveTo(o.s * (dx - w), o.s * 0.78);
      ctx.lineTo(o.s * dx, o.s * (0.78 - h));
      ctx.lineTo(o.s * (dx + w), o.s * 0.78);
      ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(o.s * dx, o.s * (0.78 - h));
      ctx.lineTo(o.s * (dx + w), o.s * 0.78);
      ctx.lineTo(o.s * dx, o.s * 0.78);
      ctx.closePath(); ctx.fillStyle = shade(o.c, 0.72); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(o.s * dx, o.s * (0.78 - h)); ctx.lineTo(o.s * dx, o.s * 0.78); ctx.stroke();
    }
    ellipse(ctx, 0, o.s * 0.8, o.s * 0.78, o.s * 0.16, 0, shade(o.c2, 0.8)); // rocky base
    star(ctx, -o.s * 0.5, -o.s * 0.5, o.s * 0.16, 'rgba(255,255,255,.9)');
    star(ctx, o.s * 0.58, -o.s * 0.24, o.s * 0.12, 'rgba(255,255,255,.75)');
  },
};

function range2(rng, lo, hi) { return lo + rng() * (hi - lo); }

function potBase(ctx, o, small = false, color = null) {
  const c = color || '#b87333';
  const top = small ? o.s * 0.66 : o.s * 0.4;
  ctx.fillStyle = shade(c, 1.12);
  rr(ctx, -o.s * 0.56, top, o.s * 1.12, o.s * 0.2, 4); ctx.fill(); // rim
  ctx.beginPath();
  ctx.moveTo(-o.s * 0.48, top + o.s * 0.2); ctx.lineTo(o.s * 0.48, top + o.s * 0.2);
  ctx.lineTo(o.s * 0.36, o.s * 0.98); ctx.lineTo(-o.s * 0.36, o.s * 0.98);
  ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.beginPath();
  ctx.moveTo(o.s * 0.12, top + o.s * 0.2); ctx.lineTo(o.s * 0.48, top + o.s * 0.2);
  ctx.lineTo(o.s * 0.36, o.s * 0.98); ctx.lineTo(o.s * 0.1, o.s * 0.98);
  ctx.closePath(); ctx.fill();
  circle(ctx, 0, top + o.s * 0.42, o.s * 0.09, 'rgba(255,240,210,.75)');
}

function flowerHead(ctx, x, y, r, petal, centre, petals) {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * TAU;
    ellipse(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62,
            r * 0.52, r * 0.3, a, i % 2 ? shade(petal, 1.12) : petal);
  }
  circle(ctx, x, y, r * 0.34, centre);
  circle(ctx, x - r * 0.1, y - r * 0.1, r * 0.12, 'rgba(255,255,255,.55)');
}

export function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

// Paint one object (shadow, flip, rotation included).
export function paintObject(ctx, o) {
  if (o.gone) return;
  ctx.save();
  ctx.translate(o.x, o.y);
  ellipse(ctx, 2, o.s * 0.98, o.s * 0.72, o.s * 0.15, 0, 'rgba(30,20,10,.28)');
  ctx.rotate(o.rot); ctx.scale(o.flip, 1);
  (PAINTERS[o.kind] || PAINTERS.gear)(ctx, o);
  ctx.restore();
}

// Paint a whole picture into the current transform (panel space).
export function paintPicture(ctx, theme, objects, seedKey) {
  ctx.save();
  rr(ctx, 0, 0, PANEL_W, PANEL_H, 14); ctx.clip();
  paintBackdrop(ctx, theme, seedKey);
  for (const o of objects) paintObject(ctx, o);
  ctx.restore();
  rr(ctx, 0, 0, PANEL_W, PANEL_H, 14);
  ctx.strokeStyle = 'rgba(216,178,106,.9)'; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, 5, 5, PANEL_W - 10, PANEL_H - 10, 10);
  ctx.strokeStyle = 'rgba(60,44,24,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
}

// A single icon (achievement badges, buttons) drawn from the prop painters.
export function paintIcon(ctx, kind, x, y, s, c, c2) {
  paintObject(ctx, { kind, x, y, s, rot: 0, flip: 1, c, c2, v: 1, seed: 4242 });
}

export { rr, circle, ellipse, shade };
