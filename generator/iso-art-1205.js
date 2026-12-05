/* Iso tiles for P5 farm. Verbatim copy of v1/src/art_lib.js inside an IIFE.
   Does not edit v1/ or v36. window.__noUI so the tile has no v1 title / fake H badge / FAN bar.
   Fan speed is whatever the caller passes (server rpm). auto=false, so no 4s ramp. */
'use strict';
window.__noUI = true;
window.IsoArt = (function () {

/* ============================================================
   1) Konfigurasi & palet
   ============================================================ */
const W = 360, H = 440, T = 4, TAU = Math.PI * 2;
const CO = Math.cos(Math.PI / 6), SI = 0.5;
const DPR_CAP = 2;

const P = {
  top:'#f6f7f9', left:'#e7e9ed', right:'#d3d7de', edge:'#bcc1ca',
  line:'#d8dbe1', deep:'#c2c7cf', dark:'#9aa0ab',
  o1:'#f9b233', o2:'#f39200', o3:'#d97800', oHub:'#ffc845', oRim:'#7d6420',
  glow:'#ff9a1f', ink:'#2b2f38', mute:'#8a909c', green:'#2fbf71'
};

const RIGS = [
  { id:'c0',  title:'TIDEBOOK', sub:'Multi-algo · starter · SHA-256 / RandomX / Etchash', base:2, unit:'MH/s', draw:drawLaptopDriftbook, k:1 },
  { id:'c18', title:'TIDERX',  sub:'Stock cooler · 1× VOLTA Halo · VoltBox 750W', base:32, unit:'MH/s', draw:drawDeskGPU, card:'halo', cooler:coolerStock, seed:10, k:1.17, ax:234.6, ay:344.7, psuw:'750W' },
  { id:'c19', title:'TIDERTX', sub:'Flagship · 1× VOLTA Apex · VoltBox 1200W', base:140, unit:'MH/s', draw:drawDeskGPU, card:'apex', cooler:coolerStock, seed:14, k:1.17, ax:234.6, ay:344.7, psuw:'1200W' },
  { id:'c15', title:'GT RIG', sub:'Open-air · 6× GPU blower · 11 fan', base:180, unit:'MH/s', draw:drawGPUSingle, mx:180, my:230, k:.77, ax:-26.5, ay:222 },
  { id:'c16', title:'RX RIG', sub:'Open-air · 6× GPU dual-fan · 17 fan', base:192, unit:'MH/s', draw:drawGPUSingle, card:gpuDual, nc:6, th:1.8, hh:5.6, mx:180, my:230, k:.77, ax:-26.5, ay:222 },
  { id:'c17', title:'RTX RIG', sub:'Open-air · 5× GPU triple-fan · 20 fan', base:850, unit:'MH/s', draw:drawGPUSingle, card:gpuTriple, nc:5, th:2.9, hh:6.2, D:15, mx:180, my:230, k:.72, ax:44.9, ay:222 },
  { id:'c2', title:'TIDEM1', sub:'TideM1 · stock cooler · 1 fan',  base:4.2,  unit:'kH/s', draw:drawCPUVariant, cooler:coolerStock,  seed:0, k:1.17, ax:234.6, ay:344.7 },
  { id:'c3', title:'TIDEM2', sub:'TideM2 · tower cooler · 1 fan',  base:6.8,  unit:'kH/s', draw:drawCPUVariant, cooler:coolerSingle, seed:1, k:1.17, ax:234.6, ay:344.7 },
  { id:'c4', title:'TIDEM3', sub:'TideM3 · dual tower · 2 fan',    base:8.6,  unit:'kH/s', draw:drawCPUVariant, cooler:coolerDual,   seed:2, k:1.17, ax:234.6, ay:344.7 },
  { id:'c5', title:'TIDEM4', sub:'TideM4 · 240 AIO · 2 fan',       base:10.4, unit:'kH/s', draw:drawCPUVariant, cooler:coolerAIO,    seed:3, aio:true, k:1.08, ax:193.0, ay:305.0 },
  { id:'c20', title:'TIDECORE', sub:'TideCore S2 · dual CPU · 8 RAM · RandomX', base:18, unit:'kH/s', draw:drawServer2U, seed:8, k:1.14, ax:188, ay:230 },
  { id:'c21', title:'TIDECORE x2', sub:'TideCore S2 ×2 · 2× 2U stacked · RandomX', base:36, unit:'kH/s', draw:drawServer2UDual, seed:9, k:1.04, ax:192, ay:246 },
  { id:'c7',  title:'ASIC · H1',      sub:'HashBrick H1 · Scrypt · DOGE · 2 fan',      base:.5,   unit:'GH/s', draw:drawModel, model:'h9',  mx:203.5, my:282, k:1 },
  { id:'c12', title:'ASIC · H2 DUAL', sub:'HashBrick H2 Dual · Scrypt · DOGE · 4 fan', base:1,    unit:'GH/s', draw:drawModel2, model:'h9', mx:180, my:230, k:.94, ax:-94.7, ay:728.7 },
  { id:'c8',  title:'ASIC · H3', sub:'HashBrick H3 · Scrypt · DOGE · 4 fan', base:1.9,  unit:'GH/s', draw:drawModel, model:'h17', mx:189, my:288, k:1 },
  { id:'c10', title:'ASIC · H4',     sub:'HashBrick H4 · Scrypt · DOGE · 4 fan',     base:7.1,  unit:'GH/s', draw:drawModel, model:'h21', mx:208.5, my:260, k:1 },
  { id:'c13', title:'ASIC · H4 DUAL', sub:'HashBrick H4 Dual · Scrypt · DOGE · 8 fan', base:14.3, unit:'GH/s', draw:drawModelDual, model:'h21', mx:180, my:230, k:.78, ax:64.8, ay:348.1,
    off:[9.3, -2.2], u2:{ ph:[1.75, 3.05], seed:67, pf:.85, lp:.37 } },
  { id:'c11', title:'ASIC · H5 HYDRO', sub:'HashBrick H5 Hydro · Scrypt · DOGE · hidro', base:20.7, unit:'GH/s', draw:drawModel, model:'h23', mx:245.5, my:245, k:1 },
  { id:'c14', title:'ASIC · H5 HYDRO DUAL', sub:'HashBrick H5 Hydro Dual · Scrypt · DOGE · hidro', base:41.4, unit:'GH/s', draw:drawModelDual, model:'h23', mx:180, my:230, k:.79, ax:217.6, ay:308.1,
    off:[8.6, -2.2], u2:{ seed:77, hp:.5, lp:.41 } },
  /* v1202: TideCore cluster (Cluster category): n x TideCore S2 stacked on a rack base. RandomX. */
  { id:'c22', title:'TIDECORE x3', sub:'TideCore S2 ×3 · 3× 2U stacked · RandomX', base:54,  unit:'kH/s', draw:drawTideCoreStack, stack:3, seed:10, S:9.35, ox:194, oy:240, k:.92, ax:194, ay:240 },
  { id:'c23', title:'TIDECORE x4', sub:'TideCore S2 ×4 · 4× 2U stacked · RandomX', base:72,  unit:'kH/s', draw:drawTideCoreStack, stack:4, seed:11, S:9.35, ox:194, oy:252, k:.82, ax:194, ay:252 },
  { id:'c24', title:'TIDECORE x5', sub:'TideCore S2 ×5 · 5× 2U stacked · RandomX', base:90,  unit:'kH/s', draw:drawTideCoreStack, stack:5, seed:12, S:9.35, ox:194, oy:260, k:.74, ax:194, ay:260 },
  /* v1202b: HashBrick PRO line (BTC / SHA-256). Same chassis; gold trim + PRO plate + Bitcoin coin badge. Regular line is DOGE / Scrypt. */
  { id:'c25', title:'ASIC · H1 PRO',      sub:'HashBrick H1 PRO · SHA-256 · BTC · 2 fan',      base:14,   unit:'TH/s', draw:drawModel,  model:'h9p',  mx:203.5, my:282, k:1 },
  { id:'c26', title:'ASIC · H2 DUAL PRO', sub:'HashBrick H2 Dual PRO · SHA-256 · BTC · 4 fan', base:28,   unit:'TH/s', draw:drawModel2, model:'h9p',  mx:180, my:230, k:.94, ax:-94.7, ay:728.7 },
  { id:'c27', title:'ASIC · H3 PRO',      sub:'HashBrick H3 PRO · SHA-256 · BTC · 4 fan',      base:53,   unit:'TH/s', draw:drawModel,  model:'h17p', mx:189, my:288, k:1 },
  { id:'c28', title:'ASIC · H4 PRO',      sub:'HashBrick H4 PRO · SHA-256 · BTC · 4 fan',      base:200,  unit:'TH/s', draw:drawModel,  model:'h21p', mx:208.5, my:260, k:1 },
  { id:'c29', title:'ASIC · H4 DUAL PRO', sub:'HashBrick H4 Dual PRO · SHA-256 · BTC · 8 fan', base:400,  unit:'TH/s', draw:drawModelDual, model:'h21p', mx:180, my:230, k:.78, ax:64.8, ay:348.1,
    off:[9.3, -2.2], u2:{ ph:[1.75, 3.05], seed:67, pf:.85, lp:.37 } },
  { id:'c30', title:'ASIC · H5 HYDRO PRO', sub:'HashBrick H5 Hydro PRO · SHA-256 · BTC · hidro', base:580,  unit:'TH/s', draw:drawModel,  model:'h23p', mx:245.5, my:245, k:1 },
  { id:'c31', title:'ASIC · H5 HYDRO DUAL PRO', sub:'HashBrick H5 Hydro Dual PRO · SHA-256 · BTC · hidro', base:1160, unit:'TH/s', draw:drawModelDual, model:'h23p', mx:180, my:230, k:.79, ax:217.6, ay:308.1,
    off:[8.6, -2.2], u2:{ seed:77, hp:.5, lp:.41 } },
];

/* ============================================================
   2) Model kecepatan (loop-safe)
   ============================================================ */
const sProf = t => 0.12 + 0.88 * (0.5 - 0.5 * Math.cos(TAU * t / T));
const F     = t => 0.12 * t + 0.88 * (t / 2 - (T / (4 * Math.PI)) * Math.sin(TAU * t / T));
const angleAt = (t, rot, auto) => auto ? TAU * rot * F(t) / F(T) : TAU * rot * t / T * 1.9;

/* ============================================================
   3) Helper isometrik
   ============================================================ */
let S = 10, OX = 180, OY = 300;
let ZOFF = 0;
const iso = (x, y, z) => [OX + (x - y) * CO * S, OY + (x + y) * SI * S - (z + ZOFF) * S];

function poly(g, pts, fill, stroke, lw = 1) {
  g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
function box(g, x, y, z, w, d, h, c = {}) {
  const t = c.top || P.top, l = c.left || P.left, r = c.right || P.right;
  const e = c.edge === undefined ? P.edge : c.edge;
  poly(g, [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)], r, e, .8);
  poly(g, [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], l, e, .8);
  poly(g, [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], t, e, .8);
}
function face(g, plane, x, y, z) {
  const o = iso(x, y, z); let a, b;
  if (plane === 'px')      { a = [-CO * S, SI * S]; b = [0, S]; }
  else if (plane === 'py') { a = [ CO * S, SI * S]; b = [0, S]; }
  else                     { a = [ CO * S, SI * S]; b = [-CO * S, SI * S]; }
  g.transform(a[0], a[1], b[0], b[1], o[0], o[1]);
}
function faceDo(g, plane, x, y, z, fn) {
  g.save(); face(g, plane, x, y, z);
  try { fn(); } finally { g.restore(); }
}
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
function text(g, s, x, y, size, col, w = 900, align = 'left') {
  g.font = `${w} ${size}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  g.fillStyle = col; g.textAlign = align; g.fillText(s, x, y);
}
function rr(g, x, y, w, h, r, f) {
  g.beginPath();
  g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
  g.fillStyle = f; g.fill();
}

function hexPath(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 3 * i;
    const px = x + r * Math.cos(a), py = y + r * Math.sin(a);
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath();
}
function hexMesh(g, cx, cy, rad, size, col, alpha) {
  g.save();
  g.beginPath(); g.arc(cx, cy, rad, 0, TAU); g.clip();
  g.strokeStyle = col; g.globalAlpha = alpha; g.lineWidth = .9 / S;
  const dx = size * 1.5, dy = size * Math.sqrt(3);
  for (let row = -7; row <= 7; row++) {
    for (let col = -7; col <= 7; col++) {
      const x = cx + col * dx + ((row & 1) ? dx / 2 : 0);
      const y = cy + row * dy * 0.5;
      hexPath(g, x, y, size); g.stroke();
    }
  }
  g.restore();
}

/* ============================================================
   4) Kipas + partikel
   ============================================================ */
function fanLocal(g, cx, cy, r, ang, spd, n = 11, dir = 1) {
  const lw = 1 / S;
  g.save();
  g.beginPath(); g.arc(cx, cy, r * 1.12, 0, TAU); g.fillStyle = '#eef0f3'; g.fill();
  g.strokeStyle = P.edge; g.lineWidth = lw; g.stroke();

  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = P.o3; g.fill(); g.clip();

  const sweep = spd * 1.1;
  const Ns = spd > .25 ? Math.round(3 + spd * 7) : 1;

  const drawBl = (a, alpha) => {
    g.save(); g.translate(cx, cy); g.rotate(a); g.globalAlpha = alpha;
    for (let i = 0; i < n; i++) {
      g.rotate(TAU / n);
      g.beginPath(); g.moveTo(0, 0);
      g.arc(0, 0, r * .98, -Math.PI / 2 - .16, -Math.PI / 2 + TAU / n - .12);
      g.closePath(); g.fillStyle = i % 2 ? P.o1 : P.o2; g.fill();
      g.beginPath(); g.moveTo(0, 0);
      g.lineTo(Math.cos(-Math.PI / 2 - .16) * r, Math.sin(-Math.PI / 2 - .16) * r);
      g.strokeStyle = hexA('#b85f00', .55); g.lineWidth = lw * 1.2; g.stroke();
    }
    g.restore();
  };

  if (spd > .35) {
    g.globalAlpha = Math.min(.6, (spd - .35));
    g.fillStyle = P.o1; g.fillRect(cx - r, cy - r, r * 2, r * 2);
    g.globalAlpha = 1;
  }
  for (let k = 0; k < Ns; k++) {
    const a = ang - dir * sweep * (Ns - 1 - k) / Math.max(1, Ns - 1);
    drawBl(a, Ns === 1 ? 1 : (k === Ns - 1 ? .8 : .85 / Ns + .05));
  }

  const gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  gr.addColorStop(0, 'rgba(255,255,255,.28)');
  gr.addColorStop(.5, 'rgba(255,255,255,0)');
  gr.addColorStop(1, 'rgba(120,50,0,.18)');
  g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2);
  g.restore();

  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.strokeStyle = hexA(P.oRim, .75); g.lineWidth = lw * 1.4; g.stroke();
  g.beginPath(); g.arc(cx, cy, r * .26, 0, TAU); g.fillStyle = P.oHub; g.fill();
  g.strokeStyle = P.o3; g.lineWidth = lw; g.stroke();
  g.beginPath(); g.arc(cx - r * .06, cy - r * .06, r * .1, 0, TAU); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill();
  g.restore();
}

function ledGlow(g, x, y, r, col, on) {
  g.save();
  const gr = g.createRadialGradient(x, y, 0, x, y, r * 4);
  gr.addColorStop(0, hexA(col, .5 * on)); gr.addColorStop(1, hexA(col, 0));
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 4, 0, TAU); g.fill();
  g.fillStyle = on > .5 ? col : hexA(col, .35);
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.restore();
}

function streaksUp(g, x0, x1, yBase, hgt, t, spd, col, n = 14, seed = 1) {
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const rnd = k => { const s = Math.sin((i + 1) * 12.9898 * (k + seed) + seed * 78.233) * 43758.5453; return s - Math.floor(s); };
    const x = x0 + (x1 - x0) * rnd(1), len = 18 + 40 * rnd(2), cyc = 1 + Math.floor(rnd(3) * 2);
    const ph = (t / T * cyc * 2 + rnd(4)) % 1, y = yBase - ph * hgt;
    const a = Math.sin(Math.PI * ph) * (.15 + .55 * spd);
    const gr = g.createLinearGradient(x, y, x, y + len);
    gr.addColorStop(0, hexA(col, 0)); gr.addColorStop(1, hexA(col, a));
    g.strokeStyle = gr; g.lineWidth = 1.2 + rnd(5);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + len); g.stroke();
    g.fillStyle = hexA(col, a);
    g.beginPath(); g.arc(x + 6 * (rnd(6) - .5), y - 6 - 10 * rnd(7), 1.3, 0, TAU); g.fill();
  }
  g.restore();
}

function streaksDir(g, ox, oy, spread, dx, dy, dist, t, spd, col, n = 16, seed = 3) {
  g.save(); g.lineCap = 'round';
  const nx = -dy, ny = dx;
  for (let i = 0; i < n; i++) {
    const rnd = k => { const s = Math.sin((i + 1) * 91.7 * (k + seed) + seed * 3.1) * 43758.5453; return s - Math.floor(s); };
    const off = (rnd(1) - .5) * spread, len = 20 + 36 * rnd(2);
    const ph = (t / T * (2 + Math.floor(rnd(3) * 2)) + rnd(4)) % 1;
    const sx = ox + nx * off + dx * ph * dist, sy = oy + ny * off + dy * ph * dist;
    const a = Math.sin(Math.PI * ph) * (.12 + .6 * spd);
    const gr = g.createLinearGradient(sx, sy, sx + dx * len, sy + dy * len);
    gr.addColorStop(0, hexA(col, a)); gr.addColorStop(1, hexA(col, 0));
    g.strokeStyle = gr; g.lineWidth = 1 + rnd(5) * 1.4;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + dx * len, sy + dy * len); g.stroke();
  }
  g.restore();
}

function floorShadow(g, x, y, w, d) {
  poly(g, [iso(x, y, 0), iso(x + w, y, 0), iso(x + w, y + d, 0), iso(x, y + d, 0)], 'rgba(40,50,80,.07)');
}
function bgClear(g) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); }

let ART_Y0 = 67, ART_Y1 = 390;   // v21: area seni di antara header dan bar FAN
function ui(g, rig, spd) {
  if (!window.__noUI) uiDraw(g, rig, spd);
  // v22: skala seni = skala v21 × 0.9 (rig.k) di sekitar titik jangkar; UI tidak ikut diskalakan
  const k = rig.k || 1, ax = rig.ax || W / 2, ay = rig.ay || 228;
  g.beginPath(); g.rect(0, ART_Y0, W, ART_Y1 - ART_Y0); g.clip();   // pengaman: seni tidak pernah masuk area UI
  g.translate(ax, ay); g.scale(k, k); g.translate(-ax, -ay);
}
function uiDraw(g, rig, spd) {
  text(g, rig.title, 18, 32, 17, P.ink, 900);
  text(g, rig.sub, 18, 50, 11, P.mute, 700);

  const hr = rig.base * (.35 + .65 * spd);
  const s = hr.toFixed(hr < 10 ? 2 : 1) + ' ' + rig.unit;
  g.font = '900 13px system-ui,sans-serif';
  const tw = Math.min(g.measureText(s).width + 38, W - 40);
  rr(g, W - tw - 14, 18, tw, 26, 13, 'rgba(243,146,0,.12)');
  ledGlow(g, W - tw, 31, 3, P.o2, .5 + .5 * spd);
  text(g, s, W - 22, 36, 13, '#c96f00', 900, 'right');

  rr(g, 18, H - 24, W - 36, 6, 3, '#eceef2');
  rr(g, 18, H - 24, (W - 36) * Math.max(.02, spd), 6, 3, P.o2);
  text(g, 'FAN ' + Math.round(spd * 100) + '%', W - 18, H - 31, 10, P.mute, 800, 'right');
}

function cable(g, p0, p1, c1, c2, col = '#2f3440', w = 3) {
  g.save(); g.lineCap = 'round';
  g.strokeStyle = col; g.lineWidth = w;
  g.beginPath(); g.moveTo(p0[0], p0[1]); g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p1[0], p1[1]); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = Math.max(1, w * .35);
  g.beginPath(); g.moveTo(p0[0], p0[1]); g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p1[0], p1[1]); g.stroke();
  g.restore();
}

/* ============================================================
   5) Rig 1 — GPU open-air
   ============================================================ */
function drawGPU(g, t, spd, auto, rig) {
  bgClear(g);
  S = 10; OX = 170; OY = 238;
  ui(g, rig, spd);

  const L = 16, Hh = 6.4, th = 1.3, gap = 3.5;
  floorShadow(g, -1.5, -2.2, L + 3.4, 4 * gap + 2.6);

  box(g, -1, -1.5, 0, 1, 4 * gap + 2, .9);
  box(g, L, -1.5, 0, 1, 4 * gap + 2, .9);
  box(g, 0, -1.5, .3, L, 2.2, .45, { top: '#e9ecef' });
  box(g, -1, -1.5, .9, 1, 1, Hh + 2.4);
  box(g, L, -1.5, .9, 1, 1, Hh + 2.4);
  box(g, -1, -1.5, Hh + 3.3, L + 2, 1, .8);

  for (let i = 0; i < 4; i++) {
    const y = i * gap, z = 1.5, nf = i % 2 ? 2 : 3;

    g.save();
    g.strokeStyle = '#c9ced6'; g.lineWidth = 2.2;
    const p1 = iso(L - 2, y + th / 2, z), p2 = iso(L - 3 - i * 2.4, -.4, .8);
    g.beginPath(); g.moveTo(p1[0], p1[1]);
    g.quadraticCurveTo(p1[0] + 8, (p1[1] + p2[1]) / 2 + 14, p2[0], p2[1]);
    g.stroke(); g.restore();

    box(g, 0, y, z, L, th, Hh);
    box(g, -.5, y - .1, z - .4, .5, th + .2, Hh + .9,
        { left: '#dde0e5', right: '#c6cbd3', top: '#eef0f3' });

    faceDo(g, 'py', 0, y + th, z + Hh, () => {
      rr(g, .7, .5, L - 1.4, Hh - 1, .5, '#eef0f3');
      g.strokeStyle = P.line; g.lineWidth = 1 / S;
      g.beginPath(); g.moveTo(.7, Hh - .8); g.lineTo(L - .7, Hh - .8); g.stroke();

      const r = nf === 3 ? 2.15 : 2.35, sp = (L - 2) / nf;
      for (let k = 0; k < nf; k++) {   // v27: kipas gaya tower (bilah oranye, frame krem + pad sudut), fase sendiri, rot 3
        const cx = 1 + sp * (k + .5), cy = Hh / 2 - .15, q = Math.min(sp - .12, r * 2.3), c = q * .1;
        g.save(); g.translate(cx - q / 2, cy - q / 2);
        chamferPath(g, q, q, c, 0); g.fillStyle = VOL.frame; g.fill(); g.strokeStyle = 'rgba(150,125,90,.8)'; g.lineWidth = .8 / S; g.stroke();
        [[0, 0, 1, 1], [q, 0, -1, 1], [0, q, 1, -1], [q, q, -1, -1]].forEach(([u, v, sx, sy]) => {
          const s2 = q * .14; g.beginPath(); g.moveTo(u + sx * c, v); g.lineTo(u + sx * s2 * 1.25, v); g.lineTo(u + sx * s2 * 1.25, v + sy * s2 * .55); g.lineTo(u + sx * s2 * .55, v + sy * s2 * 1.25); g.lineTo(u, v + sy * s2 * 1.25); g.lineTo(u, v + sy * c); g.closePath();
          g.fillStyle = VOL.pad; g.fill();
          g.beginPath(); g.arc(u + sx * q * .085, v + sy * q * .085, q * .022, 0, TAU); g.fillStyle = '#8f7a5c'; g.fill();
        });
        g.restore();
        fanVol(g, cx, cy, r * .97, angleAt(t, 3, auto) + i * 1.37 + k * .83, spd, 9, 1);
      }
      const pulse = .5 + .5 * Math.sin(TAU * t / T * 2 + i);
      rr(g, 1.2, Hh - .55, L - 2.4, .22, .1, hexA(P.glow, .35 + .6 * pulse));
    });

    faceDo(g, 'pz', 0, y, z + Hh, () => {
      g.strokeStyle = P.line; g.lineWidth = 1 / S;
      for (let v = 2; v < L - 1; v += .8) { g.beginPath(); g.moveTo(v, .3); g.lineTo(v, th - .3); g.stroke(); }
    });

    box(g, L - 3, y + .2, z + Hh, 1.4, .9, .5,
        { top: '#4a4f5a', left: '#3a3f48', right: '#2e3239', edge: null });
  }

  box(g, -1, 4 * gap, .9, 1, 1, 1.2);
  box(g, L, 4 * gap, .9, 1, 1, 1.2);

  const a = iso(2, 0, Hh + 2.2), b = iso(L - 2, 3 * gap, Hh + 2.2);
  streaksUp(g, Math.min(a[0], b[0]) - 20, Math.max(a[0], b[0]) + 60,
            Math.min(a[1], b[1]) + 40, 130, t, spd, '#f39a3c', 18, 2);
}

// v29: GPU RIG · SINGLE FAN — rak open-air 2 tingkat dari ekstrusi aluminium hitam (referensi foto user, merek fiktif).
// Atas: 6 GPU blower (1 kipas radial/kartu, shroud abu gelap, strip label lime) berdiri berjajar sepanjang x.
// Depan (+y): 5 kipas casing 120 mm, desain bilah sama (fanVol) tapi hitam, frame hitam, klip sudut segitiga lime.
// Bawah: PSU 1250W hitam (grill & konektor lime) di kiri, motherboard + heatsink perak di kanan, pelat SSD/riser di ujung.
const LIME = '#b5e61d', LIME_D = '#86ad0f', LIME_L = '#d4f56a';
const EXT = { top:'#41464f', left:'#2c3036', right:'#22262b', edge:'#0f1114' };      // ekstrusi aluminium hitam
const SHR = { top:'#454b54', left:'#30353c', right:'#393e46', edge:'#16191d' };      // shroud GPU abu gelap
function extrusion(g, x, y, z, w, d, h) {                                              // batang ekstrusi + alur tengah
  box(g, x, y, z, w, d, h, EXT);
  const L = Math.max(w, d, h);
  if (h === L && h > 1.5) {
    faceDo(g, 'py', x, y + d, z + h, () => { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.4 / S; g.beginPath(); g.moveTo(w / 2, .2); g.lineTo(w / 2, h - .2); g.stroke(); });
    faceDo(g, 'px', x + w, y, z + h, () => { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.4 / S; g.beginPath(); g.moveTo(d / 2, .2); g.lineTo(d / 2, h - .2); g.stroke(); });
  } else if (w === L) {
    faceDo(g, 'py', x, y + d, z + h, () => { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.4 / S; g.beginPath(); g.moveTo(.2, h / 2); g.lineTo(w - .2, h / 2); g.stroke(); });
    faceDo(g, 'pz', x, y, z + h, () => { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1 / S; g.beginPath(); g.moveTo(.2, d / 2); g.lineTo(w - .2, d / 2); g.stroke(); });
  } else {
    faceDo(g, 'px', x + w, y, z + h, () => { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.4 / S; g.beginPath(); g.moveTo(.2, h / 2); g.lineTo(d - .2, h / 2); g.stroke(); });
    faceDo(g, 'pz', x, y, z + h, () => { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1 / S; g.beginPath(); g.moveTo(w / 2, .2); g.lineTo(w / 2, d - .2); g.stroke(); });
  }
}
// kipas casing depan: frame persegi hitam + bilah gaya tower (hitam) + 4 klip segitiga lime yang menjepit ke rel
function caseFanLime(g, x, y, z, fs, fd, t, spd, auto, ph) {
  box(g, x, y, z, fs, fd, fs, { top:'#3a3f47', left:'#2c3036', right:'#22262b', edge:'#0f1114' });
  faceDo(g, 'py', x, y + fd, z + fs, () => {
    const q = fs / 5.8, c = .55 * q, m = .08 * q;
    chamferPath(g, fs, fs, c, m); g.fillStyle = '#2a2e34'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = .8 / S; g.stroke();
    g.beginPath(); g.moveTo(m + c, m + .06); g.lineTo(fs - m - c, m + .06); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.2 / S; g.stroke();   // highlight tepi atas
    fanVol(g, fs / 2, fs / 2, fs * .455, angleAt(t, 3, auto) + ph, spd, 9, 1, { black:true });
    const s = 1.25 * q;
    [[0, 0, 1, 1], [fs, 0, -1, 1], [0, fs, 1, -1], [fs, fs, -1, -1]].forEach(([u, v, sx, sy]) => {   // klip sudut segitiga lime
      g.beginPath(); g.moveTo(u, v); g.lineTo(u + sx * s, v); g.lineTo(u, v + sy * s); g.closePath();
      const lg = g.createLinearGradient(u, v, u + sx * s, v + sy * s); lg.addColorStop(0, LIME_L); lg.addColorStop(1, LIME);
      g.fillStyle = lg; g.fill(); g.strokeStyle = LIME_D; g.lineWidth = .9 / S; g.stroke();
      g.beginPath(); g.arc(u + sx * s * .3, v + sy * s * .3, .13 * q, 0, TAU); g.fillStyle = '#4b5a12'; g.fill();   // baut
    });
  });
}
function gpuBlower(g, x, y0, z, th, len, hh, t, spd, auto, ph, i) {
  box(g, x, y0, z, th, len, hh, SHR);
  // muka samping (+x): kipas blower di ujung belakang, sirip berlubang, strip label lime + teks fiktif
  faceDo(g, 'px', x + th, y0, z + hh, () => {
    const lw = 1 / S;
    rr(g, .25, .25, len - .5, .55, .12, LIME);                                           // strip label di tepi atas
    text(g, 'FROSTPEAK', len - .6, .68, .42, '#1d2408', 900, 'right');
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = lw;                                // garis desain shroud
    g.beginPath(); g.moveTo(5.3, 1.2); g.lineTo(len - .5, 1.2); g.moveTo(5.3, hh - .5); g.lineTo(len - .5, hh - .5); g.stroke();
    for (let u = 6.2; u < len - .8; u += .55) { g.beginPath(); g.moveTo(u, 1.6); g.lineTo(u + .35, hh - .9); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1.2 * lw; g.stroke(); }
    const cx = 2.75, cy = (hh + .8) / 2 + .1, r = Math.min(2.05, (hh - 1.1) / 2);
    g.beginPath(); g.arc(cx, cy, r * 1.16, 0, TAU); g.fillStyle = '#1b1e22'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 1.2 * lw; g.stroke();
    fanVol(g, cx, cy, r, angleAt(t, 3, auto) + ph, spd, 9, 1, { black:true });
    const hg = g.createRadialGradient(cx - r * .1, cy - r * .12, 0, cx, cy, r * .34);    // hub perak
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(.6, '#c9ced6'); hg.addColorStop(1, '#8a919c');
    g.beginPath(); g.arc(cx, cy, r * .33, 0, TAU); g.fillStyle = hg; g.fill(); g.strokeStyle = '#5d636e'; g.lineWidth = .8 * lw; g.stroke();
    g.beginPath(); g.arc(cx, cy, r * .09, 0, TAU); g.fillStyle = '#6b717d'; g.fill();
    const on = .55 + .45 * Math.sin(TAU * t / T * 2 + i * 1.1);                        // LED status kecil
    g.beginPath(); g.arc(len - .9, hh - .9, .16, 0, TAU); g.fillStyle = hexA(LIME, on); g.fill();
  });
  // atas: aksen lime tipis + 1 konektor daya 8-pin
  faceDo(g, 'pz', x, y0, z + hh, () => { rr(g, th - .42, 1.0, .26, len - 2.2, .1, hexA(LIME, .9)); });
  box(g, x + .2, y0 + 6.2, z + hh, th - .4, 1.3, .35, { top:'#24282d', left:'#1b1e22', right:'#15171a', edge:'#0b0c0e' });
  // bracket I/O perak di ujung depan
  box(g, x - .1, y0 + len, z - .3, th + .2, .15, hh + .5, { top:'#eef0f3', left:'#d6dade', right:'#b9bfc8', edge:'#8a909c' });
}
// v30: kartu GPU dual-fan (gaya kartu partner RX 580 2-kipas: shroud gelap, aksen merah/perak, fin stack, backplate) — merek fiktif
function cardFan(g, cx, cy, r, ang, spd, hubRing) {
  const lw = 1 / S;
  g.beginPath(); g.arc(cx, cy, r * 1.14, 0, TAU); g.fillStyle = '#15171a'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.2 * lw; g.stroke();
  fanVol(g, cx, cy, r, ang, spd, 9, 1, { black:true });
  const hg = g.createRadialGradient(cx - r * .1, cy - r * .12, 0, cx, cy, r * .34);
  hg.addColorStop(0, '#ffffff'); hg.addColorStop(.6, '#c9ced6'); hg.addColorStop(1, '#8a919c');
  g.beginPath(); g.arc(cx, cy, r * .32, 0, TAU); g.fillStyle = hg; g.fill(); g.strokeStyle = hubRing || '#5d636e'; g.lineWidth = (hubRing ? 2.2 : .8) * lw; g.stroke();
  g.beginPath(); g.arc(cx, cy, r * .09, 0, TAU); g.fillStyle = '#6b717d'; g.fill();
}
function finTop(g, x, y0, z, w, len, step, col) {                       // tepi sirip heatsink terlihat dari atas
  faceDo(g, 'pz', x, y0, z, () => { g.strokeStyle = col; g.lineWidth = 1 / S; for (let v = .3; v < len - .2; v += step) { g.beginPath(); g.moveTo(.05, v); g.lineTo(w - .05, v); g.stroke(); } });
}
const RED = '#d8262f', RED_D = '#9e1820';
function gpuDual(g, x, y0, z, th, len, hh, t, spd, auto, ph, i) {
  const bp = .14, hs = th * .42;                                        // backplate, lebar fin stack
  box(g, x, y0 + .15, z + .2, bp, len - .3, hh - .4, { top:'#8f96a2', left:'#6b717d', right:'#5d636e', edge:'#2b2f36' });   // backplate logam
  box(g, x + bp, y0 + .2, z + .3, .12, len - .4, hh - .6, { top:'#1f5a3a', left:'#1a4d32', right:'#174429', edge:'#0e2a1a' }); // PCB
  box(g, x + bp + .12, y0 + .35, z + .45, hs, len - .7, hh - .8, { top:'#c9ced6', left:'#b3bac4', right:'#9aa0ab', edge:'#6b717d' });   // fin stack aluminium
  finTop(g, x + bp + .12, y0 + .35, z + hh - .35, hs, len - .7, .26, 'rgba(70,78,90,.75)');
  const sx = x + bp + .12 + hs, sw = th - (bp + .12 + hs);
  box(g, sx, y0, z, sw, len, hh, SHR);                                  // shroud
  faceDo(g, 'pz', sx, y0, z + hh, () => { rr(g, .1, .6, sw - .2, len - 1.2, .08, '#2a2e34'); rr(g, sw * .35, 1.2, sw * .3, len - 2.4, .06, RED); });
  faceDo(g, 'px', sx + sw, y0, z + hh, () => {
    const lw = 1 / S;
    // aksen sudut merah/perak
    g.beginPath(); g.moveTo(0, .3); g.lineTo(1.6, .3); g.lineTo(.6, 1.3); g.lineTo(0, 1.3); g.closePath(); g.fillStyle = RED; g.fill();
    g.beginPath(); g.moveTo(len, hh - .3); g.lineTo(len - 1.6, hh - .3); g.lineTo(len - .6, hh - 1.3); g.lineTo(len, hh - 1.3); g.closePath(); g.fillStyle = RED; g.fill();
    g.strokeStyle = '#c9ced6'; g.lineWidth = 1.6 * lw; g.beginPath(); g.moveTo(.2, hh - .35); g.lineTo(len * .45, hh - .35); g.lineTo(len * .5, hh - .7); g.lineTo(len - 1.8, hh - .7); g.stroke();
    g.beginPath(); g.moveTo(1.8, .35); g.lineTo(len * .5, .35); g.lineTo(len * .55, .7); g.lineTo(len - .2, .7); g.stroke();
    text(g, 'FROSTPEAK RX-58', len / 2, .62, .36, '#e9ecf0', 900, 'center');
    const r = Math.min((hh - 1.1) / 2, len / 5.2), c0 = len * .27, c1 = len * .73, cy = hh / 2 + .1;
    cardFan(g, c0, cy, r, angleAt(t, 3, auto) + ph, spd, RED);
    cardFan(g, c1, cy, r, angleAt(t, 3, auto) + ph + 1.9, spd, RED);
    g.beginPath(); g.arc(len / 2, cy, .14, 0, TAU); g.fillStyle = hexA(RED, .55 + .45 * Math.sin(TAU * t / T * 2 + i * 1.1)); g.fill();   // LED
  });
  box(g, x + th * .3, y0 + 6.2, z + hh, th * .4, 1.3, .35, { top:'#24282d', left:'#1b1e22', right:'#15171a', edge:'#0b0c0e' });       // 8-pin
  box(g, x - .1, y0 + len, z - .3, th + .2, .15, hh + .5, { top:'#eef0f3', left:'#d6dade', right:'#b9bfc8', edge:'#8a909c' });        // bracket I/O
}
// v30: kartu GPU triple-fan flagship (gaya kartu partner kelas 5090: shroud 3.5-slot bersudut perak/hitam, strip RGB, fin tebal) — merek fiktif
function gpuTriple(g, x, y0, z, th, len, hh, t, spd, auto, ph, i) {
  const bp = .16, hs = th * .5;
  box(g, x, y0 + .1, z + .15, bp, len - .2, hh - .3, { top:'#4a505b', left:'#3a3f48', right:'#2f343c', edge:'#16191d' });   // backplate hitam
  faceDo(g, 'pz', x, y0 + .1, z + hh - .15, () => { rr(g, .03, 1, bp - .06, len - 2.2, .03, '#c9ced6'); });
  box(g, x + bp, y0 + .15, z + .25, .12, len - .3, hh - .5, { top:'#1b2a22', left:'#16231c', right:'#121d17', edge:'#0b120e' });
  box(g, x + bp + .12, y0 + .3, z + .35, hs, len - .6, hh - .6, { top:'#d6dade', left:'#c2c7ce', right:'#a9afba', edge:'#6b717d' });   // fin stack tebal
  finTop(g, x + bp + .12, y0 + .3, z + hh - .25, hs, len - .6, .22, 'rgba(70,78,90,.75)');
  const sx = x + bp + .12 + hs, sw = th - (bp + .12 + hs);
  box(g, sx, y0, z, sw, len, hh, { top:'#3a3f47', left:'#22262b', right:'#2a2e34', edge:'#0f1114' });
  const hue = (t / T) * 360;                                                // RGB berputar 1x per loop -> seamless
  faceDo(g, 'pz', sx, y0, z + hh, () => {
    const lg = g.createLinearGradient(0, 0, 0, len); for (let k = 0; k <= 4; k++) lg.addColorStop(k / 4, `hsla(${(hue + k * 90) % 360},90%,60%,.95)`);
    rr(g, sw * .3, .8, sw * .4, len - 1.6, .06, lg);
  });
  faceDo(g, 'px', sx + sw, y0, z + hh, () => {
    const lw = 1 / S;
    g.fillStyle = '#1b1e22'; g.fillRect(0, 0, len, hh);
    // panel perak bersudut (atas & bawah) di antara kipas
    const sil = (pts) => { g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); const lg = g.createLinearGradient(0, 0, len, hh); lg.addColorStop(0, '#f2f4f7'); lg.addColorStop(.5, '#b9bfc8'); lg.addColorStop(1, '#e3e6ea'); g.fillStyle = lg; g.fill(); g.strokeStyle = '#6b717d'; g.lineWidth = .8 * lw; g.stroke(); };
    sil([[0, 0], [len, 0], [len, .55], [len * .7, .55], [len * .64, .95], [len * .36, .95], [len * .3, .55], [0, .55]]);
    sil([[0, hh], [len, hh], [len, hh - .55], [len * .72, hh - .55], [len * .66, hh - .95], [len * .34, hh - .95], [len * .28, hh - .55], [0, hh - .55]]);
    // strip RGB di tepi atas
    const lg = g.createLinearGradient(0, 0, len, 0); for (let k = 0; k <= 6; k++) lg.addColorStop(k / 6, `hsl(${(hue + k * 60) % 360},95%,58%)`);
    g.fillStyle = lg; g.fillRect(.3, .58, len - .6, .14);
    text(g, 'FROSTPEAK X-90', len / 2, hh - .62, .34, '#2b2f38', 900, 'center');
    const r = Math.min((hh - 2.1) / 2, len / 6.9), cy = hh / 2;
    [len * .175, len * .5, len * .825].forEach((c, k) => cardFan(g, c, cy, r, angleAt(t, 3, auto) + ph + k * 1.27, spd));
  });
  box(g, x + th * .35, y0 + 6.2, z + hh, th * .3, 1.0, .35, { top:'#24282d', left:'#1b1e22', right:'#15171a', edge:'#0b0c0e' });       // 16-pin
  box(g, x - .1, y0 + len, z - .3, th + .2, .15, hh + .5, { top:'#eef0f3', left:'#d6dade', right:'#b9bfc8', edge:'#8a909c' });
}
function drawGPUSingle(g, t, spd, auto, rig) {   // v30: rig.card/nc/th/hh/D opsional (dual & triple); tanpa itu = single v29 identik
  bgClear(g);
  S = 10; OX = rig.mx; OY = rig.my;
  ui(g, rig, spd);
  const L = 28, D = rig.D || 13, e = .7, Z1 = 6.3, fs = L / 5, Z2 = Z1 + e + fs + .15, HT = Z2 + e;   // panjang, dalam, tinggi rel
  floorShadow(g, -.6, -.6, L + 1.6, D + 2.2);
  // --- sisi belakang + kiri rangka
  extrusion(g, 0, 0, 0, e, e, HT);
  extrusion(g, e, 0, 0, L - 2 * e, e, e); extrusion(g, e, 0, Z1, L - 2 * e, e, e); extrusion(g, e, 0, Z2, L - 2 * e, e, e);
  extrusion(g, 0, e, 0, e, D - 2 * e, e); extrusion(g, 0, e, Z1, e, D - 2 * e, e); extrusion(g, 0, e, Z2, e, D - 2 * e, e);
  extrusion(g, L - e, 0, 0, e, e, HT);
  [3.2, D - 3.9].forEach(y => extrusion(g, e, y, .0, L - 2 * e, .7, .45));             // palang bawah penyangga mobo/PSU
  // --- tingkat bawah: pelat SSD/riser, motherboard, PSU
  box(g, L - 4.1, 2.4, .45, 3.0, 8.2, .12, { top:'#e3e6ea', left:'#cfd4db', right:'#b8bec7', edge:'#8a909c' });
  faceDo(g, 'pz', L - 4.1, 2.4, .57, () => { [[.35, .4], [2.65, .4], [.35, 7.8], [2.65, 7.8]].forEach(([u, v]) => { g.beginPath(); g.arc(u, v, .14, 0, TAU); g.fillStyle = '#8a909c'; g.fill(); });
    rr(g, .7, 2.2, 1.6, 3.6, .15, '#2b2f36'); rr(g, .85, 2.4, 1.3, .5, .08, LIME); });
  const mx = 10.2, my = 1.4, mw = 13.4, md = 11.2;
  box(g, mx, my, .45, mw, md, .18, { top:'#2b3038', left:'#22262c', right:'#1c1f24', edge:'#0f1114' });
  faceDo(g, 'pz', mx, my, .63, () => {
    g.strokeStyle = 'rgba(181,230,29,.18)'; g.lineWidth = 1 / S;
    for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(.6, 1 + k * 1.1); g.lineTo(3 + (k % 3), 1 + k * 1.1); g.lineTo(3.6 + (k % 3), 1.5 + k * 1.1); g.stroke(); }
    rr(g, 1.0, 1.2, mw - 4.5, .5, .1, '#3a3f47');                               // slot PCIe
    rr(g, 1.0, 2.6, mw - 4.5, .5, .1, '#3a3f47');
  });
  [0, 1, 2, 3].forEach(k => box(g, mx + 8.6 + k * .55, my + 5.2, .63, .3, 5.2, .9, { top:k % 2 ? LIME : '#e9ecf0', left:k % 2 ? LIME_D : '#cfd4db', right:k % 2 ? '#6f8f0c' : '#b3bac4', edge:'#2b2f36' }));   // slot RAM
  box(g, mx + 3.2, my + 6.2, .63, 3.2, 3.2, .25, { top:'#c9ced6', left:'#b3bac4', right:'#9aa0ab', edge:'#5d636e' });   // socket CPU
  box(g, mx + 3.0, my + 6.0, .88, 3.6, 3.6, 1.8, { top:'#f4f6f8', left:'#dfe3e8', right:'#c9ced6', edge:'#8a909c' });   // heatsink putih/perak
  faceDo(g, 'pz', mx + 3.0, my + 6.0, 2.68, () => { g.strokeStyle = 'rgba(120,128,142,.55)'; g.lineWidth = 1 / S; for (let u = .35; u < 3.6; u += .4) { g.beginPath(); g.moveTo(u, .2); g.lineTo(u, 3.4); g.stroke(); } });
  faceDo(g, 'py', mx + 3.0, my + 9.6, 2.68, () => { g.strokeStyle = 'rgba(120,128,142,.5)'; g.lineWidth = 1 / S; for (let u = .35; u < 3.6; u += .4) { g.beginPath(); g.moveTo(u, .1); g.lineTo(u, 1.7); g.stroke(); } });
  box(g, mx + .4, my + 6.3, .63, 1.2, 2.6, .9, { top:'#e3e6ea', left:'#cfd4db', right:'#b3bac4', edge:'#5d636e' });     // heatsink VRM
  // PSU (kiri): 150×86×180 mm -> 7.5 × 9 × 4.3
  const px = 1.3, py = 3.5, pw = 7.4, pd = 8.8, ph = 4.2;
  box(g, px, py, .45, pw, pd, ph, { top:'#2f343b', left:'#24282e', right:'#1c1f24', edge:'#0b0c0e' });
  faceDo(g, 'pz', px, py, .45 + ph, () => {
    const cx = pw / 2, cy = pd / 2, r = 3.1, lw = 1 / S;
    g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = '#15171a'; g.fill();
    g.strokeStyle = LIME; g.lineWidth = 2 * lw;
    [.25, .5, .75, 1].forEach(f => { g.beginPath(); g.arc(cx, cy, r * f, 0, TAU); g.stroke(); });
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .25, cy + Math.sin(a) * r * .25); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); }
    g.beginPath(); g.arc(cx, cy, r * .2, 0, TAU); g.fillStyle = LIME; g.fill();
  });
  faceDo(g, 'py', px, py + pd, .45 + ph, () => {                                         // muka depan: label 1250W + badge lime
    rr(g, .5, .7, 3.4, 1.1, .15, '#15171a');
    text(g, '1250W', 2.2, 1.55, .85, LIME, 900, 'center');
    rr(g, 4.4, .75, 2.3, 1.0, .5, LIME); text(g, 'VOLTA', 5.55, 1.5, .6, '#1d2408', 900, 'center');
    g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1 / S; for (let u = .6; u < pw - .5; u += .35) { g.beginPath(); g.moveTo(u, 2.4); g.lineTo(u, ph - .4); g.stroke(); }
  });
  faceDo(g, 'px', px + pw, py, .45 + ph, () => {                                         // sisi kanan: konektor modular lime
    for (let r2 = 0; r2 < 2; r2++) for (let k = 0; k < 5; k++) { rr(g, .8 + k * 1.5, .9 + r2 * 1.3, 1.1, .8, .1, LIME); rr(g, .95 + k * 1.5, 1.05 + r2 * 1.3, .8, .5, .06, '#4b5a12'); }
  });
  // kabel daya hitam bersleeve: PSU -> konektor 8-pin GPU (naik di belakang)
  // --- tingkat atas: rel penyangga GPU
  extrusion(g, e, 1.6, Z1, L - 2 * e, .7, e); extrusion(g, e, D - 2.3, Z1, L - 2 * e, .7, e);
  const NC = rig.nc || 6, th = rig.th || 1.5, len = D - 1.6, hh = rig.hh || 5.0, pitch = rig.nc ? (L - 2 * e - 1.8 - th) / (NC - 1) : (L - 2 * e - th) / 5.35;
  const gx = k => e + .9 + k * pitch;
  for (let k = 0; k < NC; k++) {
    strand(g, cub3([px + pw, py + 1.2 + k * .25, 2.0 + k * .3], [gx(k) - 1, 2.2, 3.5], [gx(k) + th / 2, 6.6, Z1 + e + hh + 2.5], [gx(k) + th / 2, .8 + 6.85, Z1 + e + hh + .35], 24), 1.6, '#24282d', '#0b0c0e');
  }
  for (let k = 0; k < NC; k++) (rig.card || gpuBlower)(g, gx(k), .8, Z1 + e, th, len, hh, t, spd, auto, k * 1.37 + .5, k);
  // heat dari atas GPU
  const a = iso(gx(0), .8, Z1 + e + hh), b = iso(gx(NC - 1) + th, .8 + len, Z1 + e + hh);
  streaksUp(g, a[0] - 10, b[0] + 30, Math.min(a[1], b[1]) + 30, 110, t, spd, '#f39a3c', 16, 5);
  // --- sisi kanan + depan rangka
  extrusion(g, L - e, e, 0, e, D - 2 * e, e); extrusion(g, L - e, e, Z1, e, D - 2 * e, e); extrusion(g, L - e, e, Z2, e, D - 2 * e, e);
  extrusion(g, 0, D - e, 0, e, e, HT);
  extrusion(g, e, D - e, 0, L - 2 * e, e, e); extrusion(g, e, D - e, Z1, L - 2 * e, e, e);
  for (let k = 0; k < 5; k++) caseFanLime(g, k * fs, D, Z1 + e + .07, fs, .55, t, spd, auto, k * .83 + .4);
  extrusion(g, e, D - e, Z2, L - 2 * e, e, e);
  extrusion(g, L - e, D - e, 0, e, e, HT);
  [[0, D], [L - e, D]].forEach(([x, y]) => box(g, x - .1, y - e - .1, -.01, e + .2, e + .2, .12, { top:'#1c1f24', left:'#15171a', right:'#101215', edge:'#0b0c0e' }));   // kaki
}

/* ============================================================
   6) Rig 2 — ASIC HashBrick (v24: gaya casing aluminium persegi, kipas di kedua ujung, merek fiktif)
   Sumbu panjang = y, ujung kipas depan menghadap kiri-bawah (+y) seperti muka tile lain.
   ============================================================ */
function wireGuard(g, w, h, lw) {
  // kawat krom: ring konsentris + silang X + 4 sekrup (koordinat lokal muka kipas)
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .45;
  const wire = (fn, k = 1) => { g.strokeStyle = 'rgba(80,88,100,.85)'; g.lineWidth = 2.1 * lw * k; fn(); g.stroke(); g.strokeStyle = '#f7f9fb'; g.lineWidth = 1.1 * lw * k; fn(); g.stroke(); };
  [.22, .45, .68, .9].forEach(f => wire(() => { g.beginPath(); g.arc(cx, cy, R * f, 0, TAU); }));
  const m = .62;
  wire(() => { g.beginPath(); g.moveTo(m, m); g.lineTo(w - m, h - m); g.moveTo(w - m, m); g.lineTo(m, h - m); }, 1.15);
  [[m, m], [w - m, m], [m, h - m], [w - m, h - m]].forEach(([u, v]) => {
    const sg = g.createRadialGradient(u - .06, v - .06, 0, u, v, .22); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#9aa0ab');
    g.beginPath(); g.arc(u, v, .21, 0, TAU); g.fillStyle = sg; g.fill(); g.strokeStyle = '#6b717d'; g.lineWidth = .7 * lw; g.stroke();
    g.beginPath(); g.moveTo(u - .1, v); g.lineTo(u + .1, v); g.stroke();
  });
}
function drawASIC(g, t, spd, auto, rig) {
  bgClear(g);
  S = 12; OX = 240; OY = 236;
  ui(g, rig, spd);
  asicUnit(g, t, spd, auto);
}
// v25: tile ASIC ganda — 2 unit HashBrick berdampingan (sumbu x), sedikit bergeser ke belakang, fase kipas/LED/partikel beda
function drawASIC2(g, t, spd, auto, rig) {
  bgClear(g);
  S = 12; OX = 240; OY = 236;
  ui(g, rig, spd);
  const ox = OX, oy = OY, at = (X, Y) => { OX = ox + (X - Y) * CO * S; OY = oy + (X + Y) * SI * S; };
  at(0, 0);    asicUnit(g, t, spd, auto, { fan:.7,  led:0,   s1:6,  s2:7 });
  at(7.3, -1.6); asicUnit(g, t, spd, auto, { fan:2.35, led:.45, s1:16, s2:17 });
  OX = ox; OY = oy;
}
function asicUnit(g, t, spd, auto, o = { fan:.7, led:0, s1:6, s2:7 }) {
  const W = 5.8, L = 13.5, H = 5.8, fd = 1.35;                // casing: lebar x, panjang y, tinggi z; kipas tebal
  const AL = { top:'#e4e7eb', left:'#d6dade', right:'#c2c7ce', edge:'#9aa0ab' };   // aluminium brushed
  const FR = { top:'#e6d5ba', left:VOL.frame, right:'#c4ad8a', edge:'#a8916f' };    // frame kipas krem (gaya krem klasik)
  const DARK = { top:'#4a505b', left:'#3a3f48', right:'#2f343c', edge:'#262a31' };
  floorShadow(g, -.6, -fd - .6, W + 1.6, L + 2 * fd + 1.4);
  // panas keluar di ujung belakang (-y, kanan-atas layar), di belakang unit
  const ex = iso(W / 2, -fd, H * .55);
  streaksDir(g, ex[0] + 2, ex[1] - 4, 40, CO, -SI, 34, t, spd, '#f39a3c', 12, o.s1);
  // kabel PCIe: naik melengkung dari konektor atas lalu turun di sisi belakang (-x) ke lantai
  const cy = [2.0, 4.3, 6.6, 8.9];
  const cab = k => cub3([W - 1.55, cy[k] + .55, H + .55], [W - 1.2, cy[k] + .9, H + 3.6 - (k % 2) * .5], [-1.4, cy[k] + 1.6, H + 2.6 - (k % 2) * .4], [-1.0, cy[k] + 1.9, .3]);
  const CB = (p, k) => strand(g, p, 3.8, k % 2 ? '#e9ecf0' : '#dfe3e8', '#8f96a2');
  cy.forEach((_, k) => CB(cab(k), k));                                              // ruas belakang (tertutup casing)
  // kipas belakang (hanya frame atas & samping terlihat)
  box(g, 0, -fd, 0, W, fd, H, FR);
  faceDo(g, 'pz', 0, -fd, H, () => { [[.35, .35], [W - .35, .35]].forEach(([u, v]) => { g.beginPath(); g.arc(u, v + .3, .16, 0, TAU); g.fillStyle = VOL.pad; g.fill(); }); });
  // casing aluminium
  box(g, 0, 0, 0, W, L, H, AL);
  faceDo(g, 'px', W, 0, H, () => {                                                    // sisi panjang: brushed + 2 alur + teks emboss
    g.lineWidth = .6 / S; for (let v = .25, i = 0; v < H - .1; v += .16, i++) { g.strokeStyle = i % 3 ? 'rgba(255,255,255,.35)' : 'rgba(140,148,160,.22)'; g.beginPath(); g.moveTo(.1, v); g.lineTo(L - .1, v); g.stroke(); }
    [H * .3, H * .68].forEach(v => { rr(g, .4, v - .09, L - .8, .18, .09, '#a9afb9'); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1 / S; g.beginPath(); g.moveTo(.5, v + .14); g.lineTo(L - .5, v + .14); g.stroke(); });
    g.save(); g.translate(L, 0); g.scale(-1, 1);                                     // baca dari kiri ke kanan (arah -y)
    text(g, 'HASHBRICK', L / 2 + .04, H * .53 + .05, .95, 'rgba(255,255,255,.9)', 900, 'center');   // emboss: highlight
    text(g, 'HASHBRICK', L / 2, H * .53, .95, '#aeb4be', 900, 'center');
    g.restore();
  });
  faceDo(g, 'pz', 0, 0, H, () => { g.lineWidth = .6 / S; for (let u = .3, i = 0; u < W - .1; u += .2, i++) { g.strokeStyle = i % 3 ? 'rgba(255,255,255,.4)' : 'rgba(150,158,170,.2)'; g.beginPath(); g.moveTo(u, .1); g.lineTo(u, L - .1); g.stroke(); } });
  // konektor 6-pin hitam di atas
  cy.forEach(y => box(g, W - 2.1, y, H, 1.1, 1.1, .55, DARK));
  // kotak kontrol kecil di atas, di ujung kipas depan
  const kx = .5, ky = L - 3.0, kw = 3.4, kd = 2.8, kh = 1.1;
  box(g, kx, ky, H, kw, kd, kh, { top:'#d9dde2', left:'#cdd2d8', right:'#b8bec6', edge:'#8f96a2' });
  faceDo(g, 'py', kx, ky + kd, H + kh, () => {
    rr(g, .25, .3, .8, .16, .05, '#2f343c');                                         // slot SD
    g.beginPath(); g.arc(1.45, .38, .13, 0, TAU); g.fillStyle = '#c96f00'; g.fill();  // tombol IP
    rr(g, 1.9, .2, .85, .65, .06, '#2f343c'); rr(g, 2.05, .3, .55, .3, .04, '#4a505b');   // port LAN
    text(g, 'SD', .3, .82, .2, '#6b717d', 800); text(g, 'IP', 1.36, .82, .2, '#6b717d', 800);
  });
  [[P.green, 'N', .9], ['#e5484d', 'F', ((t / T * 4 + o.led) % 1) < .5 ? .9 : .15]].forEach(([c, _, on], k) => { const q = iso(kx + 2.95 - k * .0, ky + kd, H + .3 + k * .32); ledGlow(g, q[0] + k * 0, q[1], 1.6, c, k ? on : (.6 + .4 * Math.sin(TAU * t / T * 2 + o.led * TAU))); });
  cy.forEach((_, k) => CB(cab(k).filter(q => q[0] > -.05 && q[2] > H - .05), k));   // ruas di atas casing
  // kipas depan: frame krem tebal + bilah + kawat krom
  box(g, 0, L, 0, W, fd, H, FR);
  faceDo(g, 'py', 0, L + fd, H, () => {
    const c = .55, m = .1, w = W, h = H;
    g.beginPath(); g.moveTo(m + c, m); g.lineTo(w - m - c, m); g.lineTo(w - m, m + c); g.lineTo(w - m, h - m - c); g.lineTo(w - m - c, h - m); g.lineTo(m + c, h - m); g.lineTo(m, h - m - c); g.lineTo(m, m + c); g.closePath();
    g.fillStyle = VOL.frame; g.fill(); g.strokeStyle = 'rgba(150,125,90,.8)'; g.lineWidth = .8 / S; g.stroke();
    fanVol(g, w / 2, h / 2, Math.min(w, h) * .445, angleAt(t, 2, auto) + o.fan, spd, 9, 1);
    [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(([u, v, sx, sy]) => {
      const s = .8; g.beginPath(); g.moveTo(u + sx * c, v); g.lineTo(u + sx * s * 1.25, v); g.lineTo(u + sx * s * 1.25, v + sy * s * .55); g.lineTo(u + sx * s * .55, v + sy * s * 1.25); g.lineTo(u, v + sy * s * 1.25); g.lineTo(u, v + sy * c); g.closePath();
      g.fillStyle = VOL.pad; g.fill();
    });
    wireGuard(g, w, h, 1 / S);
  });
  // udara masuk ke kipas depan
  const fc = iso(W / 2, L + fd, H / 2);
  streaksDir(g, fc[0] - CO * 44, fc[1] + SI * 44, 46, CO, -SI, 30, t, spd, '#f39a3c', 10, o.s2);
}

/* ============================================================
   6b) v26 — 5 tile model ASIC (HashBrick H1 / H3 Pro / H19 XP / H4 / H5 Hydro)
   Gambar orisinal; foto referensi hanya untuk proporsi/siluet. Satuan 1 = 25 mm, skala sama (S = 12) untuk semua model.
   Sumbu panjang = y; muka depan (+y) menghadap kiri-bawah seperti tile lain.
   ============================================================ */
const FRV = { top:'#3a3f47', left:'#2c3036', right:'#22262b', edge:'#121417' };   // v27: frame kipas hitam (gaya kipas miner asli)
const DK6 = { top:'#4a505b', left:'#3a3f48', right:'#2f343c', edge:'#262a31' };
function chamferPath(g, w, h, c, m) {
  g.beginPath(); g.moveTo(m + c, m); g.lineTo(w - m - c, m); g.lineTo(w - m, m + c); g.lineTo(w - m, h - m - c); g.lineTo(w - m - c, h - m); g.lineTo(m + c, h - m); g.lineTo(m, h - m - c); g.lineTo(m, m + c); g.closePath();
}
// kipas utama: frame krem tebal + bilah oranye + kawat krom (muka +y)
function bigFan(g, x, y, z, fs, fd, t, spd, auto, ph) {
  box(g, x, y, z, fs, fd, fs, FRV);
  faceDo(g, 'py', x, y + fd, z + fs, () => {
    const q = fs / 5.8, c = .55 * q, m = .1 * q;
    chamferPath(g, fs, fs, c, m); g.fillStyle = '#2a2e34'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = .8 / S; g.stroke();
    fanVol(g, fs / 2, fs / 2, fs * .445, angleAt(t, 2, auto) + ph, spd, 9, 1, { black:true });
    [[m, m, 1, 1], [fs - m, m, -1, 1], [m, fs - m, 1, -1], [fs - m, fs - m, -1, -1]].forEach(([u, v, sx, sy]) => {
      const s = .8 * q; g.beginPath(); g.moveTo(u + sx * c, v); g.lineTo(u + sx * s * 1.25, v); g.lineTo(u + sx * s * 1.25, v + sy * s * .55); g.lineTo(u + sx * s * .55, v + sy * s * 1.25); g.lineTo(u, v + sy * s * 1.25); g.lineTo(u, v + sy * c); g.closePath();
      g.fillStyle = '#3d424a'; g.fill();
    });
    wireGuard(g, fs, fs, 1 / S);
  });
}
function rearFan(g, x, z, fs, fd) {
  box(g, x, -fd, z, fs, fd, fs, FRV);
  faceDo(g, 'pz', x, -fd, z + fs, () => { [[.3, .3], [fs - .3, .3]].forEach(([u, v]) => { g.beginPath(); g.arc(u, v + fd * .3, .14, 0, TAU); g.fillStyle = '#4a505b'; g.fill(); }); });
}
// kipas kecil PSU (lokal muka): ring abu + bilah + 2 ring kawat
function smallFan(g, cx, cy, r, t, auto, spd, ph) {
  fanVol(g, cx, cy, r, angleAt(t, 2, auto) + ph, spd, 7, 1, { plain:true, black:true });
  [.55, .95].forEach(f => { g.beginPath(); g.arc(cx, cy, r * f, 0, TAU); g.strokeStyle = 'rgba(80,88,100,.8)'; g.lineWidth = 1.6 / S; g.stroke(); g.strokeStyle = '#f7f9fb'; g.lineWidth = .8 / S; g.stroke(); });
  g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.strokeStyle = 'rgba(80,88,100,.8)'; g.lineWidth = 1.4 / S; g.stroke(); g.strokeStyle = '#f7f9fb'; g.lineWidth = .7 / S; g.stroke();
}
function acSocket(g, u, v, w, h, green) {
  rr(g, u, v, w, h, .08, '#2f343c'); rr(g, u + w * .18, v + h * .2, w * .64, h * .6, .05, green ? '#2fbf71' : '#4a505b');
  g.fillStyle = '#1c1f25'; [.38, .62].forEach(f => g.fillRect(u + w * f - .05, v + h * .38, .1, h * .24));
}
function ledPanel(g, u, v, t, ph) {   // LAN + tombol IP + LED Normal/Fault (lokal muka)
  rr(g, u, v, .8, .6, .06, '#2f343c'); rr(g, u + .14, v + .1, .52, .3, .04, '#4a505b');
  g.beginPath(); g.arc(u + 1.15, v + .3, .11, 0, TAU); g.fillStyle = '#c96f00'; g.fill();
  const on = ((t / T * 4 + ph) % 1) < .5;
  g.beginPath(); g.arc(u + 1.5, v + .18, .09, 0, TAU); g.fillStyle = hexA('#2fbf71', .55 + .45 * Math.sin(TAU * t / T * 2 + ph * TAU) ** 2); g.fill();
  g.beginPath(); g.arc(u + 1.5, v + .44, .09, 0, TAU); g.fillStyle = on ? '#e5484d' : '#7a3a3c'; g.fill();
}
function brushed(g, plane, x, y, z, len, hgt, along) {   // tekstur aluminium brushed
  faceDo(g, plane, x, y, z, () => {
    g.lineWidth = .6 / S;
    if (along === 'u') for (let v = .2, i = 0; v < hgt - .1; v += .17, i++) { g.strokeStyle = i % 3 ? 'rgba(255,255,255,.35)' : 'rgba(140,148,160,.2)'; g.beginPath(); g.moveTo(.1, v); g.lineTo(len - .1, v); g.stroke(); }
    else for (let u = .2, i = 0; u < len - .1; u += .2, i++) { g.strokeStyle = i % 3 ? 'rgba(255,255,255,.4)' : 'rgba(150,158,170,.2)'; g.beginPath(); g.moveTo(u, .1); g.lineTo(u, hgt - .1); g.stroke(); }
  });
}
/* v1202b: PRO=true while a PRO chassis is drawn: charcoal/gold nameplates + gold trim.
   Every HashBrick gets a coin identity badge on the +x face (u runs right-to-left, so glyphs are flipped):
   regular = Dogecoin Ð on a gold coin (Scrypt / DOGE); PRO = Bitcoin ₿ on an orange coin (SHA-256 / BTC). */
let PRO = false;
const GOLD = '#d9a521', GOLD_L = '#f6dc7e', GOLD_D = '#8f6a10';
function proFitText(g, label, cx, y, w, size) {
  g.font = `900 ${size}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  const mw = g.measureText(label).width, fit = Math.min(size, size * (w * .86) / Math.max(mw, .001));
  text(g, label, cx, y, fit, GOLD_L, 900, 'center');
}
function proPlate(g, x, y, w, h) {
  rr(g, x, y, w, h, .08, '#23262d');
  g.strokeStyle = GOLD; g.lineWidth = Math.max(.9 / S, .03); g.beginPath(); g.roundRect ? g.roundRect(x + .03, y + .03, w - .06, h - .06, .06) : g.rect(x + .03, y + .03, w - .06, h - .06); g.stroke();
}
function proLabel(label) { return label.replace(/\s*PRO$/, ''); }   // v1205: PRO word lives on the top face, plates show model name only
function modelTag(g, x, y, w, h, label, size) {   // nameplate kuning di muka depan (+y)
  if (PRO) { proPlate(g, x, y, w, h); proFitText(g, proLabel(label), x + w / 2, y + h * .72, w, size); return; }
  rr(g, x, y, w, h, .06, '#f2c230');
  text(g, label, x + w / 2, y + h * .74, size, '#2b2f38', 900, 'center');
}
function coinDisc(g, r, light, mid, dark) {
  g.beginPath(); g.arc(0, .07 * r, r * 1.08, 0, TAU); g.fillStyle = 'rgba(40,44,52,.30)'; g.fill();
  const gr = g.createRadialGradient(-r * .32, -r * .34, r * .08, 0, 0, r);
  gr.addColorStop(0, light); gr.addColorStop(.55, mid); gr.addColorStop(1, dark);
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = gr; g.fill();
  g.lineWidth = Math.max(r * .11, .05); g.strokeStyle = dark; g.stroke();
  // milled rim
  g.save();
  g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = Math.max(r * .028, .018);
  for (let i = 0; i < 28; i++) {
    const a = i * TAU / 28, c = Math.cos(a), s = Math.sin(a);
    g.beginPath(); g.moveTo(c * r * .90, s * r * .90); g.lineTo(c * r * .99, s * r * .99); g.stroke();
  }
  g.restore();
  g.beginPath(); g.arc(0, 0, r * .78, 0, TAU);
  g.lineWidth = Math.max(r * .05, .025); g.strokeStyle = 'rgba(0,0,0,.18)'; g.stroke();
}
function glyphDoge(g, s) {
  // Dogecoin Ð (eth): solid rounded D + one bar through the stem, even-odd hole.
  const stemL = -s * .28, stemR = -s * .06, yT = -s * .44, yB = s * .44;
  g.beginPath();
  g.moveTo(stemL, yT); g.lineTo(stemR, yT);
  g.bezierCurveTo(s * .58, yT, s * .58, yB, stemR, yB);
  g.lineTo(stemL, yB); g.closePath();
  const hL = stemR + s * .03, hT = yT + s * .18, hB = yB - s * .18;
  g.moveTo(hL, hT); g.lineTo(hL, hB);
  g.bezierCurveTo(s * .30, hB, s * .30, hT, hL, hT);
  g.closePath();
  g.fill('evenodd');
  g.fillRect(-s * .46, -s * .09, s * .46, s * .18);
}
function glyphBtc(g, s) {
  // Bitcoin ₿: B + two bars that cross the stem and stick out left, slight clockwise tilt.
  g.save(); g.rotate(14 * Math.PI / 180);
  const stemL = -s * .18, stemR = 0, yT = -s * .44, yB = s * .44, yM = 0;
  g.beginPath();
  g.moveTo(stemL, yT); g.lineTo(stemR, yT);
  g.bezierCurveTo(s * .48, yT, s * .48, yM, stemR, yM);
  g.bezierCurveTo(s * .56, yM, s * .56, yB, stemR, yB);
  g.lineTo(stemL, yB); g.closePath();
  const hL = stemR + s * .03;
  g.moveTo(hL, yT + s * .15); g.lineTo(hL, yM - s * .09);
  g.bezierCurveTo(s * .22, yM - s * .09, s * .22, yT + s * .15, hL, yT + s * .15);
  g.closePath();
  g.moveTo(hL, yM + s * .09); g.lineTo(hL, yB - s * .15);
  g.bezierCurveTo(s * .26, yB - s * .15, s * .26, yM + s * .09, hL, yM + s * .09);
  g.closePath();
  g.fill('evenodd');
  g.fillRect(-s * .40, -s * .22, s * .44, s * .13);
  g.fillRect(-s * .40, s * .07, s * .44, s * .13);
  g.fillRect(stemL - s * .08, yT - s * .09, s * .30, s * .11);
  g.fillRect(stemL - s * .08, yB - s * .02, s * .30, s * .11);
  g.restore();
}
function coinBadge(g, cu, cv, r, kind) {
  g.save(); g.translate(cu, cv); g.scale(-1, 1);   // flip so the mark reads left→right on the +x face
  if (kind === 'btc') {
    coinDisc(g, r, '#ffd08a', '#f7931a', '#c4680a');
    g.fillStyle = '#ffffff';
    glyphBtc(g, r * .86);
  } else {
    coinDisc(g, r, '#ffe07a', '#e8b923', '#9a7a12');
    g.fillStyle = '#5a3d08';
    glyphDoge(g, r * .86);
  }
  g.restore();
}

/* v1205c: 'PRO' uses the same emboss as HASHBRICK, on the same +x face, below it and offset right.
   Size is 1.08 × the model's HASHBRICK font size (1.2 then −10%). opt.gap / opt.v / opt.cx nudge per model. */
function embossText(g, txt, x, y, size) {
  text(g, txt, x + .04, y + .05, size, 'rgba(255,255,255,.9)', 900, 'center');
  text(g, txt, x, y, size, 'rgba(150,158,170,.85)', 900, 'center');
}
function sideProText(g, Lb, hbV, hbSize, opt) {
  if (!PRO) return;
  opt = opt || {};
  const size = hbSize * 1.08;
  const v = opt.v != null ? opt.v : hbV + (opt.gap != null ? opt.gap : .25) + size * .72;
  embossX(g, Lb, 0, 'PRO', v, size, Lb / 2 + (opt.cx == null ? 1.7 : opt.cx));
}
function asicSideExtras(g, Lb, M) {   // gold trim (PRO only) + coin badge near the rear, clear of HASHBRICK / nameplate
  const H = M.H;
  if (M.pro) {
    [[0, .3], [H - .3, .3]].forEach(([v, h]) => { rr(g, 0, v, Lb, h, .05, GOLD); rr(g, 0, v, Lb, h * .38, .05, GOLD_L); });
  }
  /* v1205: coin badges removed (no Doge / BTC logos on any HashBrick) */
}
function modelTagX(g, x, y, w, h, label, size) {   // nameplate di muka +x: di-flip agar terbaca kiri→kanan di layar
  if (PRO) {
    const px = x - w * .3, pw = w * 1.3;
    proPlate(g, px, y, pw, h);
    g.save(); g.translate(px + pw / 2, y + h * .72); g.scale(-1, 1); proFitText(g, proLabel(label), 0, 0, pw, size); g.restore();
    return;
  }
  rr(g, x, y, w, h, .06, '#f2c230');
  g.save(); g.translate(x + w / 2, y + h * .74); g.scale(-1, 1);
  text(g, label, 0, 0, size, '#2b2f38', 900, 'center');
  g.restore();
}
function embossX(g, L, H, txt, v, size, cx) {   // teks emboss di muka +x (dibaca kiri→kanan)
  g.save(); g.translate(L, 0); g.scale(-1, 1);
  embossText(g, txt, cx == null ? L / 2 : cx, v, size);
  g.restore();
}
function fanLoom(g, x, y, z0, z1, t) {   // kabel kipas pilin warna-warni
  const pts = cub3([x, y, z1], [x + .5, y + .5, z1 - (z1 - z0) * .3], [x - .3, y + .4, z0 + (z1 - z0) * .3], [x + .2, y, z0]).map(q => iso(...q));
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const path = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
  path(); g.strokeStyle = '#2f343c'; g.lineWidth = 3.2; g.stroke();
  ['#3b82f6', '#f2c230', '#e5484d', '#f3f4f6'].forEach((c, k) => { path(); g.setLineDash([2.2, 6.6]); g.lineDashOffset = -k * 2.2; g.strokeStyle = c; g.lineWidth = 2.2; g.stroke(); });
  g.restore();
}
// selang bening dengan aliran animasi (pola dash bergeser 1 periode per loop -> seamless)
function hose(g, pts3, t, flowCol, ph) {
  const p = pts3.map(q => iso(...q));
  const path = () => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const HK = 1.1 * 1.2;   // v32: +10%, v33: +20% lagi
  path(); g.strokeStyle = '#9aa3b0'; g.lineWidth = 5.2 * HK; g.stroke();
  path(); g.strokeStyle = '#f4f7fa'; g.lineWidth = 4.0 * HK; g.stroke();
  path(); g.setLineDash([.8, 1.6]); g.lineDashOffset = 0; g.strokeStyle = 'rgba(150,160,175,.45)'; g.lineWidth = 4.0 * HK; g.stroke();   // rusuk spiral
  path(); g.setLineDash([3, 6]); g.lineDashOffset = -(t / T) * 9 * 2 - ph * 9; g.strokeStyle = hexA(flowCol, .95); g.lineWidth = 2.3 * HK; g.stroke();   // aliran cairan
  path(); g.setLineDash([]); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1 * HK; g.translate(-.6 * HK, -.9 * HK); g.stroke();
  g.restore();
}
// v33: konektor bulat (quick-disconnect) — silinder isometrik logam perak dengan collar
function hull2(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const QD = { hi:'#f7f9fb', mid:'#c9ced6', lo:'#8a919c', edge:'#6b717d', cap:'#e3e6ea' };
function cylBody(g, ring0, ring1, gA, gB, C) {               // isi selubung silinder dari 2 ring titik layar
  const H = hull2(ring0.concat(ring1));
  g.beginPath(); H.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  const lg = g.createLinearGradient(gA[0], gA[1], gB[0], gB[1]);
  lg.addColorStop(0, C.lo); lg.addColorStop(.35, C.hi); lg.addColorStop(.6, C.mid); lg.addColorStop(1, C.lo);
  g.fillStyle = lg; g.fill(); g.strokeStyle = C.edge; g.lineWidth = .8; g.stroke();
}
function cylY(g, x, y, z, r, len, C = QD) {                  // silinder sumbu +y
  const ring = yy => { const o = []; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; o.push(iso(x + r * Math.cos(a), yy, z + r * Math.sin(a))); } return o; };
  cylBody(g, ring(y), ring(y + len), iso(x, y + len / 2, z + r), iso(x, y + len / 2, z - r), C);
  faceDo(g, 'py', x, y + len, z, () => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = C.cap; g.fill(); g.strokeStyle = C.edge; g.lineWidth = .8 / S; g.stroke(); });
}
function cylZ(g, x, y, z, r, h, C = QD) {                    // silinder tegak sumbu +z
  const ring = zz => { const o = []; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; o.push(iso(x + r * Math.cos(a), y + r * Math.sin(a), zz)); } return o; };
  const L = iso(x - r * .7071, y + r * .7071, z + h / 2), Rr = iso(x + r * .7071, y - r * .7071, z + h / 2);
  cylBody(g, ring(z), ring(z + h), L, Rr, C);
  faceDo(g, 'pz', x, y, z + h, () => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = C.cap; g.fill(); g.strokeStyle = C.edge; g.lineWidth = .8 / S; g.stroke(); });
}
function fitting(g, x, y, z, len) {   // v33: fitting bulat menonjol ke +y: badan + collar + nosel
  const a = .3 * 1.1 * 1.2;
  cylY(g, x, y, z, a, len * .5);
  cylY(g, x, y + len * .5, z, a * 1.2, len * .22);                                  // collar quick-disconnect
  faceDo(g, 'py', x, y + len * .72, z, () => { g.beginPath(); g.arc(0, 0, a * 1.2, Math.PI * 1.05, Math.PI * 1.7); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2 / S; g.stroke(); });
  cylY(g, x, y + len * .72, z, a * .82, len * .28);                                 // nosel tempat selang masuk
  faceDo(g, 'py', x, y + len, z, () => { g.beginPath(); g.arc(0, 0, a * .5, 0, TAU); g.fillStyle = '#6b717d'; g.fill(); });
}
function coupling(g, x, y) {          // v33: kopling cepat bulat di lantai (badan + collar + topi)
  const r = .44 * 1.2;
  cylZ(g, x, y, 0, r, .5);
  cylZ(g, x, y, .5, r * 1.12, .2);
  cylZ(g, x, y, .7, r * .78, .3);
  faceDo(g, 'pz', x, y, 1.0, () => { g.beginPath(); g.arc(0, 0, r * .4, 0, TAU); g.fillStyle = '#6b717d'; g.fill(); });
}

function asicModel(g, t, spd, auto, M) {
  PRO = !!M.pro;
  try { asicModel0(g, t, spd, auto, M); } finally { PRO = false; }
}
function asicModel0(g, t, spd, auto, M) {
  const { W, L, H, fd = 0, fs = 0, rows = 0 } = M;
  const Lb = L - 2 * fd, C = M.col;
  const fz = k => (H - (M.topH || 0) - rows * fs) / 2 + k * fs;          // fan bertumpuk, di tengah tinggi badan
  floorShadow(g, -.6, -fd - .6, W + 1.4, L + 1.6 + (M.hyd ? 2 : 0));
  // panas keluar di belakang (per baris kipas)
  for (let k = 0; k < rows; k++) { const ex = iso(fs / 2, -fd, fz(k) + fs * .55); streaksDir(g, ex[0] + 2, ex[1] - 4, 26 + fs * 2.4, CO, -SI, 30, t, spd, '#f39a3c', 9, M.seed + k * 3); }
  for (let k = 0; k < rows; k++) rearFan(g, 0, fz(k), fs, fd);
  const pcieY = M.pro && M.pcieY ? M.pcieY : [1.6, 3.9, 6.2, 8.5];   // v1205: PRO H1 packs the 4 PCIe cables toward the front so the top has room for the PRO lettering
  const cab = k => cub3([W - 1.55, pcieY[k] + .55, H + .5], [W - 1.2, pcieY[k] + .9, H + 3.2 - (k % 2) * .5], [-1.3, pcieY[k] + 1.5, H + 2.3 - (k % 2) * .4], [-1.0, pcieY[k] + 1.8, .3]);
  const CB = (p, k) => strand(g, p, 3.6, k % 2 ? '#e9ecf0' : '#dfe3e8', '#8f96a2');
  if (M.pcie) pcieY.forEach((_, k) => CB(cab(k), k));
  // badan
  box(g, 0, 0, 0, W, Lb, H, C);
  brushed(g, 'px', W, 0, H, Lb, H, 'u'); brushed(g, 'pz', 0, 0, H, W, Lb, 'v');
  faceDo(g, 'px', W, 0, H, () => { M.side(g, Lb); asicSideExtras(g, Lb, M); });
  /* v1205c: PRO lettering is on the HASHBRICK (+x) face, not the top */
  if (M.top) M.top(g, Lb, t);
  if (M.pcie) {
    pcieY.forEach(y => box(g, W - 2.1, y, H, 1.1, 1.1, .5, DK6));
    const kx = .4, ky = Lb - 2.7, kw = 3.2, kd = 2.5, kh = 1.0;                       // kotak kontrol di atas
    box(g, kx, ky, H, kw, kd, kh, { top:'#d9dde2', left:'#cdd2d8', right:'#b8bec6', edge:'#8f96a2' });
    faceDo(g, 'py', kx, ky + kd, H + kh, () => { rr(g, .2, .3, .7, .14, .04, '#2f343c'); ledPanel(g, 1.1, .2, t, M.seed * .1); });
    pcieY.forEach((_, k) => CB(cab(k).filter(q => q[0] > -.05 && q[2] > H - .05), k));
  }
  // muka depan (casing) + panel PSU/kontrol
  faceDo(g, 'py', 0, Lb, H, () => { M.front(g, t, spd, auto, M); if (M.pro) { rr(g, 0, 0, W, .3, .05, GOLD); rr(g, 0, 0, W, .12, .05, GOLD_L); } });
  for (let k = 0; k < rows; k++) bigFan(g, 0, Lb, fz(k), fs, fd, t, spd, auto, M.ph[k]);
  if (M.after) M.after(g, t, spd, auto, Lb, M);
  for (let k = 0; k < rows; k++) { const fc = iso(fs / 2, Lb + fd, fz(k) + fs / 2); streaksDir(g, fc[0] - CO * 40, fc[1] + SI * 40, 22 + fs * 3, CO, -SI, 26, t, spd, '#f39a3c', 7, M.seed + 20 + k); }
}
const AL6 = { top:'#e4e7eb', left:'#d6dade', right:'#c2c7ce', edge:'#9aa0ab' };
const WH6 = { top:'#f6f7f9', left:'#eceef1', right:'#d9dde3', edge:'#a9afba' };
const GR6 = { top:'#d7dbe0', left:'#c8cdd3', right:'#b3b9c1', edge:'#8a909c' };
const MODELS = {
  h9: { W:5.4, L:14, H:6.3, fd:1.2, fs:5.2, rows:1, ph:[.9], col:AL6, pcie:true, seed:31,
    side: (g, Lb) => { const H = 6.3; [H * .3, H * .68].forEach(v => { rr(g, .4, v - .09, Lb - .8, .18, .09, '#a9afb9'); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1 / S; g.beginPath(); g.moveTo(.5, v + .14); g.lineTo(Lb - .5, v + .14); g.stroke(); }); embossX(g, Lb, H, 'HASHBRICK', H * .53, .85); sideProText(g, Lb, H * .53, .85, { gap:.10 }); modelTagX(g, Lb - 2.0, 5.15, 1.5, .55, 'H1', .4); },
    front: () => {} },
  h17: { W:7.1, L:11.9, H:11.9, topH:1.1, fd:1.5, fs:4.8, rows:2, ph:[.3, 1.9], col:WH6, seed:41,
    side: (g, Lb) => {
      embossX(g, Lb, 10.8, 'HASHBRICK', 8.2, .9);
      sideProText(g, Lb, 8.2, .9);   // v1205c: same H3 composition, size now ×1.08
      modelTagX(g, Lb - 2.6, 9.7, 2.4, .58, 'H3', .36);
    },
    top: (g, Lb, t) => {                                                                // kotak kontrol di atas: duduk di plat atas (z=H), sejajar, tidak menembus
      const H = 11.9, kh = 1.1;
      box(g, .3, Lb - 3.9, H, 6.5, 3.6, kh, { top:'#f3f4f6', left:'#e7e9ed', right:'#d3d7de', edge:'#a9afba' });
      faceDo(g, 'py', .3, Lb - .3, H + kh, () => { rr(g, .3, .3, .7, .14, .04, '#2f343c'); ledPanel(g, 1.5, .25, t, .2); rr(g, 4.2, .3, 1.6, .38, .08, '#2f343c'); });
    },
    front: (g, t, spd, auto) => {                                                    // strip PSU kanan: 2 soket AC + 3 kipas kecil
      const u0 = 5.0, w = 2.0; rr(g, u0, 1.2, w, 10.5, .15, '#f3f4f6');
      acSocket(g, u0 + .45, 1.5, 1.1, .8); acSocket(g, u0 + .45, 10.6, 1.1, .8);
      [3.6, 5.95, 8.3].forEach((v, k) => smallFan(g, u0 + w / 2, v, .82, t, auto, spd, .4 + k * 1.3));
    },
    after: (g, t) => fanLoom(g, 4.95, 11.9 - 3, 1.6, 9.9, t) },
  h19: { W:7.8, L:16, H:11.6, fd:1.5, fs:5.6, rows:2, ph:[1.2, 2.8], col:WH6, seed:51,
    side: (g, Lb) => { g.strokeStyle = 'rgba(150,158,170,.6)'; g.lineWidth = 1 / S; g.beginPath(); g.moveTo(.2, 1.4); g.lineTo(Lb - .2, 1.4); g.stroke(); embossX(g, Lb, 11.6, 'HASHBRICK', 8.6, 1.0); },
    front: (g, t, spd, auto) => {
      rr(g, .05, .35, 5.8, 11.1, .1, '#dde1e6');                                     // housing hashboard (silver)
      const u0 = 5.95, w = 1.75; rr(g, u0, .2, w, 11.2, .15, '#f3f4f6');               // muka PSU putih
      ledPanel(g, u0 + .05, .45, t, .35);
      [3.0, 5.3, 7.6].forEach((v, k) => smallFan(g, u0 + w / 2, v, .78, t, auto, spd, 1.1 + k * 1.2));
      acSocket(g, u0 + .15, 9.4, .7, .8); acSocket(g, u0 + .9, 9.4, .7, .8);
    },
    after: (g, t) => fanLoom(g, 5.75, 16 - 3 + .15, .9, 10.2, t) },
  h21: { W:7.8, L:16, H:11.6, fd:1.5, fs:5.6, rows:2, ph:[.6, 2.2], col:GR6, seed:61,
    side: (g, Lb) => {
      embossX(g, Lb, 11.6, 'HASHBRICK', 8.8, 1.0);
      sideProText(g, Lb, 8.8, 1.0);
      const u = Lb - 2.0;                                                            // label kuning dekat depan
      rr(g, u, 3.6, 1.1, 1.1, .1, '#f2c230'); g.strokeStyle = '#2b2f38'; g.lineWidth = 1.2 / S; g.beginPath(); g.moveTo(u + .55, 3.8); g.lineTo(u + .25, 4.5); g.lineTo(u + .85, 4.5); g.closePath(); g.stroke();
      modelTagX(g, Lb - 3.4, 10.0, 2.4, .7, 'H4', .45);
    },
    front: (g, t, spd, auto, M) => {   // v28: M.pf/M.lp = offset fase kipas PSU/LED (unit ke-2 tile dual)
      rr(g, .05, .35, 5.8, 11.1, .1, '#c9ced5');
      const u0 = 5.95, w = 1.75; rr(g, u0, .2, w, 11.2, .15, '#d3d8de');
      ledPanel(g, u0 + .05, .45, t, .7 + (M.lp || 0));
      [3.0, 5.3, 7.6].forEach((v, k) => smallFan(g, u0 + w / 2, v, .78, t, auto, spd, .2 + k * 1.4 + (M.pf || 0)));
      acSocket(g, u0 + .45, 9.4, .85, .9, true); modelTag(g, u0 + .18, 10.48, 1.4, .48, 'H4', .32);
    },
    after: (g, t) => fanLoom(g, 5.75, 16 - 3 + .15, .9, 10.2, t) },
  h23: { W:6.8, L:16.4, H:8.4, col:AL6, hyd:true, seed:71,
    side: (g, Lb) => {
      [.7, 7.7].forEach(v => { rr(g, .1, v - .14, Lb - .2, .28, .1, '#b8bec7'); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1 / S; g.beginPath(); g.moveTo(.2, v + .2); g.lineTo(Lb - .2, v + .2); g.stroke(); });   // rel samping
      embossX(g, Lb, 8.4, 'HASHBRICK', 4.5, .95);
      sideProText(g, Lb, 4.5, .95);
      modelTagX(g, Lb - 3.2, 6.85, 2.7, .62, 'H5 HYDRO', .34);
      g.save(); g.translate(Lb, 0); g.scale(-1, 1); for (let i = 0; i < 16; i++) { g.fillStyle = i % 3 ? '#2b2f38' : '#eef0f3'; g.fillRect(.9 + i * .12, 1.1, .06, .7); } g.restore();   // barcode
    },
    front: (g, t, spd, auto, M) => {
      rr(g, .3, .3, 6.2, 7.8, .2, '#dfe3e8');                                        // panel depan
      modelTag(g, .6, 3.55, 1.35, .6, 'H5', .36);                                     // label model
      g.beginPath(); g.arc(1.3, 5.6, .55, 0, TAU); g.fillStyle = '#2f343c'; g.fill(); g.beginPath(); g.arc(1.3, 5.6, .3, 0, TAU); g.fillStyle = '#4a505b'; g.fill();   // soket daya bulat
      ledPanel(g, .55, .6, t, .55 + (M.lp || 0));
      [[2.45, 1.6], [2.45, 6.2]].forEach(([u, v]) => rr(g, u, v, 4.3, 1.2, .12, '#cfd4db'));   // manifold atas/bawah (v36: digeser ke kanan)
    },
    after: (g, t, spd, auto, Lb, M) => {   // v28: M.hp = offset fase aliran coolant
      const hp = (M.hp || 0);
      // fitting manifold (atas = inlet dingin, bawah = outlet hangat) + selang spiral pendek
      const zt = 8.4 - 2.2, zb = 8.4 - 6.8;
      const AX = [3.0, 4.6, 6.2];   // v36: 3 selang lengkung digeser kanan, celah jelas dari 2 selang panjang
      AX.forEach((x, k) => fitting(g, x, Lb, zt, .5));
      AX.forEach((x, k) => fitting(g, x, Lb, zb, .5));
      AX.forEach((x, k) => hose(g, cub3([x, Lb + .5, zt], [x + .35, Lb + 1.6, zt + .25], [x + .35, Lb + 1.6, zb - .25], [x, Lb + .5, zb]), t, k % 2 ? '#ff9a1f' : '#46b3e6', k * .33 + hp));   // v36: lengkung condong ke +x agar di layar tetap di kolomnya sendiri (tidak menimpa konektor tetangga)
      // v34: hanya 1 konektor utama (kiri atas) + selang terpanjang: turun ke lantai lalu menyusur lantai ke kiri-bawah
      // (seolah ke loop pendingin eksternal), ujungnya memudar halus. Konektor/selang yang tidak terhubung ke miner dibuang.
      // v35: selang panjang kedua (return, aliran oranye) dari konektor kiri-bawah, sejajar di bawah/kanan selang atas
      const zF = .3, yF1 = Lb + 5.6;
      const fadeEnd = (x, y0) => { const f0 = iso(x, y0, zF), f1 = iso(x, yF1 + .15, zF);   // ujung memudar ke latar putih
        const fg = g.createLinearGradient(f0[0], f0[1], f1[0], f1[1]); fg.addColorStop(0, 'rgba(255,255,255,0)'); fg.addColorStop(.85, '#ffffff'); fg.addColorStop(1, '#ffffff');
        g.save(); g.lineCap = 'round'; g.strokeStyle = fg; g.lineWidth = 9; g.beginPath(); g.moveTo(f0[0], f0[1] - .5); g.lineTo(f1[0], f1[1] - .5); g.stroke(); g.restore(); };
      const longHose = (pts, x, yA) => { for (let k = 1; k <= 10; k++) pts.push([x, yA + (yF1 - yA) * k / 10, zF]); return pts; };
      // v36: kedua konektor panjang satu garis tegak (x 1.0); jalur dilebarkan: biru turun di kiri (x .6), oranye ke kanan (x 2.2)
      const XC = 1.0, xB = .45, xR = 1.85;
      fitting(g, XC, Lb, zb, .7);
      const yR0 = Lb + 2.6;
      hose(g, longHose(cub3([XC, Lb + .7, zb], [XC + .1, Lb + 1.7, zb - .1], [xR, Lb + 1.5, zF + .1], [xR, yR0, zF]), xR, yR0), t, '#ff9a1f', .33 + hp);
      fadeEnd(xR, Lb + 4.0);
      fitting(g, XC, Lb, zt + .9, .7);
      const yF0 = Lb + 2.9;
      hose(g, longHose(cub3([XC, Lb + .7, zt + .9], [XC, Lb + 2.3, zt + 1.0], [xB, Lb + 1.9, zF], [xB, yF0, zF]), xB, yF0), t, '#46b3e6', 0 + hp);
      fadeEnd(xB, Lb + 4.0);
    } }
};
// v1202b: coin badge positions (rear of the +x face, clear of HASHBRICK / nameplates). Regular = DOGE, PRO = BTC.
MODELS.h9.H = 6.3;
MODELS.h9.coin  = { u:1.50, v:3.15, r:1.25 };
MODELS.h17.coin = { u:1.55, v:4.55, r:1.35 };
MODELS.h21.coin = { u:1.60, v:5.70, r:1.35 };
MODELS.h23.coin = { u:1.80, v:4.15, r:1.40 };
['h9', 'h17', 'h21', 'h23'].forEach(k => { MODELS[k + 'p'] = { ...MODELS[k], pro:true }; });
// v27: 2 unit H1 berdampingan (ex-H9; id model tetap h9) (digeser sedikit ke belakang, celah kecil), fase kipas/LED/partikel beda
function drawModel2(g, t, spd, auto, rig) {
  bgClear(g);
  S = 12; OX = rig.mx; OY = rig.my;
  ui(g, rig, spd);
  const ox = OX, oy = OY, at = (X, Y) => { OX = ox + (X - Y) * CO * S; OY = oy + (X + Y) * SI * S; };
  const M = MODELS[rig.model || 'h9'];
  at(0, 0);      asicModel(g, t, spd, auto, M);
  at(6.8, -1.6); asicModel(g, t, spd, auto, { ...M, ph:[2.45], seed:37 });
  OX = ox; OY = oy;
}
// v28: tile dual generik (H4 Dual, H5 Hydro Dual) — unit ke-2 digeser rig.off, override fase lewat rig.u2
function drawModelDual(g, t, spd, auto, rig) {
  bgClear(g);
  S = 12; OX = rig.mx; OY = rig.my;
  ui(g, rig, spd);
  const ox = OX, oy = OY, at = (X, Y) => { OX = ox + (X - Y) * CO * S; OY = oy + (X + Y) * SI * S; };
  const M = MODELS[rig.model];
  at(0, 0); asicModel(g, t, spd, auto, M);
  at(rig.off[0], rig.off[1]); asicModel(g, t, spd, auto, { ...M, ...rig.u2 });
  OX = ox; OY = oy;
}
function drawModel(g, t, spd, auto, rig) {
  bgClear(g);
  S = 12; OX = rig.mx; OY = rig.my;
  ui(g, rig, spd);
  asicModel(g, t, spd, auto, MODELS[rig.model]);
}

/* ============================================================
   7) CPU miner — 4 varian cooler (tier 1..4)
   Komposisi sama: motherboard ATX + 2 RAM + PSU + cooler di socket.
   ============================================================ */
const BZ = .9;                                    // tinggi permukaan motherboard
const CU = { top:'#f0c48f', left:'#d9a066', right:'#c98a4c', edge:'#b0773f' };   // tembaga (heatpipe)
const FIN = { top:'#d9dde2', left:'#c6cbd2', right:'#b0b6bf', edge:'#7d838f' };   // v31: aluminium brushed (realistis)
// v31: palet realistis seri CPU
const PCB = { top:'#252a31', left:'#1c2026', right:'#16191e', edge:'#5d6470' };
const ALU = { top:'#cfd4da', left:'#b8bec7', right:'#9ea5af', edge:'#5d636e' };
const BLK = { top:'#33383f', left:'#272b31', right:'#1f2227', edge:'#5a616c' };
const PLUG = { top:'#2a2e34', left:'#1f2227', right:'#181a1e', edge:'#5a616c' };
const RAD = { top:'#30353c', left:'#262a30', right:'#1e2126', edge:'#5d636e' };
const SHD = { top:'#3a3f47', left:'#30353c', right:'#2a2e34', edge:'#5d636e' };
const LED_W = '#8fd0ff';                                                             // LED putih kebiruan (realistis)
const LIME_C = '#b5e61d';
const CAB = ['#262a30', '#0c0d10'];                                                  // kabel sleeve hitam
function strandB(g, pts3, w) {                                                       // v31: kabel sleeve hitam realistis (kilau tipis, bukan belang)
  const p = pts3.map(q => iso(q[0], q[1], q[2]));
  const line = (c, lw, oy = 0, dash = null) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1] + oy) : g.moveTo(q[0], q[1] + oy)); g.stroke(); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  line('#07080a', w + 1.3); line('#24282e', w);
  line('rgba(150,158,170,.22)', .7, 0, [1.1, 1.4]);                                   // anyaman samar
  line('rgba(200,208,220,.45)', w * .24, -w * .26);                                   // kilau atas
  g.restore();
}

function finLines(g, plane, x, y, z, len, hgt, step = .34) {
  faceDo(g, plane, x, y, z, () => {
    g.strokeStyle = P.line; g.lineWidth = 1 / S;
    for (let v = step; v < hgt; v += step) { g.beginPath(); g.moveTo(.1, v); g.lineTo(len - .1, v); g.stroke(); }
  });
}
// ---- v9: tampilan sirip tipis rapat (dari v8), palet putih/abu v7 ----
function finFace(g, plane, x, y, z, len, hgt, vertical = false) {
  faceDo(g, plane, x, y, z, () => {
    const step = .19;
    g.lineWidth = .9 / S;
    if (!vertical) {
      for (let v = step, i = 0; v < hgt - .02; v += step, i++) {
        g.strokeStyle = i % 2 ? 'rgba(120,128,142,.5)' : 'rgba(255,255,255,.75)';
        g.beginPath(); g.moveTo(0, v); g.lineTo(len, v); g.stroke();
        if (i % 3 === 0) { g.fillStyle = 'rgba(110,118,132,.35)'; g.fillRect(.18, v - .05, .22, .1); g.fillRect(len - .4, v - .05, .22, .1); }
      }
    } else {
      for (let u = step, i = 0; u < len - .02; u += step, i++) {
        g.strokeStyle = i % 2 ? 'rgba(120,128,142,.5)' : 'rgba(255,255,255,.75)';
        g.beginPath(); g.moveTo(u, 0); g.lineTo(u, hgt); g.stroke();
      }
    }
  });
}
// pipa nikel generik lewat titik 3D (polyline halus)
function pipePath(g, pts3) {
  const P2 = pts3.map(p => iso(p[0], p[1], p[2]));
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  [['#8f96a2', 3.8, 0], ['#d3d8df', 2.8, 0], ['#ffffff', 1, -.7]].forEach(([c, w, o]) => {
    g.strokeStyle = c; g.lineWidth = w; g.beginPath();
    P2.forEach((p, i) => i ? g.lineTo(p[0] + o, p[1]) : g.moveTo(p[0] + o, p[1])); g.stroke();
  });
  g.restore();
}
function pipeTipN(g, x, y, z) {
  // ujung heatpipe nikel bulat kecil, menyembul sedikit di atas top plate
  const b = iso(x, y, z), q = iso(x, y, z + .25);
  g.save(); g.lineCap = 'butt';
  g.strokeStyle = '#a9afba'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(q[0], q[1]); g.stroke();
  g.fillStyle = '#e9ecf0'; g.beginPath(); g.ellipse(q[0], q[1], 1.65, .95, 0, 0, TAU); g.fill();
  g.strokeStyle = '#8f96a2'; g.lineWidth = .7; g.stroke();
  g.restore();
}
// prisma persegi sudut membulat (shroud plastik stock cooler)
function roundPrism(g, x, y, z, w, d, h, r, col) {
  const pts = [], N = 6;
  const corners = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + d - r, 0], [x + r, y + d - r, Math.PI / 2], [x + r, y + r, Math.PI]];
  corners.forEach(([cx, cy, a0]) => { for (let i = 0; i <= N; i++) { const a = a0 + i / N * Math.PI / 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), a]); } });
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const nx = (q[1] - p[1]), ny = -(q[0] - p[0]);   // normal keluar
    if (nx + ny <= 1e-6) continue;
    const L = Math.hypot(nx, ny), sx = nx / L, sy = ny / L;
    const a = iso(p[0], p[1], z), b = iso(q[0], q[1], z), c = iso(q[0], q[1], z + h), e = iso(p[0], p[1], z + h);
    const k = (sy - sx + 1) / 2;   // 0 = muka kanan (+x), 1 = muka kiri (+y)
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(e[0], e[1]); g.closePath();
    const mix = (c1, c2) => { const A = parseInt(c1.slice(1), 16), B = parseInt(c2.slice(1), 16); const f = s => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k); return `rgb(${f(16)},${f(8)},${f(0)})`; };
    g.fillStyle = mix(col.right, col.left); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = .6; g.stroke();
  }
  g.beginPath(); pts.forEach((p, i) => { const s = iso(p[0], p[1], z + h); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.closePath();
  g.fillStyle = col.top; g.fill(); g.strokeStyle = col.edge; g.lineWidth = .8; g.stroke();
}
function pipeV(g, x, y, z0, z1) {
  const p0 = iso(x, y, z0), p1 = iso(x, y, z1);
  g.save(); g.lineCap = 'round';
  g.strokeStyle = '#c98a4c'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke();
  g.strokeStyle = '#f2c38d'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p0[0] - .8, p0[1]); g.lineTo(p1[0] - .8, p1[1]); g.stroke();
  g.restore();
}
function pipeTip(g, x, y, z, C = null) {
  const c = C || { stem:'#c98a4c', cap:'#efb06a', rim:'#b8783c' };
  // ujung heatpipe pendek & tipis: stem 0.3 + tutup elips kecil
  const b = iso(x, y, z), q = iso(x, y, z + .3);
  g.save(); g.lineCap = 'butt';
  g.strokeStyle = c.stem; g.lineWidth = 3.2; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(q[0], q[1]); g.stroke();
  g.fillStyle = c.cap; g.beginPath(); g.ellipse(q[0], q[1], 1.65, .95, 0, 0, TAU); g.fill();
  g.strokeStyle = c.rim; g.lineWidth = .7; g.stroke();
  g.restore();
}
function pipeCap(g, x, y, z) { const q = iso(x, y, z); g.fillStyle = '#e8a35a'; g.beginPath(); g.ellipse(q[0], q[1], 2.8, 1.6, 0, 0, TAU); g.fill(); g.strokeStyle = '#c98a4c'; g.lineWidth = .8; g.stroke(); }
// kipas di muka +y (fan frame tipis + kipas gaya GPU)
function fanFrameY(g, x, y, z, w, h, t, spd, auto, rot, ph = 0, dir = 1) {
  box(g, x, y, z, w, .7, h, { top:'#eef0f3' });
  faceDo(g, 'py', x, y + .7, z + h, () => {
    rr(g, .15, .15, w - .3, h - .3, .4, '#f3f4f6');
    fanLocal(g, w / 2, h / 2, Math.min(w, h) * .43, dir * angleAt(t, rot, auto) + ph, spd, 11, dir);
    [[.5, .5], [w - .5, .5], [.5, h - .5], [w - .5, h - .5]].forEach(([u, v]) => { g.beginPath(); g.arc(u, v, .2, 0, TAU); g.fillStyle = '#c3c8d0'; g.fill(); });
  });
}

// ---- komponen umum CPU (v5: PSU di kanan board, kipas PSU menghadap depan) ----
// ---- v12: kipas volumetrik (bilah 2 tone + highlight lembut + bevel hub + kedalaman frame), palet coklat/krem ----
// Dipakai tile CPU single, dual & AIO (V12 = true, v21). Merek fiktif, tanpa logo/teks.
let V12 = false;
const VOL = { b1:'#f9b233', b2:'#f39200', lead:'#b85f00', frame:'#d9c3a5', frame2:'#cdb593', frameDk:'#b39c78', pad:'#eadbc3', bg:'#8a4a12' };   // v21: frame kipas krem gaya krem klasik (bilah tetap oranye)
function fanVol(g, cx, cy, r, ang, spd, n = 9, dir = 1, o = null) {   // v23: o.plain = frame bulat abu muda (stock/ASIC), tanpa ring krem
  // v16: bilah gaya kipas 120 mm referensi (9 bilah sabit panjang, lebar di ujung, menyempit ke hub,
  // tepi luar mengikuti lingkar frame), hub besar ~40% diameter. Palet v15 (oranye + rongga warna heatsink).
  const lw = 1 / S, pol = (rad, a) => [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
  const RH = r * .28 * 1.1, RO = r * .965;                    // v17: hub -30% (0.40r -> 0.28r)                       // radius hub & ujung bilah
  const BK = !!(o && o.black);   // v27: kipas hitam realistis (tile ASIC)
  g.save(); g.lineJoin = 'round';
  // frame bulat + highlight tepi atas + sisi bawah lebih gelap
  if (BK) {
    g.beginPath(); g.arc(cx, cy, r * (o.plain ? 1.12 : 1.07), 0, TAU); g.fillStyle = '#2a2e34'; g.fill(); g.strokeStyle = '#0f1114'; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.arc(cx, cy, r * 1.045, Math.PI * .95, Math.PI * 1.75); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.3 * lw; g.stroke();
    g.beginPath(); g.arc(cx, cy, r * 1.02, 0, TAU); g.fillStyle = '#16191d'; g.fill();
  } else if (o && o.plain) {
    g.beginPath(); g.arc(cx, cy, r * 1.12, 0, TAU); g.fillStyle = '#eef0f3'; g.fill(); g.strokeStyle = P.edge; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.arc(cx, cy, r * 1.03, 0, TAU); g.fillStyle = '#c3c8d0'; g.fill();
  } else {
  g.beginPath(); g.arc(cx, cy, r * 1.07, 0, TAU); g.fillStyle = VOL.frame; g.fill();
  g.strokeStyle = '#a8916f'; g.lineWidth = lw; g.stroke();
  g.beginPath(); g.arc(cx, cy, r * 1.045, Math.PI * .95, Math.PI * 1.75); g.strokeStyle = 'rgba(255,248,235,.9)'; g.lineWidth = 1.3 * lw; g.stroke();
  g.beginPath(); g.arc(cx, cy, r * 1.045, Math.PI * -.05, Math.PI * .75); g.strokeStyle = 'rgba(140,112,75,.55)'; g.lineWidth = 1.3 * lw; g.stroke();
  g.beginPath(); g.arc(cx, cy, r * 1.02, 0, TAU); g.fillStyle = VOL.frameDk; g.fill();
  }
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = BK ? '#2b2f36' : '#e4e7eb'; g.fill();   // rongga = warna sirip heatsink
  g.save(); g.clip();
  g.lineWidth = .9 * lw;
  for (let v = cy - r, i = 0; v < cy + r; v += .3, i++) { g.strokeStyle = BK ? (i % 2 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.05)') : (i % 2 ? 'rgba(150,158,172,.45)' : 'rgba(255,255,255,.8)'); g.beginPath(); g.moveTo(cx - r, v); g.lineTo(cx + r, v); g.stroke(); }
  // strut penyangga tipis di belakang bilah (samar, statis)
  g.strokeStyle = BK ? 'rgba(95,102,114,.75)' : 'rgba(130,138,152,.55)'; g.lineWidth = 1.6 * lw; g.lineCap = 'round';
  [-.35, -.35 + TAU / 3, -.35 + 2 * TAU / 3].forEach(a => { const p = pol(RH * .95, a), q = pol(r, a + .25); g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(...pol(r * .7, a + .05), q[0], q[1]); g.stroke(); });
  // bentuk bilah sabit: pangkal sempit di hub, ujung lebar di lingkar luar, menyapu searah putaran
  const SW = .82, TW = .74 * .7 * 1.1, BW = .26;   // v17: lebar ujung luar bilah -30%                      // sapuan, lebar ujung, lebar pangkal (rad)
  const shape = a => {
    const r0 = pol(RH * .92, a - BW / 2), r1 = pol(RH * .92, a + BW / 2);
    const t0 = a + SW - TW / 2, t1 = a + SW + TW / 2;
    const tp1 = pol(RO, t1), tp0 = pol(RO, t0);
    const cL = pol(r * .74, a + BW / 2 + .3), cT = pol(r * .74, a - BW / 2 + .16);
    g.beginPath(); g.moveTo(r1[0], r1[1]); g.quadraticCurveTo(cL[0], cL[1], tp1[0], tp1[1]);   // leading edge (cekung, sabit)
    g.arc(cx, cy, RO, t1, t0, true);                                                         // tepi luar ikut lingkar frame
    g.quadraticCurveTo(cT[0], cT[1], r0[0], r0[1]); g.closePath();                            // trailing edge
  };
  const blade = (a, alpha, i, full) => {
    g.globalAlpha = alpha;
    shape(a);
    const p0 = pol(RH, a), p1 = pol(RO, a + SW);
    const lg = g.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
    if (BK) { lg.addColorStop(0, i % 2 ? '#24282e' : '#1f2328'); lg.addColorStop(1, i % 2 ? '#4f5560' : '#474d57'); } else { lg.addColorStop(0, i % 2 ? '#e88a00' : '#dc7f00'); lg.addColorStop(1, i % 2 ? '#ffc65a' : '#fbb43a'); }
    g.fillStyle = lg; g.fill();
    if (!full) return;
    g.save(); shape(a); g.clip();
    // pita leading edge gelap
    const r1 = pol(RH * .92, a + BW / 2), tp1 = pol(RO, a + SW + TW / 2), cL = pol(r * .74, a + BW / 2 + .3);
    const r1b = pol(RH * .92, a + BW / 2 - .1), tp1b = pol(RO, a + SW + TW / 2 - .2), cLb = pol(r * .72, a + BW / 2 + .16);
    g.beginPath(); g.moveTo(r1[0], r1[1]); g.quadraticCurveTo(cL[0], cL[1], tp1[0], tp1[1]);
    g.arc(cx, cy, RO, a + SW + TW / 2, a + SW + TW / 2 - .2, true);
    g.quadraticCurveTo(cLb[0], cLb[1], r1b[0], r1b[1]); g.closePath();
    g.fillStyle = BK ? '#101215' : '#b85f00'; g.fill();
    // highlight lembut di muka bilah + kilap tipis di trailing edge
    const hc = pol(r * .76, a + SW * .6), hg = g.createRadialGradient(hc[0], hc[1], 0, hc[0], hc[1], r * .3);
    if (BK) { hg.addColorStop(0, 'rgba(205,215,230,.38)'); hg.addColorStop(1, 'rgba(205,215,230,0)'); } else { hg.addColorStop(0, 'rgba(255,245,215,.7)'); hg.addColorStop(1, 'rgba(255,245,215,0)'); }
    g.fillStyle = hg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    const g0 = pol(RH * 1.05, a - BW / 2 + .04), gq = pol(r * .72, a - BW / 2 + .08), g1 = pol(r * .92, a + SW - TW / 2 + .06);
    g.beginPath(); g.moveTo(g0[0], g0[1]); g.quadraticCurveTo(gq[0], gq[1], g1[0], g1[1]);
    g.strokeStyle = BK ? 'rgba(225,232,242,.42)' : 'rgba(255,248,225,.6)'; g.lineWidth = 1 * lw; g.stroke();
    g.restore();
    shape(a); g.strokeStyle = BK ? '#07080a' : '#8a4a12'; g.lineWidth = 1.25 * lw; g.stroke();
  };
  g.fillStyle = BK ? 'rgba(0,0,0,.35)' : 'rgba(70,80,100,.22)';                     // bayangan bilah ke sirip (kanan-bawah)
  for (let i = 0; i < n; i++) { g.save(); g.translate(r * .06, r * .08); shape(ang + i * TAU / n); g.fill(); g.restore(); }
  if (spd > .55) for (let i = 0; i < n; i++) blade(ang + i * TAU / n - dir * .14 * spd, .16, i, false);   // maks 1 ghost samar
  for (let i = 0; i < n; i++) blade(ang + i * TAU / n, 1, i, true);
  g.globalAlpha = 1;
  const ig = g.createRadialGradient(cx, cy, r * .8, cx, cy, r);  // ring bayangan dalam
  ig.addColorStop(0, 'rgba(60,70,90,0)'); ig.addColorStop(1, 'rgba(60,70,90,.42)');
  g.fillStyle = ig; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.beginPath(); g.arc(cx + r * .04, cy + r * .05, r * .97, Math.PI * .95, Math.PI * 1.8); g.strokeStyle = 'rgba(60,70,90,.4)'; g.lineWidth = 2.2 * lw; g.stroke();
  const sg = g.createRadialGradient(cx + r * .07, cy + r * .09, RH * .9, cx + r * .07, cy + r * .09, RH * 1.45);   // bayangan hub
  sg.addColorStop(0, 'rgba(60,70,90,.42)'); sg.addColorStop(1, 'rgba(60,70,90,0)');
  g.fillStyle = sg; g.beginPath(); g.arc(cx + r * .07, cy + r * .09, RH * 1.45, 0, TAU); g.fill();
  g.restore();
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.strokeStyle = BK ? '#0d0f12' : hexA(P.oRim, .75); g.lineWidth = 1 * lw; g.stroke();
  // hub besar: kubah + ring luar menonjol + titik kecil di tepi + tutup tengah dengan sekrup kecil
  const hg = g.createRadialGradient(cx - RH * .3, cy - RH * .35, RH * .05, cx, cy, RH);
  if (BK) { hg.addColorStop(0, '#6b717d'); hg.addColorStop(.5, '#30353c'); hg.addColorStop(1, '#1a1d22'); } else { hg.addColorStop(0, '#fff6d6'); hg.addColorStop(.5, P.oHub); hg.addColorStop(1, '#d98a00'); }
  g.beginPath(); g.arc(cx, cy, RH, 0, TAU); g.fillStyle = hg; g.fill(); g.strokeStyle = BK ? '#0f1114' : P.o3; g.lineWidth = 1 * lw; g.stroke();
  g.beginPath(); g.arc(cx, cy, RH * .84, 0, TAU); g.strokeStyle = BK ? 'rgba(255,255,255,.22)' : 'rgba(255,250,225,.75)'; g.lineWidth = .9 * lw; g.stroke();
  g.beginPath(); g.arc(cx, cy, RH * .78, Math.PI * .05, Math.PI * .95); g.strokeStyle = BK ? 'rgba(0,0,0,.45)' : 'rgba(180,100,0,.4)'; g.lineWidth = .9 * lw; g.stroke();
  for (let k = 0; k < 6; k++) { const d = pol(RH * .91, ang + k * TAU / 6); g.beginPath(); g.arc(d[0], d[1], RH * .035 + .02, 0, TAU); g.fillStyle = BK ? 'rgba(0,0,0,.5)' : 'rgba(170,95,0,.55)'; g.fill(); }
  const cg = g.createRadialGradient(cx - RH * .1, cy - RH * .12, 0, cx, cy, RH * .36);
  if (BK) { cg.addColorStop(0, '#a3a9b4'); cg.addColorStop(1, '#4a505b'); } else { cg.addColorStop(0, '#fffbe8'); cg.addColorStop(1, '#f2b53a'); }
  g.beginPath(); g.arc(cx, cy, RH * .36, 0, TAU); g.fillStyle = cg; g.fill(); g.strokeStyle = BK ? 'rgba(0,0,0,.6)' : 'rgba(180,100,0,.6)'; g.lineWidth = .8 * lw; g.stroke();
  g.beginPath(); g.arc(cx, cy, RH * .1, 0, TAU); g.fillStyle = BK ? '#1c1f24' : '#b06a10'; g.fill();
  g.beginPath(); g.ellipse(cx - RH * .32, cy - RH * .38, RH * .17, RH * .1, -.6, 0, TAU); g.fillStyle = BK ? 'rgba(255,255,255,.5)' : '#ffffff'; g.fill();
  g.restore();
}
function fanFrameVol(g, x, y, z, w, h, t, spd, auto, rot, ph = 0, dir = 1) {
  // frame tebal (sisi iso terlihat) + highlight tepi atas; muka persegi membulat dengan sudut chamfer,
  // pad sudut + lubang baut kecil
  const dp = .5;   // v19: frame lebih tipis (0.95 -> 0.5)
  box(g, x, y, z, w, dp, h, { top:'#3a3f47', left:'#2a2e34', right:'#22262b', edge:'#5d636e' });   // v31: frame hitam
  const a = iso(x + .05, y + dp, z + h), b = iso(x + w - .05, y + dp, z + h);
  g.save(); g.strokeStyle = 'rgba(200,206,214,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a[0], a[1] + .7); g.lineTo(b[0], b[1] + .7); g.stroke(); g.restore();
  faceDo(g, 'py', x, y + dp, z + h, () => {
    const c = .55, m = .1;
    g.beginPath(); g.moveTo(m + c, m); g.lineTo(w - m - c, m); g.lineTo(w - m, m + c); g.lineTo(w - m, h - m - c); g.lineTo(w - m - c, h - m); g.lineTo(m + c, h - m); g.lineTo(m, h - m - c); g.lineTo(m, m + c); g.closePath();
    g.fillStyle = '#2a2e34'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = .8 / S; g.stroke();
    fanVol(g, w / 2, h / 2, Math.min(w, h) * .455, dir * angleAt(t, rot, auto) + ph, spd, 9, dir, { black:true });
    const s = .8;
    [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(([u, v, sx, sy]) => {
      g.beginPath(); g.moveTo(u + sx * c, v); g.lineTo(u + sx * s * 1.25, v); g.lineTo(u + sx * s * 1.25, v + sy * s * .55); g.lineTo(u + sx * s * .55, v + sy * s * 1.25); g.lineTo(u, v + sy * s * 1.25); g.lineTo(u, v + sy * c); g.closePath();
      g.fillStyle = '#454b54'; g.fill();                                              // v31: pad karet abu gelap
      g.beginPath(); g.arc(u + sx * .5, v + sy * .5, .13, 0, TAU); g.fillStyle = '#15171a'; g.fill();   // lubang baut
    });
  });
}
// ---- v21 (hanya tile single, V12 = true): pipa tembaga, kabel PSU realistis ----
function pipeCu(g, pts3) {
  const p = pts3.map(q => iso(q[0], q[1], q[2]));
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  [['#6e3d1d', 3.9, 0], ['#b87342', 2.9, 0], ['#8c522a', .9, .9], ['#f1c49a', 1.1, -.8]].forEach(([c, w, o]) => {
    g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0] + o, q[1]) : g.moveTo(q[0] + o, q[1])); g.stroke();
  });
  g.restore();
}
const cub3 = (P0, C1, C2, P3, n = 28) => { const o = []; for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u; o.push([0, 1, 2].map(j => v*v*v*P0[j] + 3*v*v*u*C1[j] + 3*v*u*u*C2[j] + u*u*u*P3[j])); } return o; };
function strand(g, pts3, w, body = '#cfd4db', edge = '#8f96a2') {
  const p = pts3.map(q => iso(q[0], q[1], q[2]));
  const line = (c, lw, oy = 0, dash = null) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1] + oy) : g.moveTo(q[0], q[1] + oy)); g.stroke(); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  line(edge, w + 1.3); line(body, w); line('rgba(120,128,142,.35)', w * .45, w * .22);   // bayangan bawah
  line('rgba(255,255,255,.55)', .8, 0, [1.1, 1.4]);                                     // tekstur sleeve anyaman
  line('rgba(255,255,255,.85)', w * .28, -w * .26);                                     // highlight atas
  g.restore();
}
function cableShadow(g, pts3, w, a = .13) {
  const p = pts3.map(q => { const onB = q[0] > -.2 && q[0] < 14 && q[1] > -.2 && q[1] < 12; return iso(q[0] + .25, q[1] + .3, onB ? BZ : 0); });
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = `rgba(40,50,80,${a})`; g.lineWidth = w; g.filter = 'blur(1.5px)';
  g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.restore();
}
// kabel 8-pin EPS belakang: melengkung mengambang di atas motherboard ke header kiri-belakang
function backCableFloat(g, shadowOnly) {
  const offs = [-.22, 0, .22];
  const path = o => cub3([PSU.x + .5, PSU.y + .45 + o, PSU.h - .1], [12.5, .9 + o, 5.2], [3.2, .7 + o, 5.0], [1.3 + o * .9, .58, BZ + 1.22]);
  if (shadowOnly) { cableShadow(g, path(0), 7, .12); return; }
  offs.forEach(o => strandB(g, path(o), 1.9));
  box(g, .72, .32, BZ + .6, 1.16, .5, .62, PLUG);   // plug 8-pin
  faceDo(g, 'py', .72, .82, BZ + 1.22, () => { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(.15, .12, .86, .08); });
}
// kabel 24-pin depan: bundel sleeve keluar dari PSU, melengkung naik lalu turun ke plug di header 24-pin
function frontCable24(g) {
  const N = 6, plug = { x:13.22, y:8.5, z:BZ + .7, w:.76, d:2.4, h:.62 };
  const path = i => { const ys = PSU.y + PSU.d - 1.9 + i * .3, ye = plug.y + .25 + i * (plug.d - .5) / (N - 1);
    return cub3([PSU.x - .05, ys, 1.55], [14.2, ys + .6, 3.6], [plug.x + .35, ye - .2, 3.4], [plug.x + .38, ye, plug.z + plug.h + .02]); };
  cableShadow(g, path((N - 1) / 2), 13, .12);
  box(g, plug.x, plug.y, plug.z, plug.w, plug.d, plug.h, PLUG);   // plug 24-pin
  faceDo(g, 'pz', plug.x, plug.y, plug.z + plug.h, () => { g.fillStyle = 'rgba(160,168,180,.35)'; for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) g.fillRect(.14 + r * .3, .14 + c * .27, .16, .16); });
  faceDo(g, 'px', plug.x + plug.w, plug.y, plug.z + plug.h, () => { g.fillStyle = '#5b616c'; g.fillRect(.9, .12, .5, .38); });   // latch
  for (let i = 0; i < N; i++) strandB(g, path(i), 2.1);
  // pengikat kabel (comb) di tengah bundel
  const mid = path(0)[14], mid2 = path(N - 1)[14];
  g.save(); g.strokeStyle = '#8a909c'; g.lineWidth = 2.4; g.lineCap = 'round';
  const a = iso(...mid), b = iso(...mid2); g.beginPath(); g.moveTo(a[0], a[1] - 1); g.lineTo(b[0], b[1] - 1); g.stroke(); g.restore();
}
const RAMH = 3.3 * .8 * .7;   // v6 -20%, v7 -30% lagi
const PSU = { x:15.2, y:1, w:4.6, d:6, h:4.2 * .6 };   // v7: tinggi -40%
let PSU_WATT = '750W';
function cpuBoard(g, t, spd, aio) {
  floorShadow(g, -.8, -.8, 15.6, 13.4);
  floorShadow(g, PSU.x - .4, PSU.y - .4, PSU.w + .9, PSU.d + .9);
  // standoff + PCB
  // kabel 8-pin EPS: dari PSU menyusuri bagian belakang tepi board (rendah, di belakang PCB)
  if (!V12) {
  cable(g, iso(PSU.x + .4, PSU.y + .4, 1.2), iso(1.3, -.35, .55), iso(14.4, -1.5, .35), iso(2.4, -1.5, .35), '#cfd4db', 3.2);
  cable(g, iso(PSU.x + .4, PSU.y + .7, 1.0), iso(1.65, -.3, .5), iso(14.6, -1.25, .3), iso(2.6, -1.25, .3), '#c96f00', 1.3);
  }
  [[.6, .6], [12.8, .6], [.6, 10.8], [12.8, 10.8]].forEach(([x, y]) => box(g, x, y, 0, .6, .6, .5, { edge:null, top:'#d8b85a', left:'#c4a24a', right:'#a8873a' }));   // standoff kuningan
  box(g, 0, 0, .5, 14, 12, .4, PCB);   // v31: PCB gelap
  const pulse = .5 + .5 * Math.sin(TAU * t / T * 2);
  faceDo(g, 'pz', 0, 0, BZ, () => {
    g.strokeStyle = 'rgba(120,138,158,.38)'; g.lineWidth = 1.1 / S;
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(.6, 2 + i * .9); g.lineTo(1.9, 2 + i * .9); g.lineTo(2.4, 2.4 + i * .9); g.stroke(); }
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(7.6, 3.6 + i * .5); g.lineTo(8.4, 3.6 + i * .5); g.lineTo(8.8, 3.2 + i * .5); g.stroke(); }
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(10.6 + i * .5, 10.2); g.lineTo(10.6 + i * .5, 11.4); g.stroke(); }
    [9.2, 10.6].forEach(x => rr(g, x - .05, 1.4, .6, 8.6, .12, '#3d434c'));            // slot RAM
    rr(g, 1.2, 9.4, 7.6, .45, .12, '#b9bfc8'); rr(g, 1.3, 9.5, 7.4, .25, .08, '#2a2e34'); rr(g, 1.2, 10.9, 7.6, .45, .12, '#3d434c'); // PCIe (armor perak + slot hitam)
    rr(g, 3, 4, 4, 4, .3, '#8d949e'); rr(g, 3.2, 4.2, 3.6, 3.6, .2, '#2a2e34');          // socket (retention perak)
    rr(g, 3.7, 4.7, 2.6, 2.6, .25, '#c9ced6'); rr(g, 3.85, 4.85, 2.3, 2.3, .2, '#dde1e6');   // IHS CPU perak
    rr(g, 2, 8.6, 5.4, .55, .15, '#a9b0ba');                                             // M.2 (heatsink alu)
    rr(g, .8, 11.45, 12.4, .22, .1, hexA(LED_W, .25 + .45 * pulse));                      // strip LED (putih kebiruan)
  });
  if (V12) backCableFloat(g, true);                                                     // v21: bayangan kabel mengambang di permukaan board
  // kabel 8-pin EPS: dari PSU (kanan) menyusuri tepi belakang board ke konektor kiri-belakang
  box(g, 2.2, 1.2, BZ, 6, 1.3, 1.1, ALU);                                 // VRM heatsink aluminium
  box(g, .8, 3, BZ, 1.3, 5.6, 1.1, ALU);
  faceDo(g, 'pz', 2.2, 1.2, BZ + 1.1, () => { g.strokeStyle = 'rgba(80,88,100,.6)'; g.lineWidth = 1 / S; for (let u = .4; u < 6; u += .45) { g.beginPath(); g.moveTo(u, .2); g.lineTo(u, 1.1); g.stroke(); } });
  box(g, 10.4, 10, BZ, 2.4, 1.6, .5, ALU);                                // chipset heatsink
  faceDo(g, 'pz', 10.4, 10, BZ + .5, () => rr(g, .5, .5, 1.4, .6, .2, '#2a2e34'));
  if (!V12) cable(g, iso(1.3, -.35, .55), iso(1.3, .55, BZ + .45), iso(1.3, -.45, BZ + .2), iso(1.3, .1, BZ + .55), '#cfd4db', 3.2);   // stub naik di tepi belakang
  box(g, .7, .3, BZ, 1.2, .55, .6, PLUG);                                   // 8-pin
  box(g, 13.2, 8.4, BZ, .8, 2.6, .7, PLUG);                                // 24-pin
  if (V12) backCableFloat(g, false);                                                    // v21: kabel 8-pin mengambang di atas board
  const led = iso(12.2, 11.2, BZ); ledGlow(g, led[0], led[1], 2, P.green, ((t / T * 8) % 1) < .5 ? 1 : .2);
}
function cpuRAM(g, t, which = [0, 1]) {
  const pulse = k => .5 + .5 * Math.sin(TAU * t / T * 2 + k * 1.3);
  which.forEach(k => {
    const x = [9.2, 10.6][k];
    box(g, x, 1.5, BZ, .5, 8.4, RAMH, { top:'#2e3239', left:'#30353c', right:'#2a2e34', edge:'#5d636e' });   // v31: RAM hitam + spreader aluminium
    faceDo(g, 'pz', x, 1.5, BZ + RAMH, () => rr(g, .1, .2, .3, 8, .12, hexA(LED_W, .3 + .4 * pulse(k))));
    faceDo(g, 'px', x + .5, 1.5, BZ + RAMH, () => { g.beginPath(); g.moveTo(.4, .3); g.lineTo(7.9, .3); g.lineTo(7.5, 1.25); g.lineTo(.8, 1.25); g.closePath(); g.fillStyle = '#aeb5bf'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1 / S; g.stroke(); g.fillStyle = '#2a2e34'; g.fillRect(1.2, .55, 1.6, .38); });
  });
}
function cable24(g) {
  if (V12) { frontCable24(g); return; }                                                // v21: bundel 24-pin realistis (tile single)
  // 24-pin ATX: keluar dari sisi kiri PSU, melengkung pendek ke konektor kanan board
  cable(g, iso(PSU.x, PSU.y + PSU.d - .4, 1.3), iso(14.0, 10.1, BZ + .35), iso(15.9, 12.6, .1), iso(15.4, 10.4, .1), '#cfd4db', 4.4);
  cable(g, iso(PSU.x, PSU.y + PSU.d - .7, 1.1), iso(14.0, 9.4, BZ + .35), iso(15.6, 12.2, .05), iso(15.1, 9.8, .05), '#c96f00', 1.6);
}
function cpuPSU(g, t, spd, auto) {
  const { x, y, w, d, h } = PSU;
  box(g, x, y, 0, w, d, h, BLK);   // v31: badan PSU hitam
  // atas: kipas PSU + label kecil
  faceDo(g, 'pz', x, y, h, () => {
    rr(g, .4, .3, w - .8, 1.05, .25, '#1c1f24');
    text(g, 'VoltBox', .65, 1.02, .46, '#c9ced6', 900);
    text(g, PSU_WATT, w - .6, 1.02, .46, LIME_C, 900, 'right');
    const cx = w / 2, cy = 1.6 + (d - 1.6) / 2;
    rr(g, cx - 2.05, cy - 2.05, 4.1, 4.1, .35, '#1b1e22');   // v31: plat kipas hitam + klip sudut lime (keluarga GPU rig)
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { const u = cx + sx * 2.05, v = cy + sy * 2.05, s2 = .85; g.beginPath(); g.moveTo(u, v); g.lineTo(u - sx * s2, v); g.lineTo(u, v - sy * s2); g.closePath(); g.fillStyle = LIME_C; g.fill(); g.strokeStyle = '#86ad0f'; g.lineWidth = .8 / S; g.stroke(); });
    if (V12) fanVol(g, cx, cy, 1.8, angleAt(t, 2, auto) + 1.1, spd, 7, 1, { black:true }); else fanLocal(g, cx, cy, 1.8, angleAt(t, 6, auto) + 1.1, spd, 7, 1);   // v13: kipas PSU single rot 2 (anti-strobe)
    g.strokeStyle = 'rgba(200,206,214,.6)'; g.lineWidth = 1 / S;
    [1.1, 1.8].forEach(r => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); });
    g.beginPath(); g.moveTo(cx - 1.8, cy); g.lineTo(cx + 1.8, cy); g.moveTo(cx, cy - 1.8); g.lineTo(cx, cy + 1.8); g.stroke();
  });
  // depan: panel belakang PSU (pendek) = grill honeycomb kiri + soket AC + saklar on/off kanan
  faceDo(g, 'py', x, y + d, h, () => {
    rr(g, .2, .2, w - .4, h - .4, .25, '#22262b');
    const gw = 2.35;
    g.save(); g.beginPath(); g.rect(.4, .38, gw, h - .76); g.clip();
    g.strokeStyle = '#5d646f'; g.lineWidth = .8 / S;
    const hs = .24, dx = hs * 1.5, dy = hs * Math.sqrt(3);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 12; c++) { hexPath(g, .4 + c * dx, .38 + r * dy / 2 + ((c & 1) ? dy / 4 : 0), hs * .9); g.stroke(); }
    g.restore();
    g.strokeStyle = '#6b727d'; g.lineWidth = 1 / S; g.strokeRect(.4, .38, gw, h - .76);
    // soket AC (IEC) + 3 pin
    const sv = h / 2;
    rr(g, 2.95, sv - .45, 1.0, .9, .16, '#3a3f48'); rr(g, 3.05, sv - .36, .8, .72, .12, '#22262d');
    [[3.25, sv - .12], [3.65, sv - .12], [3.45, sv + .18]].forEach(([u, v]) => { g.fillStyle = '#c9ced6'; g.fillRect(u - .06, v - .08, .12, .16); });
    // saklar rocker I/O
    rr(g, 4.05, sv - .45, .38, .9, .1, '#3a3f48');
    rr(g, 4.1, sv - .4, .28, .4, .06, '#5b616c'); rr(g, 4.1, sv, .28, .4, .06, '#2b2f36');
    g.fillStyle = '#c9ced6'; g.fillRect(4.225, sv - .33, .04, .24);
  });
  faceDo(g, 'px', x + w, y, h, () => { g.strokeStyle = 'rgba(120,128,140,.5)'; g.lineWidth = 1 / S; for (let u = .6; u < d - .6; u += .5) { g.beginPath(); g.moveTo(u, .8); g.lineTo(u, h - .8); g.stroke(); } });
  const q = iso(x + w - .35, y, h); ledGlow(g, q[0], q[1], 1.5, P.green, .9);
}

// ---- cooler varian ----
function coolerStock(g, t, spd, auto) {
  // v9: gaya stock cooler kotak (Stealth/Spire-like): shroud plastik abu gelap lembut, sudut membulat,
  // kipas oranye v7 (r 2.28, +30%) di lubang bulat, ring RGB pelangi berputar (seamless 4 s), sirip mengintip di bawah.
  const hs = { x:2.55, y:3.55, w:4.9, h:1.25 };
  box(g, hs.x, hs.y, BZ, hs.w, hs.w, hs.h, FIN);
  finFace(g, 'px', hs.x + hs.w, hs.y, BZ + hs.h, hs.w, hs.h);
  finFace(g, 'py', hs.x, hs.y + hs.w, BZ + hs.h, hs.w, hs.h);
  const sx = 2.3, sy = 3.3, sw = 5.4, sz = BZ + hs.h, sh = .8;
  roundPrism(g, sx, sy, sz, sw, sw, sh, .9, SHD);   // v31: shroud hitam/abu gelap
  faceDo(g, 'pz', sx, sy, sz + sh, () => {
    const c = sw / 2, hue = TAU * t / T;            // 1 putaran hue per loop -> seamless
    g.beginPath(); g.arc(c, c, 2.58, 0, TAU); g.fillStyle = '#25292f'; g.fill();
    const cg = g.createConicGradient(hue, c, c);
    for (let i = 0; i <= 6; i++) cg.addColorStop(i / 6, `hsl(${i * 60 + 200},70%,62%)`);   // v31: LED RGB realistis (lebih kalem)
    g.save(); g.globalAlpha = .22; g.strokeStyle = cg; g.lineWidth = .55; g.beginPath(); g.arc(c, c, 2.6, 0, TAU); g.stroke(); g.restore();
    g.strokeStyle = cg; g.lineWidth = .22; g.beginPath(); g.arc(c, c, 2.6, 0, TAU); g.stroke();
    fanVol(g, c, c, 2.28, angleAt(t, 3, auto) + .4, spd, 9, 1, { plain:true, black:true });   // v23: bilah gaya single tower (rot 3, fase .4)
    g.beginPath(); g.arc(c, c, .4, 0, TAU); g.fillStyle = '#c9ced6'; g.fill(); g.strokeStyle = '#5d636e'; g.lineWidth = .8 / S; g.stroke();   // tutup logo diperkecil agar hub 0.308r terlihat
    text(g, 'AND', c, c + .08, .24, '#2b2f38', 900, 'center');
  });
  return { heat:[5, 6, sz + sh], hw:24, hh:70, top:[sx, sy, sz + sh] };
}
function coolerSingle(g, t, spd, auto) {
  // v10: bawah single tower mengikuti foto depan Chill: 4 heatpipe nikel lurus TURUN, rapat di tengah,
  // menembus blok base nikel kecil (mur knurled di muka), mounting bar datar kiri-kanan + 2 spring screw,
  // ujung bawah pipa membulat ke belakang tepat di bawah bracket, menyentuh area socket. Tanpa U-bend simetris.
  const tw = 6.8 * .9, tx = 5 - tw / 2, td = 3 * .85, ty = 7.2 - td, th = 8.6 * .85;   /* v19: lebar samping kembali 6.12; kedalaman depan-belakang -15% (3.0 -> 2.55), muka depan tetap di y 7.2 */   // v16: lebar -10% (6.8 -> 6.12), tetap di tengah x=5
  const tz = BZ + 2.0, py = 7.0, xs = [4.33, 4.78, 5.23, 5.68];
  // cold plate tembaga tipis (di bawah/belakang lengkung pipa)
  box(g, 3.9, 5.0, BZ, 2.2, 2.0, .15, { ...CU });
  // mounting bar datar kiri-kanan (di belakang bidang pipa)
  box(g, 1.9, 6.1, BZ + .55, 6.2, .8, .2, { top:'#c9ced6', left:'#b9bec8', right:'#a9afba', edge:'#9aa0ab' });
  [2.3, 7.7].forEach(x => {
    const a = iso(x, 6.5, BZ + .75);
    g.save(); g.strokeStyle = '#8a909c'; g.lineWidth = .9; g.beginPath();
    for (let i = 0; i <= 8; i++) { const yy = a[1] - i * .55 * S / 8; g.lineTo(a[0] + (i % 2 ? 1.6 : -1.6), yy); } g.stroke();
    const top = iso(x, 6.5, BZ + 1.3); g.fillStyle = '#7d838f'; g.beginPath(); g.ellipse(top[0], top[1], 2.3, 1.35, 0, 0, TAU); g.fill();
    g.strokeStyle = '#d3d7dd'; g.lineWidth = .7; g.beginPath(); g.moveTo(top[0] - 1.3, top[1]); g.lineTo(top[0] + 1.3, top[1]); g.stroke();
    g.restore();
  });
  // 4 pipa: lurus turun dari dasar fin stack, lengkung hanya di paling bawah (membalik ke belakang)
  const zc = BZ + .6, rb = .3;
  xs.forEach(x => {
    const pts = [[x, py, BZ + 1.2], [x, py, zc]];
    for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pts.push([x, py - rb + rb * Math.cos(a), zc - rb * Math.sin(a)]); }
    pts.push([x, py - 1.0, zc - rb]);
    pipeCu(g, pts);
  });
  // blok base nikel kecil + mur tengah knurled
  box(g, 4.0, 6.4, BZ + .75, 2.0, .8, .45, { top:'#e4e7eb', left:'#d3d7dd', right:'#bfc4cc', edge:'#9aa0ab' });
  xs.forEach(x => pipeCu(g, [[x, py, tz + .05], [x, py, BZ + 1.2]]));   // segmen lurus pendek di atas blok
  box(g, 4.0, py + .02, BZ + .75, 2.0, 7.2 - py - .02, .45, { top:'#e4e7eb', left:'#d3d7dd', right:'#bfc4cc', edge:'#9aa0ab' });   // sisi depan blok menutup pipa yang menembusnya
  faceDo(g, 'py', 4.0, 7.2, BZ + 1.2, () => {
    g.beginPath(); g.arc(1.0, .225, .2, 0, TAU); g.fillStyle = '#c3c8d0'; g.fill(); g.strokeStyle = '#8a909c'; g.lineWidth = .8 / S; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(1.0 + Math.cos(a) * .13, .225 + Math.sin(a) * .13); g.lineTo(1.0 + Math.cos(a) * .2, .225 + Math.sin(a) * .2); g.stroke(); }
    g.beginPath(); g.arc(1.0, .225, .07, 0, TAU); g.fillStyle = '#8a909c'; g.fill();
  });
  // fin stack tipis rapat, dasar rata
  box(g, tx, ty, tz, tw, td, th, FIN);   // v14: sirip putih/abu ori
  finFace(g, 'px', tx + tw, ty, tz + th, td, th);
  finFace(g, 'py', tx, ty + td, tz + th, tw, th);
  box(g, tx - .05, ty - .05, tz + th, tw + .1, td + .1, .18, SHD);  // top plate (v31: tutup hitam)
  const pitch = (8.4 * .9 - 1.5) / 5;                    // v12: pitch sama dengan ujung dual (1.212)
  [0, 1, 2, 3].forEach(i => pipeTip(g, tx + tw / 2 + (i - 1.5) * pitch, ty + td / 2, tz + th + .18));   // v14: warna ujung ori v10 (tembaga), tetap di tengah
  const fh = th - 1.4;
  const fw = tw;   // v19: muka kipas = lebar heatsink (rata tepi), sebelumnya 6.66   // v16: lebar kipas -10% (7.4 -> 6.66), tengah muka tower
  fanFrameVol(g, tx + tw / 2 - fw / 2, ty + td, tz + th - fh - .05, fw, fh, t, spd, auto, 3, .35);   // v13: rot 3 (anti-strobe)
  return { heat:[5, 5.7, tz + th + .5], hw:30, hh:62, top:[tx, ty, tz + th + .18] };
}
function coolerDual(g, t, spd, auto) {
  // v7: twin-tower 10% lebih sempit, duduk rendah tepat di atas RAM.
  // Base: cold plate nikel/tembaga kompak + bracket rendah; 6 heatpipe naik dari base dan
  // menekuk lengkung pendek langsung ke dasar kedua tower (tanpa pipa lurus panjang).
  const tw = 8.4 * .9, tx = 5.4 - tw / 2, td = 2.6 * .85, tz = BZ + RAMH + 1.15, th = 7.2;
  const yF = 6 - .35, yA = yF - td, yB = yF + .7;       // kipas tengah tepat di atas socket (base di tengah, seperti twin-tower asli)
  const xs = [3.85, 4.31, 4.77, 5.23, 5.69, 6.15];       // posisi pipa di base (rapat)
  const xe = xs.map((_, i) => tx + .75 + i * (tw - 1.5) / 5);   // posisi pipa di tower (menyebar)
  // bracket mounting rendah + cold plate
  box(g, 2.3, 5.55, BZ, 5.6, .9, .28, { top:'#c9ced6', left:'#b9bec8', right:'#a9afba', edge:'#9aa0ab' });
  [[2.6, 6.0], [7.6, 6.0]].forEach(([x, y]) => { const q = iso(x, y, BZ + .3); g.fillStyle = '#8a909c'; g.beginPath(); g.ellipse(q[0], q[1], 2.2, 1.3, 0, 0, TAU); g.fill(); });
  box(g, 3.5, 4.5, BZ, 3, 3, .3, { ...CU });                     // pelat tembaga (kontak CPU)
  box(g, 3.6, 4.6, BZ + .3, 2.8, 2.8, .55, { top:'#e4e7eb', left:'#d3d7dd', right:'#bfc4cc' });   // blok nikel
  return { heat:[5.4, 4.8, tz + th + .3], hw:30, hh:48, top:[tx, yA, tz + th],
           dual:{ tx, tw, td, tz, th, yA, yF, yB, xs, xe } };
}
// heatpipe lengkung pendek: dari atas base (y 6) ke dasar tower di yt
function pipeBend(g, x0, x1, yt, z0, z1) {
  const ys = 6 + Math.sign(yt - 6) * 1.1;
  const P0 = iso(x0, ys, z0), P1 = iso(x0, ys + (yt - ys) * .8, z0 + .1), P2 = iso(x1, yt, z0 + (z1 - z0) * .35), P3 = iso(x1, yt, z1);
  g.save(); g.lineCap = 'round';
  [['#6e3d1d', 3.9, 0], ['#b87342', 2.9, 0], ['#8c522a', .9, .9], ['#f1c49a', 1.1, -.8]].forEach(([c, w, o]) => {   // v21: tembaga glossy seperti v20
    g.strokeStyle = c; g.lineWidth = w; g.beginPath();
    g.moveTo(P0[0] + o, P0[1]); g.bezierCurveTo(P1[0] + o, P1[1], P2[0] + o, P2[1], P3[0] + o, P3[1]); g.stroke();
  });
  g.restore();
}
function coolerDualTop(g, t, spd, auto, D) {
  const { tx, tw, td, tz, th, yA, yF, yB, xs, xe } = D;
  const zb = BZ + .6;
  // 6 pipa ke tower belakang (lewat di bawah tower depan)
  xs.forEach((x, i) => pipeBend(g, x, xe[i] + .3, yA + td / 2, zb, tz + .15));
  box(g, tx, yA, tz, tw, td, th, FIN);
  finFace(g, 'px', tx + tw, yA, tz + th, td, th);
  xe.forEach(x => pipeTip(g, x + .3, yA + td / 2, tz + th));          // 6 ujung tower belakang
  // kipas tengah (housing persegi), terjepit di antara tower; bilah kelihatan dari celah atas
  const fw = tw, fh = th - .3, fx = tx, fz = tz + th - fh - .05;   // v21: kipas rata lebar heatsink (gaya v19), rata atas
  fanFrameVol(g, fx, yF, fz, fw, fh, t, spd, auto, 3, .9);   // v21: desain kipas v20, rot 3
  faceDo(g, 'pz', fx, yF, fz + fh, () => {
    g.save(); g.beginPath(); g.rect(.5, .1, fw - 1, .3); g.clip();
    const a = angleAt(t, 3, auto) + .9;
    for (let i = 0; i < 9; i++) { const u = .5 + ((i / 9 + a / TAU) % 1 + 1) % 1 * (fw - 1); rr(g, u, .12, .32, .26, .06, i % 2 ? '#3a3f47' : '#23272d'); }
    g.restore();
  });
  // 6 pipa ke tower depan (lengkung pendek, hampir tegak)
  xs.forEach((x, i) => pipeBend(g, x, xe[i], yB + td / 2, zb, tz + .15));
  box(g, tx, yB, tz, tw, td, th, FIN);
  finFace(g, 'px', tx + tw, yB, tz + th, td, th);
  finFace(g, 'py', tx, yB + td, tz + th, tw, th);
  xe.forEach(x => pipeTip(g, x, yB + td / 2, tz + th));               // 6 ujung tower depan
  faceDo(g, 'pz', tx, yB, tz + th, () => text(g, 'TideM3', tw - .4, td - .2, .42, '#9aa0ab', 900, 'right'));
  fanFrameVol(g, fx, yB + td, fz, fw, fh, t, spd, auto, 3, 2.3);  // v21: kipas depan desain v20, fase beda
}
function coolerAIO(g, t, spd, auto) {
  // pump block polos (tanpa kipas/impeller), hanya ring LED + logo
  const pulse = .5 + .5 * Math.sin(TAU * t / T * 2);
  // v24: pump head bergaya RGB seperti stock cooler (shroud abu gelap membulat + ring pelangi berputar, 1 putaran hue/loop)
  roundPrism(g, 3.5, 4.5, BZ, 3, 3, 1.5, .55, SHD);
  faceDo(g, 'pz', 3.5, 4.5, BZ + 1.5, () => {
    const hue = TAU * t / T + 1.3;
    g.beginPath(); g.arc(1.5, 1.5, 1.28, 0, TAU); g.fillStyle = '#25292f'; g.fill();
    const cg = g.createConicGradient(hue, 1.5, 1.5);
    for (let i = 0; i <= 6; i++) cg.addColorStop(i / 6, `hsl(${i * 60 + 200},70%,62%)`);
    g.save(); g.globalAlpha = .22; g.strokeStyle = cg; g.lineWidth = .4; g.beginPath(); g.arc(1.5, 1.5, 1.2, 0, TAU); g.stroke(); g.restore();
    g.strokeStyle = cg; g.lineWidth = .16; g.beginPath(); g.arc(1.5, 1.5, 1.2, 0, TAU); g.stroke();
    g.beginPath(); g.arc(1.5, 1.5, .85, 0, TAU); g.fillStyle = '#1c1f24'; g.fill(); g.strokeStyle = '#6b727d'; g.lineWidth = 1 / S; g.stroke();
    text(g, 'M4', 1.5, 1.74, .55, '#c9ced6', 900, 'center');
  });
  return { heat:[5, 6, BZ + 1.8], hw:20, hh:80, top:[3.5, 4.5, BZ + 1.5], post: () => {
    // radiator 240 di depan-kiri (posisi PSU v4), 2 kipas gaya GPU menghadap depan
    const rx = .2, ry = 13.4, rw = 11, rd = 1.5, rh = 6;
    floorShadow(g, rx - .3, ry - .3, rw + .6, rd + 1.2);
    box(g, rx + .6, ry + .1, 0, .6, rd - .2, .3, { edge:null, ...RAD });
    box(g, rx + rw - 1.2, ry + .1, 0, .6, rd - .2, .3, { edge:null, ...RAD });
    box(g, rx, ry, .3, rw, rd, rh, RAD);   // v31: radiator hitam
    faceDo(g, 'pz', rx, ry, .3 + rh, () => { g.strokeStyle = 'rgba(150,158,170,.45)'; g.lineWidth = 1 / S; for (let u = 1.1; u < rw - 1; u += .3) { g.beginPath(); g.moveTo(u, .2); g.lineTo(u, rd - .2); g.stroke(); } rr(g, .1, .15, .9, rd - .3, .15, '#3d434c'); rr(g, rw - 1, .15, .9, rd - .3, .15, '#3d434c'); });
    faceDo(g, 'py', rx, ry + rd, .3 + rh, () => {
      rr(g, .2, .2, rw - .4, rh - .4, .4, '#1e2126');
      rr(g, .9, rh - .3, rw - 1.8, .16, .08, hexA(LED_W, .2 + .35 * pulse));
    });
    const fs = 5.2;   // v21: 2 kipas desain v20 (frame krem, tebal 0.5) di muka radiator
    [rw / 2 - 2.75, rw / 2 + 2.75].forEach((u, k) => fanFrameVol(g, rx + u - fs / 2, ry + rd, .3 + (rh - fs) / 2, fs, fs, t, spd, auto, 3, .5 + k * 2.1));
    // selang: pump -> tangki kanan radiator
    const tube = (k) => cable(g, iso(4.4 + k * 1.2, 7.5, BZ + .9), iso(rx + rw, ry + .75, 4.6 - k * 1.3),
                              iso(4.4 + k * 1.2, 10.2, BZ + 1.6 + k * .2), iso(rx + rw + 1.6, ry + .75, 4.6 - k * 1.3), '#1b1d21', 3.6);   // v31: selang karet hitam
    [0, 1].forEach(k => { const q = iso(rx + rw, ry + .75, 4.6 - k * 1.3); g.fillStyle = '#2a2e34'; g.beginPath(); g.ellipse(q[0], q[1], 2.6, 3.2, 0, 0, TAU); g.fill(); g.strokeStyle = '#aeb5bf'; g.lineWidth = .9; g.stroke(); });
    tube(0); tube(1);
  } };
}

function drawCPUVariant(g, t, spd, auto, rig) {
  bgClear(g);
  V12 = [coolerStock, coolerSingle, coolerDual, coolerAIO].includes(rig.cooler);   // v24: kipas PSU + kabel v20 juga untuk stock
  S = 9.8;
  OX = rig.aio ? 165 : 159; OY = 249;
  ui(g, rig, spd);
  cpuBoard(g, t, spd, rig.aio);
  const res = rig.cooler(g, t, spd, auto);
  if (res.dual) { cpuRAM(g, t, [0]); coolerDualTop(g, t, spd, auto, res.dual); cpuRAM(g, t, [1]); }
  else cpuRAM(g, t);
  cable24(g);
  const hq = iso(res.heat[0], res.heat[1], res.heat[2]);
  const topY = iso(res.top[0], res.top[1], res.top[2])[1];      // sudut belakang muka atas cooler
  g.save(); g.beginPath(); g.rect(0, 0, W, topY - 5); g.clip();
  streaksUp(g, hq[0] - res.hw, hq[0] + res.hw, topY + 18, res.hh, t, spd, '#f39200', 12, 11 + (rig.seed || 0));
  g.restore();
  if (res.post) res.post();
  cpuPSU(g, t, spd, auto);
}


/* ============================================================
   Tidebook (starter laptop) — copied from v37 laptop_v37_embed.js (source left untouched).
   Local projection; does not touch module S/OX/OY.
   ============================================================ */
function drawLaptopDriftbook(g, t, spd, auto, rig) {
  const SC = 9.6, OXC = 166, OYC = 214;
  const iso = (x, y, z) => [OXC + (x - y) * CO * SC, OYC + (x + y) * SI * SC - z * SC];
  const clamp01 = v => Math.max(0, Math.min(1, Number(v) || 0));
  function poly(g, pts, fill, stroke, lw = 1) {
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
  }
  function box(g, x, y, z, w, d, h, c = {}) {
    const tcol = c.top || P.top, l = c.left || P.left, r = c.right || P.right, e = c.edge === undefined ? P.edge : c.edge;
    poly(g, [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)], r, e, .8);
    poly(g, [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], l, e, .8);
    poly(g, [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], tcol, e, .8);
  }
  function quadDo(g, p00, p10, p01, Lw, Lh, fn) {
    g.save();
    g.transform((p10[0] - p00[0]) / Lw, (p10[1] - p00[1]) / Lw, (p01[0] - p00[0]) / Lh, (p01[1] - p00[1]) / Lh, p00[0], p00[1]);
    try { fn(); } finally { g.restore(); }
  }
  const topDo = (g, x, y, z, w, d, fn) => quadDo(g, iso(x, y, z), iso(x + w, y, z), iso(x, y + d, z), w, d, fn);
  function streaksSide(g, a, b, t, spd, col, n, seed) {
    if (spd <= 0) return;
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const rnd = k => { const s = Math.sin((i + 1) * 12.9898 * (k + seed) + seed * 78.233) * 43758.5453; return s - Math.floor(s); };
      const u = rnd(1), bx = a[0] + (b[0] - a[0]) * u, by = a[1] + (b[1] - a[1]) * u;
      const ph = ((t * (.25 + .5 * spd) * (1 + Math.floor(rnd(3) * 2)) + rnd(4)) % 1 + 1) % 1;
      const dx = 16 + 34 * ph, dy = -2 - 26 * ph, len = 8 + 10 * rnd(2);
      const al = Math.sin(Math.PI * ph) * .45 * spd;
      const x = bx + dx, y = by + dy;
      const gr = g.createLinearGradient(x, y, x - len * .35, y + len);
      gr.addColorStop(0, hexA(col, 0)); gr.addColorStop(1, hexA(col, al));
      g.strokeStyle = gr; g.lineWidth = 1.1 + rnd(5) * .8;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * .35, y + len); g.stroke();
    }
    g.restore();
  }
  const LW = 15, LD = 10.4, LH = .75, LIDH = 10.2, TILT = 2.2;
  function desk(g) {
    box(g, -3.4, -3.6, -.9, 22.4, 18.2, .9, { top: '#f2f3f6', left: '#e4e6eb', right: '#d6d9e0' });
    topDo(g, -1.2, -1.0, 0, LW + 2.4, LD + 2.6, () => rr(g, 0, 0, LW + 2.4, LD + 2.6, .9, '#e9ebf0'));
    poly(g, [iso(-.2, .2, 0), iso(LW + .5, .2, 0), iso(LW + .5, LD + .6, 0), iso(-.2, LD + .6, 0)], 'rgba(40,50,80,.08)');
  }
  function charger(g) {
    const cx = 16.2, cy = 9.6, a = iso(cx + .2, cy + .9, .35), p = iso(LW, 6.6, .38);
    g.save(); g.lineCap = 'round';
    g.strokeStyle = '#3a404b'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(a[0] + 18, a[1] + 4, p[0] + 26, p[1] + 10, p[0] + 2, p[1]); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = .8;
    g.beginPath(); g.moveTo(a[0], a[1] - .6); g.bezierCurveTo(a[0] + 18, a[1] + 3.4, p[0] + 26, p[1] + 9.4, p[0] + 2, p[1] - .6); g.stroke();
    g.restore();
    box(g, cx, cy, 0, 2.6, 1.7, .9, { top: '#4a505c', left: '#3a3f49', right: '#2f343d', edge: '#262a31' });
    const l = iso(cx + 2.0, cy + 1.7, .5);
    ledGlow(g, l[0], l[1], 1.3, P.green, .9);
  }
  function base(g, t, spd) {
    box(g, 0, 0, 0, LW, LD, LH, { top: '#eef0f3', left: '#dfe2e7', right: '#cfd3da', edge: '#b8bdc6' });
    for (let i = 0; i < 9; i++) {
      const y = 1.4 + i * .55;
      poly(g, [iso(LW, y, .18), iso(LW, y + .32, .18), iso(LW, y + .32, .58), iso(LW, y, .58)], '#8d939e');
    }
    poly(g, [iso(LW, 6.35, .26), iso(LW, 6.85, .26), iso(LW, 6.85, .5), iso(LW, 6.35, .5)], '#3a404b');
    topDo(g, 0, 0, LH, LW, LD, () => {
      rr(g, 1.25, .9, LW - 2.5, 5.3, .35, '#dfe2e7');
      const cols = 14, rows = 5, kw = (LW - 2.9) / cols;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (r === 4 && c > 3 && c < 10) continue;
        rr(g, 1.45 + c * kw, 1.1 + r * 1.0, kw - .16, .82, .12, '#fbfbfc');
        g.fillStyle = 'rgba(150,158,170,.35)'; g.fillRect(1.45 + c * kw, 1.1 + r * 1.0 + .7, kw - .16, .12);
      }
      rr(g, 1.45 + 4 * kw, 5.1, 6 * kw - .16, .82, .12, '#fbfbfc');
      rr(g, LW / 2 - 2.5, 6.75, 5.0, 3.0, .35, '#e4e7ec');
      g.strokeStyle = '#c9cdd5'; g.lineWidth = .05; g.strokeRect(LW / 2 - 2.5, 6.75, 5.0, 3.0);
    });
    const act = spd > 0 ? .55 + .45 * Math.sin(TAU * t * (.25 + .5 * spd)) : 0;
    const l = iso(1.4, LD, LH * .5), l2 = iso(2.4, LD, LH * .5);
    ledGlow(g, l[0], l[1], 1.1, P.o2, act);
    ledGlow(g, l2[0], l2[1], 1.0, P.green, spd > 0 ? .85 : 0);
  }
  function lid(g, t, spd) {
    const th = .32;
    const A = (x, k) => iso(x, -TILT * k, LH + LIDH * k);
    const B = (x, k) => iso(x, -TILT * k - th, LH + LIDH * k + th * .2);
    poly(g, [A(LW, 0), A(LW, 1), B(LW, 1), B(LW, 0)], '#c4c9d1', '#b3b8c1', .8);
    poly(g, [A(0, 1), A(LW, 1), B(LW, 1), B(0, 1)], '#d7dbe1', '#b3b8c1', .8);
    poly(g, [A(0, 0), A(LW, 0), A(LW, 1), A(0, 1)], '#2c313b', '#22262e', .8);
    poly(g, [iso(1.2, .02, LH), iso(LW - 1.2, .02, LH), iso(LW - 1.2, -.25, LH + .5), iso(1.2, -.25, LH + .5)], '#3a404b');
    const on = spd > 0;
    quadDo(g, A(0, 1), A(LW, 1), A(0, 0), LW, LIDH, () => {
      const x0 = .55, y0 = .55, w = LW - 1.1, h = LIDH - 1.5;
      const bg = g.createLinearGradient(0, y0, 0, y0 + h);
      bg.addColorStop(0, on ? '#1b2130' : '#141821'); bg.addColorStop(1, on ? '#141924' : '#0f1219');
      g.fillStyle = bg; g.fillRect(x0, y0, w, h);
      g.fillStyle = on ? '#232a3b' : '#191d27'; g.fillRect(x0, y0, w, .9);
      [[.5, on ? '#f39200' : '#3a4152'], [1.1, '#3f4759'], [1.7, '#3f4759']].forEach(([dx, c]) => { g.fillStyle = c; g.beginPath(); g.arc(x0 + dx, y0 + .45, .17, 0, TAU); g.fill(); });
      const cx = x0 + 2.6, cy = y0 + 3.4, R = 1.35, ang = TAU * t * .5 * spd;
      g.lineWidth = .32; g.strokeStyle = '#2d3549'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
      if (on) {
        g.strokeStyle = '#f39200'; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, R, ang, ang + 1.9); g.stroke();
        g.fillStyle = hexA('#f39200', .2 + .25 * spd); g.beginPath(); g.arc(cx, cy, .45, 0, TAU); g.fill();
      }
      for (let i = 0; i < 3; i++) {
        const bw = 6.2, bx = x0 + 4.8, by = y0 + 2.2 + i * 1.05;
        g.fillStyle = '#262e40'; g.fillRect(bx, by, bw, .42);
        if (on) {
          const f = (.2 + .5 * spd) * (.85 + .15 * Math.sin(TAU * (t * .3 + i * .21)));
          g.fillStyle = i ? '#55607a' : '#f39200'; g.fillRect(bx, by, bw * f, .42);
        }
      }
      g.save(); g.beginPath(); g.rect(x0 + .4, y0 + 5.4, w - .8, 2.3); g.clip();
      g.strokeStyle = on ? hexA('#2fbf71', .85) : hexA('#55607a', .6); g.lineWidth = .14; g.beginPath();
      for (let k = 0; k <= 60; k++) {
        const u = k / 60, xx = x0 + .4 + u * (w - .8), ph = TAU * (u * 2 - t * .5 * spd);
        const amp = spd;
        const yy = y0 + 6.55 - amp * (.45 * Math.sin(ph) + .22 * Math.sin(2 * ph + 1.3));
        k ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
      }
      g.stroke(); g.restore();
      const gl = g.createLinearGradient(x0, y0, x0 + w, y0 + h);
      gl.addColorStop(0, 'rgba(255,255,255,.07)'); gl.addColorStop(.45, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,.03)');
      g.fillStyle = gl; g.fillRect(x0, y0, w, h);
      g.save(); g.scale(.05, .05);
      g.font = '800 11px system-ui,sans-serif'; g.fillStyle = '#6b7383'; g.textAlign = 'center';
      g.fillText('TIDEBOOK', (LW / 2) / .05, (LIDH - .35) / .05);
      g.restore();
    });
  }
  spd = clamp01(spd); t = Number(t) || 0;
  ui(g, rig, spd);
  g.fillStyle = '#ffffff'; g.fillRect(0, ART_Y0, W, ART_Y1 - ART_Y0);
  desk(g); charger(g); base(g, t, spd); lid(g, t, spd);
  streaksSide(g, iso(LW, 1.4, .6), iso(LW, 6.0, .6), t, spd, '#f39200', 10, 7);
}

function finTopLenX(g, x, y0, z, len, w, step, col) {
  faceDo(g, 'pz', x, y0, z, () => {
    g.strokeStyle = col; g.lineWidth = 1 / S;
    for (let u = .3; u < len - .2; u += step) { g.beginPath(); g.moveTo(u, .05); g.lineTo(u, w - .05); g.stroke(); }
  });
}
// mid-range dual-fan partner card (budget 2-slot era shape). Label: VOLTA HALO.
function gpuHalo(g, x, y0, z, th, len, hh, t, spd, auto, ph, i) {
  const bp = .14, hs = th * .42;
  box(g, x + .15, y0, z + .2, len - .3, bp, hh - .4, { top:'#8f96a2', left:'#6b717d', right:'#5d636e', edge:'#2b2f36' });
  box(g, x + .2, y0 + bp, z + .3, len - .4, .12, hh - .6, { top:'#1f5a3a', left:'#1a4d32', right:'#174429', edge:'#0e2a1a' });
  box(g, x + .35, y0 + bp + .12, z + .45, len - .7, hs, hh - .8, { top:'#c9ced6', left:'#b3bac4', right:'#9aa0ab', edge:'#6b717d' });
  finTopLenX(g, x + .35, y0 + bp + .12, z + hh - .35, len - .7, hs, .26, 'rgba(70,78,90,.75)');
  // Heatsink end cap: same depth/height as the fin stack, drawn before the shroud so it cannot cover the fans.
  const fx = x + .35, fy = y0 + bp + .12, fz = z + .45, fh = hh - .8, cap = .14;
  box(g, fx - cap, fy, fz, cap, hs, fh, { top:'#c9ced6', left:'#b3bac4', right:'#9aa0ab', edge:'#6b717d' });
  const sy = y0 + bp + .12 + hs, sw = th - (bp + .12 + hs);
  box(g, x, sy, z, len, sw, hh, SHR);
  faceDo(g, 'pz', x, sy, z + hh, () => { rr(g, .6, .1, len - 1.2, sw - .2, .08, '#2a2e34'); rr(g, 1.2, sw * .35, len - 2.4, sw * .3, .06, RED); });
  faceDo(g, 'py', x, sy + sw, z + hh, () => {
    const lw = 1 / S;
    g.beginPath(); g.moveTo(0, .3); g.lineTo(1.6, .3); g.lineTo(.6, 1.3); g.lineTo(0, 1.3); g.closePath(); g.fillStyle = RED; g.fill();
    g.beginPath(); g.moveTo(len, hh - .3); g.lineTo(len - 1.6, hh - .3); g.lineTo(len - .6, hh - 1.3); g.lineTo(len, hh - 1.3); g.closePath(); g.fillStyle = RED; g.fill();
    g.strokeStyle = '#c9ced6'; g.lineWidth = 1.6 * lw;
    g.beginPath(); g.moveTo(.2, hh - .35); g.lineTo(len * .45, hh - .35); g.lineTo(len * .5, hh - .7); g.lineTo(len - 1.8, hh - .7); g.stroke();
    g.beginPath(); g.moveTo(1.8, .35); g.lineTo(len * .5, .35); g.lineTo(len * .55, .7); g.lineTo(len - .2, .7); g.stroke();
    labelTwo(g, 'VOLTA', 'HALO', len / 2, .64, .30, '#e9ecf0');
    const r = Math.min((hh - 1.1) / 2, len / 5.2), c0 = len * .27, c1 = len * .73, cy = hh / 2 + .1;
    cardFan(g, c0, cy, r, angleAt(t, 3, auto) + ph, spd, RED);
    cardFan(g, c1, cy, r, angleAt(t, 3, auto) + ph + 1.9, spd, RED);
    g.beginPath(); g.arc(len / 2, cy, .14, 0, TAU); g.fillStyle = hexA(RED, .55 + .45 * Math.sin(TAU * t / T * 2 + i * 1.1)); g.fill();
  });
  // 8-pin on top, toward the PSU (right)
  box(g, x + len - 1.55, sy + sw * .22, z + hh, 1.2, sw * .52, .35, { top:'#24282d', left:'#1b1e22', right:'#15171a', edge:'#0b0c0e' });
  return { plug:[x + len - .95, sy + sw * .48, z + hh + .35] };
}
// flagship triple-fan, triple-plus-slot card. Label: VOLTA APEX.
function gpuApex(g, x, y0, z, th, len, hh, t, spd, auto, ph, i) {
  const bp = .16, hs0 = th * .5, hs = hs0 * .8;   // 20% thinner fin stack; shroud depth stays on hs0
  box(g, x + .1, y0, z + .15, len - .2, bp, hh - .3, { top:'#4a505b', left:'#3a3f48', right:'#2f343c', edge:'#16191d' });
  faceDo(g, 'pz', x + .1, y0, z + hh - .15, () => { rr(g, 1, .03, len - 2.2, bp - .06, .03, '#c9ced6'); });
  box(g, x + .15, y0 + bp, z + .25, len - .3, .12, hh - .5, { top:'#1b2a22', left:'#16231c', right:'#121d17', edge:'#0b120e' });
  box(g, x + .3, y0 + bp + .12, z + .35, len - .6, hs, hh - .6, { top:'#d6dade', left:'#c2c7ce', right:'#a9afba', edge:'#6b717d' });
  finTopLenX(g, x + .3, y0 + bp + .12, z + hh - .25, len - .6, hs, .22, 'rgba(70,78,90,.75)');
  // Heatsink end cap: same depth/height as the fin stack, drawn before the shroud so it cannot cover the fans.
  const fx = x + .3, fy = y0 + bp + .12, fz = z + .35, fh = hh - .6, cap = .14;
  box(g, fx - cap, fy, fz, cap, hs, fh, { top:'#d6dade', left:'#c2c7ce', right:'#b9bfc8', edge:'#6b717d' });
  const sy = y0 + bp + .12 + hs, sw = th - (bp + .12 + hs0);
  box(g, x, sy, z, len, sw, hh, { top:'#3a3f47', left:'#22262b', right:'#2a2e34', edge:'#0f1114' });
  const hue = (t / T) * 360;
  faceDo(g, 'pz', x, sy, z + hh, () => {
    const lg = g.createLinearGradient(0, 0, len, 0); for (let k = 0; k <= 4; k++) lg.addColorStop(k / 4, `hsla(${(hue + k * 90) % 360},90%,60%,.95)`);
    rr(g, .8, sw * .3, len - 1.6, sw * .4, .06, lg);
  });
  faceDo(g, 'py', x, sy + sw, z + hh, () => {
    const lw = 1 / S;
    g.fillStyle = '#1b1e22'; g.fillRect(0, 0, len, hh);
    const sil = (pts) => { g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); const lg = g.createLinearGradient(0, 0, len, hh); lg.addColorStop(0, '#f2f4f7'); lg.addColorStop(.5, '#b9bfc8'); lg.addColorStop(1, '#e3e6ea'); g.fillStyle = lg; g.fill(); g.strokeStyle = '#6b717d'; g.lineWidth = .8 * lw; g.stroke(); };
    sil([[0, 0], [len, 0], [len, .55], [len * .7, .55], [len * .64, .95], [len * .36, .95], [len * .3, .55], [0, .55]]);
    sil([[0, hh], [len, hh], [len, hh - .55], [len * .72, hh - .55], [len * .66, hh - .95], [len * .34, hh - .95], [len * .28, hh - .55], [0, hh - .55]]);
    const lg = g.createLinearGradient(0, 0, len, 0); for (let k = 0; k <= 6; k++) lg.addColorStop(k / 6, `hsl(${(hue + k * 60) % 360},95%,58%)`);
    g.fillStyle = lg; g.fillRect(.3, .58, len - .6, .14);
    text(g, 'VOLTA APEX', len / 2, hh - .62, .38, '#2b2f38', 900, 'center');
    const r = Math.min((hh - 2.1) / 2, len / 6.9), cy = hh / 2;
    [len * .175, len * .5, len * .825].forEach((c, k) => cardFan(g, c, cy, r, angleAt(t, 3, auto) + ph + k * 1.27, spd));
  });
  // 16-pin + extra 8-pin on top (flagship power)
  box(g, x + len - 1.85, sy + sw * .2, z + hh, 1.45, sw * .56, .4, { top:'#24282d', left:'#1b1e22', right:'#15171a', edge:'#0b0c0e' });
  box(g, x + len - 3.25, sy + sw * .26, z + hh, 1.15, sw * .44, .32, { top:'#24282d', left:'#1b1e22', right:'#15171a', edge:'#0b0c0e' });
  return { plug:[x + len - 1.1, sy + sw * .48, z + hh + .4] };
}
function gpuPcieFingers(g, x, y, z, len) {
  box(g, x, y, z - .22, len, .42, .28, { top:'#c9a227', left:'#a8861c', right:'#8f7016', edge:'#6b5410' });
}
function textSpaced(g, s, x, y, size, col, w = 900, align = 'center', tracking = .06) {
  g.font = `${w} ${size}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  g.fillStyle = col; g.textAlign = 'left';
  const ch = s.split('');
  const widths = ch.map(c => g.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (ch.length - 1);
  let cx = align === 'center' ? x - total / 2 : x;
  ch.forEach((c, i) => { g.fillText(c, cx, y); cx += widths[i] + tracking; });
}
function labelTwo(g, a, b, x, y, size, col) {
  g.font = `900 ${size}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  g.fillStyle = col; g.textAlign = 'left';
  const gap = size * 0.62, dr = size * 0.09;
  const wa = g.measureText(a).width, wb = g.measureText(b).width;
  const total = wa + gap + dr * 2 + gap + wb;
  let cx = x - total / 2;
  g.fillText(a, cx, y); cx += wa + gap;
  g.beginPath(); g.arc(cx + dr, y - size * 0.22, dr, 0, TAU); g.fill();
  cx += dr * 2 + gap;
  g.fillText(b, cx, y);
}
function deskGpuCable(g, plug, n, spread) {
  // Exit the card to the +x (PSU side) and run through the gap; never cross the cooler or fan face.
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * (spread || .22);
    strandB(g, cub3(
      [PSU.x + .15, PSU.y + PSU.d - .18, 1.5 + i * .1],
      [14.6, 9.6 + o * .6, 1.9],
      [plug[0] + 2.6, plug[1] - .25 + o, plug[2] + .15],
      [plug[0] + .05, plug[1], plug[2]]
    ), 2.0);
  }
}
function drawDeskGPU(g, t, spd, auto, rig) {
  bgClear(g);
  PSU_WATT = rig.psuw || '750W';
  V12 = true;
  S = 9.8;
  OX = 159; OY = 249;
  ui(g, rig, spd);
  cpuBoard(g, t, spd, false);
  const res = (rig.cooler || coolerStock)(g, t, spd, auto);
  cpuRAM(g, t);
  const apex = rig.card === 'apex';
  let plug, gx, gy, gz, gth, glen, ghh;
  if (apex) {
    // slightly forward of RAM ends so the longer card can pass in front toward the PSU
    gx = 0.35; gy = 9.92; gz = BZ; gth = 3.25; glen = 11.5; ghh = 6.35;
    gpuPcieFingers(g, 1.25, 10.85, BZ, 7.4);
    plug = gpuApex(g, gx, gy, gz, gth, glen, ghh, t, spd, auto, 0.6, 0).plug;
  } else {
    gx = 1.05; gy = 9.38; gz = BZ; gth = 1.85; glen = 8.15; ghh = 5.45;
    gpuPcieFingers(g, 1.25, 9.42, BZ, 7.5);
    plug = gpuHalo(g, gx, gy, gz, gth, glen, ghh, t, spd, auto, 0.55, 0).plug;
  }
  cable24(g);
  const hq = iso(res.heat[0], res.heat[1], res.heat[2]);
  const topY = iso(res.top[0], res.top[1], res.top[2])[1];
  g.save(); g.beginPath(); g.rect(0, 0, W, topY - 5); g.clip();
  streaksUp(g, hq[0] - res.hw, hq[0] + res.hw, topY + 18, res.hh, t, spd, '#f39200', 12, 11 + (rig.seed || 0));
  g.restore();
  // heat off the GPU shroud
  const ga = iso(gx, gy, gz + ghh), gb = iso(gx + glen, gy + gth, gz + ghh);
  streaksUp(g, Math.min(ga[0], gb[0]) - 8, Math.max(ga[0], gb[0]) + 16, Math.min(ga[1], gb[1]) + 8, apex ? 130 : 100, t, spd, '#f39a3c', apex ? 16 : 11, 8 + (rig.seed || 0));
  cpuPSU(g, t, spd, auto);
  deskGpuCable(g, plug, apex ? 3 : 2, apex ? .28 : .22);
  PSU_WATT = '750W';
}

/* ============================================================
   TideCore (S2). Open top cover so dual CPU, 8 RAM,
   hot-swap fans, front drive bays and redundant PSUs are visible.
   Fictional brand only. RandomX (CPU group).
   ============================================================ */
function drawServer2U(g, t, spd, auto, rig) {
  if (window.__transparent) g.clearRect(0, 0, W, H);
  else bgClear(g);
  S = 9.35;
  OX = 192; OY = 198;
  ui(g, rig, spd);
  drawTideCoreChassis(g, t, spd, auto, rig, { open:true, shadow:true, heat:true, ph:0 });
}

function drawServer2UDual(g, t, spd, auto, rig) {
  if (window.__transparent) g.clearRect(0, 0, W, H);
  else bgClear(g);
  S = 9.35;
  OX = 198; OY = 220;
  ui(g, rig, spd);
  const CH = 3.7, SEAM = .1;
  try {
    ZOFF = 0;
    drawTideCoreChassis(g, t, spd, auto, rig, { open:false, shadow:true, heat:false, ph:2.1, leftEar:true });
    ZOFF = CH + SEAM;
    drawTideCoreChassis(g, t, spd, auto, rig, { open:true, shadow:false, heat:true, ph:0, leftEar:true });
  } finally {
    ZOFF = 0;
  }
}

// v1202: Cluster = n x TideCore S2 stacked (same look as TideCore Dual): top unit open, lower units closed lid, rack ears on all,
// on a low rack base. Scaled down via rig.k about (ax, ay) so 5-stack still fits the 720x646 crop.
function drawTideCoreStack(g, t, spd, auto, rig) {
  if (window.__transparent) g.clearRect(0, 0, W, H);
  else bgClear(g);
  S = rig.S || 9.35;
  OX = rig.ox; OY = rig.oy;
  ui(g, rig, spd);
  const CH = 3.7, SEAM = .1, BASE = .5, n = rig.stack;
  try {
    ZOFF = 0;
    floorShadow(g, -.9, -.9, 13.6 + 2.0, 17.6 + 1.6);
    // rack base / plinth (dark steel) under the bottom unit
    box(g, -.35, -.35, 0, 13.6 + .7, 17.6 + .7, BASE - .12, { top:'#5a616c', left:'#3a3f47', right:'#2c3036', edge:'#16191d' });
    box(g, -.12, -.12, BASE - .12, 13.6 + .24, 17.6 + .24, .12, { top:'#4a505b', left:'#30353c', right:'#262a30', edge:'#16191d' });
    for (let i = 0; i < n; i++) {
      const top = i === n - 1;
      ZOFF = BASE + i * (CH + SEAM);
      drawTideCoreChassis(g, t, spd, auto, rig, { open: top, shadow: false, heat: top, ph: top ? 0 : 2.1 + (n - 2 - i) * 1.7, leftEar: true });
    }
  } finally {
    ZOFF = 0;
  }
}

function drawTideCoreChassis(g, t, spd, auto, rig, opt) {
  const open = opt.open !== false;
  const doShadow = !!opt.shadow, doHeat = !!opt.heat, ph0 = opt.ph || 0;
  let heatHs = null;
  const CW = 13.6, CD = 17.6, CH = 3.7, WT = .32, FL = .36;
  const SIL  = { top:'#e8ebef', left:'#d3d7de', right:'#b9bfc8', edge:'#7d838f' };
  const SIL2 = { top:'#d4d8de', left:'#c0c5cd', right:'#a7aeb8', edge:'#6e7480' };
  const pulse = (k) => .5 + .5 * Math.sin(TAU * t / T * 2 + k * 1.15 + ph0);

  const psuD = 3.05, psuY0 = WT, psuY1 = psuY0 + psuD;
  const drvY1 = CD - .16, bayDepth = 1.32;
  const drvY0 = drvY1 - bayDepth;
  const fanD = 1.52, fanY1 = drvY0 - .24, fanY0 = fanY1 - fanD;
  const mbY0 = psuY1 + .38, mbY1 = fanY0 - .12;

  if (doShadow) floorShadow(g, -.7, -.7, CW + 1.6, CD + 1.2);

  box(g, 0, 0, 0, CW, CD, FL, SIL2);
  box(g, 0, 0, FL, WT, CD, CH - FL, SIL);
  box(g, 0, 0, FL, CW, WT, CH - FL, SIL);
  const lip = .42, lh = .14;

  if (open) {
    faceDo(g, 'pz', WT, WT, FL, () => {
      g.fillStyle = 'rgba(90,98,110,.12)';
      g.fillRect(0, 0, CW - 2 * WT, CD - 2 * WT);
    });
    box(g, 0, 0, CH - lh, WT + lip, CD, lh, SIL);
    box(g, CW - WT - lip, 0, CH - lh, WT + lip, CD, lh, SIL);
    box(g, 0, 0, CH - lh, CW, WT + lip, lh, SIL);

    [[1.55, 0.06], [CW - 1.85, 0.06]].forEach(([hx, hy]) => {
      box(g, hx, hy, CH - .02, 1.15, .55, .28, { top:'#9aa1ab', left:'#8a909c', right:'#6e7480', edge:'#4a505b' });
      box(g, hx + .15, hy + .12, CH + .26, .85, .32, .18, { top:'#c9ced6', left:'#b0b6bf', right:'#8f96a2', edge:'#5d636e' });
    });
    [[WT + .35, CD - 1.05], [CW - WT - .7, CD - 1.05], [WT + .35, psuY1 + .25], [CW - WT - .7, psuY1 + .25]].forEach(([sx, sy], i) => {
      box(g, sx, sy, CH - .02, .38, .38, .12, { top:'#8f96a2', left:'#7d838f', right:'#656b75', edge:'#4a505b' });
      const hh = i < 2 ? .55 : .2;
      cylZ(g, sx + .19, sy + .19, CH + .1, .13, hh, QD);
      const cap = iso(sx + .19, sy + .19, CH + .1 + hh);
      g.beginPath(); g.ellipse(cap[0], cap[1], 2.1, 1.25, 0, 0, TAU);
      g.fillStyle = '#d8dce2'; g.fill(); g.strokeStyle = '#8a909c'; g.lineWidth = .7; g.stroke();
      if (i < 2) { g.strokeStyle = '#6b717d'; g.lineWidth = .8; g.beginPath(); g.moveTo(cap[0] - 1.3, cap[1]); g.lineTo(cap[0] + 1.3, cap[1]); g.stroke(); }
    });
  } else {
    // closed lid — the upper unit sits on this panel
    box(g, 0, 0, CH - .16, CW, CD, .16, SIL);
    faceDo(g, 'pz', 0, 0, CH, () => {
      rr(g, WT + .08, WT + .08, CW - 2 * WT - .16, CD - 2 * WT - .16, .12, '#dfe3e8');
      g.strokeStyle = 'rgba(120,128,140,.28)'; g.lineWidth = .8 / S;
      for (let u = WT + .4; u < CW - WT; u += .45) { g.beginPath(); g.moveTo(u, WT + .2); g.lineTo(u, CD - WT - .2); g.stroke(); }
    });
  }

  if (open) {
    const psuGap = .16;
    const psuW = (CW - 2 * WT - psuGap) / 2;
    const psuH = CH - FL;
    for (let i = 0; i < 2; i++) {
      const px = WT + i * (psuW + psuGap), py = psuY0, pw = psuW;
      box(g, px, py, FL, pw, psuD, psuH, BLK);
      faceDo(g, 'pz', px, py, FL + psuH, () => {
        rr(g, .14, .14, pw - .28, psuD - .28, .12, '#1c1f24');
        text(g, 'VoltBox', .4, .62, .4, '#c9ced6', 900);
        text(g, '800W', pw - .35, .62, .38, LIME_C, 900, 'right');
        g.strokeStyle = '#c9ced6'; g.lineWidth = 1.4 / S; g.lineCap = 'round';
        g.beginPath(); g.moveTo(pw * .28, psuD * .42); g.lineTo(pw * .28, psuD * .78); g.lineTo(pw * .72, psuD * .78); g.lineTo(pw * .72, psuD * .42); g.stroke();
        g.save(); g.beginPath(); g.rect(.28, .7, pw - .56, psuD * .22); g.clip();
        g.strokeStyle = '#5d646f'; g.lineWidth = .7 / S;
        const hs = .18, dx = hs * 1.5, dy = hs * Math.sqrt(3);
        for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) {
          hexPath(g, .28 + c * dx, .74 + r * dy / 2 + ((c & 1) ? dy / 4 : 0), hs * .85); g.stroke();
        }
        g.restore();
      });
      faceDo(g, 'py', px, py + psuD, FL + psuH, () => {
        rr(g, .1, .1, pw - .2, psuH - .2, .1, '#22262b');
        rr(g, pw * .18, .22, pw * .64, .5, .06, '#3a3f48');
        for (let k = 0; k < 6; k++) rr(g, pw * .22 + k * (pw * .09), .32, .1, .3, .02, '#d4b06a');
      });
      const led = iso(px + pw - .35, py + psuD, FL + psuH - .28);
      ledGlow(g, led[0], led[1], 1.2, P.green, .55 + .45 * pulse(i + 2));
    }

    const mbX = WT + .4, mbW = CW - 2 * WT - .8;
    const mbZ = FL + .08, mbD = mbY1 - mbY0;
    [[0, 0], [mbW - .5, 0], [0, mbD - .5], [mbW - .5, mbD - .5]].forEach(([u, v]) => {
      box(g, mbX + u, mbY0 + v, FL, .5, .5, mbZ - FL, { top:'#d8b85a', left:'#c4a24a', right:'#a8873a', edge:'#8a6a2a' });
    });
    box(g, mbX, mbY0, mbZ, mbW, mbD, .32, PCB);
    faceDo(g, 'pz', mbX, mbY0, mbZ + .32, () => {
      g.strokeStyle = 'rgba(120,138,158,.34)'; g.lineWidth = 1 / S;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(.35, .5 + i * .7); g.lineTo(1.6, .5 + i * .7); g.stroke(); }
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(mbW - 1.6, .5 + i * .7); g.lineTo(mbW - .35, .5 + i * .7); g.stroke(); }
    });

    var hsW = 3.15, hsD = 3.45, hsH = 2.52;
    var hsZ = mbZ + .32;
    const ramW = .36, ramPitch = .78, ramH = 2.12 * .6;
    const pairW = 2 * hsW + 1.05;
    const hsX = [mbX + (mbW - pairW) / 2, mbX + (mbW - pairW) / 2 + hsW + 1.05];
    const hsY0 = mbY0 + .8;
    const hsY = [hsY0, hsY0];

    hsX.forEach((x) => {
      faceDo(g, 'pz', mbX, mbY0, mbZ + .32, () => {
        const sx = x - mbX - .08, sy = hsY0 - mbY0 - .08;
        rr(g, sx, sy, hsW + .16, hsD + .16, .12, '#8d949e');
        rr(g, sx + .2, sy + .2, hsW - .24, hsD - .24, .1, '#2a2e34');
      });
    });

    box(g, mbX + .15, mbY0 + .1, hsZ, mbW - .3, .42, .5, ALU);
    faceDo(g, 'pz', mbX + .15, mbY0 + .1, hsZ + .5, () => {
      g.strokeStyle = 'rgba(80,88,100,.55)'; g.lineWidth = .8 / S;
      for (let u = .12; u < mbW - .4; u += .18) { g.beginPath(); g.moveTo(u, .08); g.lineTo(u, .34); g.stroke(); }
    });
    const chX = mbX + mbW / 2 - 1.05, chY = mbY0 + .12;
    box(g, chX, chY, hsZ, 2.1, .42, .4, ALU);
    faceDo(g, 'pz', chX, chY, hsZ + .4, () => rr(g, .3, .15, 1.5, .4, .1, '#2a2e34'));

    function srvHS(x, y) {
      box(g, x - .16, y - .16, hsZ, hsW + .32, hsD + .32, .14, { top:'#3a3f47', left:'#2a2e34', right:'#22262b', edge:'#5d636e' });
      box(g, x + .14, y + .14, hsZ + .14, hsW - .28, hsD - .28, .16, { top:'#c9955a', left:'#b07d42', right:'#8e6230', edge:'#6e4a20' });
      box(g, x, y, hsZ + .3, hsW, hsD, hsH - .3, FIN);
      finFace(g, 'px', x + hsW, y, hsZ + hsH, hsD, hsH - .3);
      finFace(g, 'py', x, y + hsD, hsZ + hsH, hsW, hsH - .3);
      faceDo(g, 'pz', x, y, hsZ + hsH, () => {
        g.strokeStyle = 'rgba(90,98,110,.55)'; g.lineWidth = .85 / S;
        for (let u = .16; u < hsW - .08; u += .2) { g.beginPath(); g.moveTo(u, .1); g.lineTo(u, hsD - .1); g.stroke(); }
        g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = .7 / S;
        for (let u = .26; u < hsW - .08; u += .2) { g.beginPath(); g.moveTo(u, .1); g.lineTo(u, hsD - .1); g.stroke(); }
      });
      [0.3, 0.5, 0.7].forEach(f => {
        const px = x + hsW * f;
        pipePath(g, [[px, y + .2, hsZ + hsH + .03], [px, y + hsD - .2, hsZ + hsH + .03]]);
      });
    }
    hsX.forEach((x, i) => srvHS(x, hsY[i]));
    heatHs = { hsX, hsY, hsW, hsD, hsZ, hsH };

    const ramY0 = hsY0 + hsD + .45;
    const ramD = Math.min(2.7, fanY0 - .45 - ramY0);
    hsX.forEach((hx, bank) => {
      const bankW = 4 * ramPitch - (ramPitch - ramW);
      const rx0 = hx + (hsW - bankW) / 2;
      for (let s = 0; s < 4; s++) {
        const rx = rx0 + s * ramPitch;
        box(g, rx, ramY0, hsZ, ramW, ramD, ramH, { top:'#2e3239', left:'#30353c', right:'#2a2e34', edge:'#5d636e' });
        faceDo(g, 'pz', rx, ramY0, hsZ + ramH, () => rr(g, .05, .12, ramW - .1, ramD - .24, .06, hexA(LED_W, .28 + .45 * pulse(bank * 4 + s))));
        faceDo(g, 'px', rx + ramW, ramY0, hsZ + ramH, () => {
          g.beginPath(); g.moveTo(.2, .12); g.lineTo(ramD - .2, .12); g.lineTo(ramD - .35, ramH * .7); g.lineTo(.35, ramH * .7); g.closePath();
          g.fillStyle = '#aeb5bf'; g.fill();
          g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .7 / S; g.stroke();
        });
      }
    });

    const bled = iso(mbX + mbW - .4, mbY0 + mbD - .35, mbZ + .4);
    ledGlow(g, bled[0], bled[1], 1.4, P.green, ((t / T * 6 + ph0) % 1) < .55 ? 1 : .25);
  }

  box(g, CW - WT, 0, FL, WT, CD, CH - FL, SIL);
  box(g, CW - WT - lip, 0, CH - lh, WT + lip, CD, lh, SIL);
  brushed(g, 'px', CW, 0, CH, CD, CH, 'u');
  faceDo(g, 'px', CW, 0, CH, () => { embossX(g, CD, CH, 'TIDECORE', CH * .40, .77); });

  const nFan = 4;
  const fanInner = CW - 2 * WT - .16;
  const fanW = fanInner / nFan;
  const fanH = CH - FL - .18;
  const fanX0 = WT + .08;
  for (let i = 0; i < nFan; i++) {
    const fx = fanX0 + i * fanW, fy = fanY0, fw = fanW - .1;
    box(g, fx, fy, FL, fw, fanD, fanH, { top:'#3a3f47', left:'#2a2e34', right:'#22262b', edge:'#5d636e' });
    if (open) box(g, fx + fw * .22, fy + .08, FL + fanH, fw * .56, .32, .14, { top:'#c9ced6', left:'#b0b6bf', right:'#8f96a2', edge:'#5d636e' });
    faceDo(g, 'py', fx, fy + fanD, FL + fanH, () => {
      const c = .28, m = .08;
      g.beginPath(); g.moveTo(m + c, m); g.lineTo(fw - m - c, m); g.lineTo(fw - m, m + c); g.lineTo(fw - m, fanH - m - c);
      g.lineTo(fw - m - c, fanH - m); g.lineTo(m + c, fanH - m); g.lineTo(m, fanH - m - c); g.lineTo(m, m + c); g.closePath();
      g.fillStyle = '#1c1f24'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = .8 / S; g.stroke();
      const rad = Math.min(fw, fanH) * .40;
      fanVol(g, fw / 2, fanH / 2, rad, angleAt(t, 2, auto) + i * .7 + ph0, spd, 9, 1, { plain:true });
      [[m, m, 1, 1], [fw - m, m, -1, 1], [m, fanH - m, 1, -1], [fw - m, fanH - m, -1, -1]].forEach(([u, v, sx, sy]) => {
        const s = .42;
        g.beginPath(); g.moveTo(u + sx * c, v); g.lineTo(u + sx * s, v); g.lineTo(u, v + sy * s); g.lineTo(u, v + sy * c); g.closePath();
        g.fillStyle = '#454b54'; g.fill();
        g.beginPath(); g.arc(u + sx * .22, v + sy * .22, .08, 0, TAU); g.fillStyle = '#15171a'; g.fill();
      });
    });
  }

  box(g, WT, fanY1, FL, CW - 2 * WT, .1, .28, { top:'#2a2e34', left:'#1f2227', right:'#181a1e', edge:'#5a616c' });

  const cols = 4, rows = 2;
  const bayAreaW = CW - 2 * WT - .1;
  const bayW = bayAreaW / cols, bayH = (CH - FL - .1) / rows;
  const bayD = drvY1 - drvY0;
  const lipD = .48;
  const rowOrder = [1, 0];
  rowOrder.forEach(r => {
    for (let c = 0; c < cols; c++) {
      const dx = WT + .05 + c * bayW;
      const dz = FL + .05 + (1 - r) * bayH;
      const dw = bayW - .08, dh = bayH - .08;
      const CAGE = { top:'#4a505b', left:'#3a3f47', right:'#2a2e34', edge:'#6b717d' };
      box(g, dx, drvY0, dz, dw, bayD, .1, CAGE);
      box(g, dx, drvY0, dz, .12, bayD, dh, CAGE);
      box(g, dx + dw - .12, drvY0, dz, .12, bayD, dh, CAGE);
      box(g, dx, drvY1 - lipD, dz + dh - .1, dw, lipD, .1, CAGE);
      box(g, dx, drvY1 - .22, dz, dw, .22, dh, CAGE);
      faceDo(g, 'py', dx, drvY1, dz + dh, () => {
        rr(g, .05, .05, dw - .1, dh - .1, .07, '#d5d9df');
        rr(g, .1, .1, dw - .2, dh - .2, .06, '#3d434c');
        rr(g, dw * .12, dh * .28, dw * .76, dh * .46, .07, '#c5cad2');
        rr(g, dw * .22, dh * .38, dw * .56, .2, .04, '#eef0f3');
        g.fillStyle = '#6b717d'; g.fillRect(dw * .28, dh * .64, dw * .44, .08);
      });
      const i = r * 4 + c;
      const freq = 2.6 + (i * 1.13) % 3.4;
      const phase = ph0 * .35 + i * .63 + r * .91;
      const u = (t / T * freq + phase) % 1;
      const duty = .42 + (i % 3) * .08;
      const isGreen = (i % 2 === 0) ? (u < duty) : (u >= (1 - duty));
      const q = iso(dx + dw - .22, drvY1, dz + dh * .2);
      ledGlow(g, q[0], q[1], 1.2, isGreen ? P.green : RED, .95);
    }
  });
  box(g, WT, drvY1 - .08, FL + .05 + bayH - .06, bayAreaW, .16, .12, SIL2);

  box(g, 0, CD - .18, 0, CW, .18, .52, SIL);
  box(g, 0, CD - .18, CH - .16, CW, .18, .16, SIL);
  box(g, 0, CD - .18, 0, WT, .18, CH, SIL);
  box(g, CW - WT, CD - .18, 0, WT, .18, CH, SIL);
  const earW = .62, earD = .22;
  box(g, CW, CD - earD, 0, earW, earD, CH, SIL);
  if (opt.leftEar) {
    box(g, -earW, CD - earD, 0, earW, earD, CH, SIL);
    faceDo(g, 'py', -earW, CD, CH, () => {
      rr(g, .06, .18, earW - .12, CH - .36, .08, '#c5cad2');
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(earW / 2, .65 + k * 1.05, .11, 0, TAU); g.fillStyle = '#5d636e'; g.fill(); }
    });
  }
  faceDo(g, 'py', CW, CD, CH, () => {
    rr(g, .06, .14, earW - .12, CH - .28, .08, '#c5cad2');
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(earW * .72, .55 + k * 1.05, .1, 0, TAU); g.fillStyle = '#5d636e'; g.fill(); }
    g.beginPath(); g.arc(earW * .28, .55, .12, 0, TAU); g.fillStyle = '#2fbf71'; g.fill();
    g.beginPath(); g.arc(earW * .28, 1.0, .1, 0, TAU); g.fillStyle = hexA('#3b82f6', .55 + .45 * pulse(5)); g.fill();
    modelTag(g, .06, CH - .95, earW - .14, .52, 'S2', .28);
  });
  faceDo(g, 'px', CW + earW, CD - earD, CH, () => {
    rr(g, .03, .1, earD - .06, CH - .2, .05, '#d3d7de');
  });
  faceDo(g, 'py', 0.15, CD, .52, () => {
    modelTag(g, .2, .06, 3.78, .39, 'TIDECORE', .25);
  });

  if (doHeat && heatHs) {
    const { hsX, hsY, hsW, hsD, hsZ, hsH } = heatHs;
    hsX.forEach((x, i) => {
      const a = iso(x, hsY[i], hsZ + hsH), b = iso(x + hsW, hsY[i] + hsD, hsZ + hsH);
      const x0 = Math.min(a[0], b[0]) - 6, x1 = Math.max(a[0], b[0]) + 10;
      const yb = Math.min(a[1], b[1]) + 6;
      streaksUp(g, x0, x1, yb, 100, t, spd, '#f39200', 11, 12 + i * 7 + (rig.seed || 0));
    });
  }
}

  const A = { W, H, Y0: ART_Y0, Y1: ART_Y1, RIGS, byId: Object.fromEntries(RIGS.map(r => [r.id, r])) };
  A.draw = function (g, id, t, spd, cw, dpr) {
    const rig = A.byId[id];
    if (!rig) return;
    const s = cw / W;
    g.setTransform(dpr * s, 0, 0, dpr * s, 0, -A.Y0 * dpr * s);
    g.clearRect(0, A.Y0, W, A.Y1 - A.Y0);
    g.save();
    rig.draw(g, t, spd, false, rig);
    g.restore();
  };
  return A;
})();
