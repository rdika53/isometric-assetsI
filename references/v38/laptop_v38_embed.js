/* v38 starter laptop scene: embed library (no UI, no loop, no DOM). PROTO ART, not product art.
   Contract: ART_V38.draw(g, id, t, spd, cw, ch, dpr) paints the WHOLE scene canvas (cw x ch CSS px).
   Caller: t = now / 1000 (seconds, never t += dt * spd); spd = 0..1 from server rpm
   (0 if OFF / kWh empty / hp 0 / breaker). All motion inside draw is phase = t * spd * k,
   so spd 0 = fully still: no vent air, no dust drift, screen dim, activity + status LEDs off,
   only the charger LED stays lit.
   Laptop geometry lifted from v37 (fictional "Driftbook M14"), not redesigned. The v37 tile HUD
   and FAN bar are NOT baked in; the lid screen keeps only a quiet ring + wave, no numbers, no bars.
   Original drawing. No real brands, no real software, no mining company or pool names.
   Only global created: window.ART_V38. */
window.ART_V38 = (function () {
  'use strict';
  const TAU = Math.PI * 2;
  const CO = Math.cos(Math.PI / 6), SI = 0.5;
  const P = {
    top: '#f6f7f9', left: '#e7e9ed', right: '#d3d7de', edge: '#bcc1ca',
    o2: '#f39200', green: '#2fbf71'
  };
  // v37 tile projection kept as the laptop's local space; the scene scales it to fit
  const SC = 9.6, OXC = 166, OYC = 214;
  const BX0 = 52, BX1 = 322, BY0 = 96, BY1 = 360;              // laptop + mat + charger bbox in local px
  const iso = (x, y, z) => [OXC + (x - y) * CO * SC, OYC + (x + y) * SI * SC - z * SC];
  const clamp01 = v => Math.max(0, Math.min(1, Number(v) || 0));
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const hash = (i, k) => { const s = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
  function poly(g, pts, fill, stroke, lw = 1) {
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
  }
  function box(g, x, y, z, w, d, h, c = {}) {
    const t = c.top || P.top, l = c.left || P.left, r = c.right || P.right, e = c.edge === undefined ? P.edge : c.edge;
    poly(g, [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)], r, e, .8);
    poly(g, [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], l, e, .8);
    poly(g, [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], t, e, .8);
  }
  function quadDo(g, p00, p10, p01, Lw, Lh, fn) {
    g.save();
    g.transform((p10[0] - p00[0]) / Lw, (p10[1] - p00[1]) / Lw, (p01[0] - p00[0]) / Lh, (p01[1] - p00[1]) / Lh, p00[0], p00[1]);
    try { fn(); } finally { g.restore(); }
  }
  const topDo = (g, x, y, z, w, d, fn) => quadDo(g, iso(x, y, z), iso(x + w, y, z), iso(x, y + d, z), w, d, fn);
  function rr(g, x, y, w, h, r, f) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fillStyle = f; g.fill(); }
  function ledGlow(g, x, y, r, col, on) {
    g.save();
    if (on > 0) {
      const gr = g.createRadialGradient(x, y, 0, x, y, r * 4);
      gr.addColorStop(0, hexA(col, .5 * on)); gr.addColorStop(1, hexA(col, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 4, 0, TAU); g.fill();
    }
    g.fillStyle = on > .5 ? col : hexA(col, .3 + .3 * on); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.restore();
  }
  // warm air from the side vent; phase = t * spd; nothing when spd = 0
  function streaksSide(g, a, b, t, spd, col, n, seed) {
    if (spd <= 0) return;
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const rnd = k => { const s = Math.sin((i + 1) * 12.9898 * (k + seed) + seed * 78.233) * 43758.5453; return s - Math.floor(s); };
      const u = rnd(1), bx = a[0] + (b[0] - a[0]) * u, by = a[1] + (b[1] - a[1]) * u;
      const ph = ((t * spd * .9 * (1 + Math.floor(rnd(3) * 2)) + rnd(4)) % 1 + 1) % 1;
      const dx = 16 + 40 * ph, dy = -2 - 30 * ph, len = 8 + 12 * rnd(2);
      const al = Math.sin(Math.PI * ph) * .5 * Math.min(1, .35 + spd);
      const x = bx + dx, y = by + dy;
      const gr = g.createLinearGradient(x, y, x - len * .35, y + len);
      gr.addColorStop(0, hexA(col, 0)); gr.addColorStop(1, hexA(col, al));
      g.strokeStyle = gr; g.lineWidth = 1.1 + rnd(5) * .9;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * .35, y + len); g.stroke();
    }
    g.restore();
  }

  /* ---------- laptop (geometry from v37) ---------- */
  const LW = 15, LD = 10.4, LH = .75, LIDH = 10.2, TILT = 2.2;
  function mat(g) {
    topDo(g, -1.2, -1.0, 0, LW + 2.4, LD + 2.6, () => rr(g, 0, 0, LW + 2.4, LD + 2.6, .9, '#2b2f37'));
    topDo(g, -1.2, -1.0, 0, LW + 2.4, LD + 2.6, () => { g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = .12; g.strokeRect(.3, .3, LW + 1.8, LD + 2.0); });
    poly(g, [iso(-.2, .2, 0), iso(LW + .5, .2, 0), iso(LW + .5, LD + .6, 0), iso(-.2, LD + .6, 0)], 'rgba(0,0,0,.28)');
  }
  function charger(g) {
    const cx = 16.2, cy = 9.6, a = iso(cx + .2, cy + .9, .35), p = iso(LW, 6.6, .38);
    g.save(); g.lineCap = 'round';
    g.strokeStyle = '#1c1f25'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(a[0] + 18, a[1] + 4, p[0] + 26, p[1] + 10, p[0] + 2, p[1]); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = .8;
    g.beginPath(); g.moveTo(a[0], a[1] - .6); g.bezierCurveTo(a[0] + 18, a[1] + 3.4, p[0] + 26, p[1] + 9.4, p[0] + 2, p[1] - .6); g.stroke();
    g.restore();
    box(g, cx, cy, 0, 2.6, 1.7, .9, { top: '#4a505c', left: '#3a3f49', right: '#2f343d', edge: '#262a31' });
    const l = iso(cx + 2.0, cy + 1.7, .5);
    ledGlow(g, l[0], l[1], 1.3, P.green, .9);                  // charger LED stays on (plugged in)
  }
  function base(g, t, spd) {
    box(g, 0, 0, 0, LW, LD, LH, { top: '#eef0f3', left: '#dfe2e7', right: '#cfd3da', edge: '#b8bdc6' });
    for (let i = 0; i < 9; i++) {
      const y = 1.4 + i * .55;
      poly(g, [iso(LW, y, .18), iso(LW, y + .32, .18), iso(LW, y + .32, .58), iso(LW, y, .58)], '#8d939e');
    }
    // vent slats glow faintly warm while working (steady, follows spd level, no motion)
    if (spd > 0) poly(g, [iso(LW, 1.3, .14), iso(LW, 6.3, .14), iso(LW, 6.3, .62), iso(LW, 1.3, .62)], hexA(P.o2, .12 * spd));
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
    // activity LED (orange) breathes only while working; status LED (green) = mining on
    const act = spd > 0 ? .55 + .45 * Math.sin(TAU * t * spd * .6) : 0;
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
      // quiet screen: one orbit ring + one wave. No numbers, no bars, no fan meter.
      const cx = x0 + w / 2, cy = y0 + 3.0, R = 1.55, ang = TAU * t * .5 * spd;
      g.lineWidth = .3; g.strokeStyle = '#2d3549'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
      if (on) {
        g.strokeStyle = '#f39200'; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, R, ang, ang + 1.9); g.stroke();
        g.fillStyle = hexA('#f39200', .2 + .25 * spd); g.beginPath(); g.arc(cx, cy, .5, 0, TAU); g.fill();
      }
      g.save(); g.beginPath(); g.rect(x0 + .4, y0 + 5.2, w - .8, 2.5); g.clip();
      g.strokeStyle = on ? hexA('#2fbf71', .85) : hexA('#55607a', .6); g.lineWidth = .14; g.beginPath();
      for (let k = 0; k <= 60; k++) {
        const u = k / 60, xx = x0 + .4 + u * (w - .8), ph = TAU * (u * 2 - t * .5 * spd);
        const yy = y0 + 6.45 - spd * (.45 * Math.sin(ph) + .22 * Math.sin(2 * ph + 1.3));
        k ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
      }
      g.stroke(); g.restore();
      const gl = g.createLinearGradient(x0, y0, x0 + w, y0 + h);
      gl.addColorStop(0, 'rgba(255,255,255,.07)'); gl.addColorStop(.45, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,.03)');
      g.fillStyle = gl; g.fillRect(x0, y0, w, h);
      g.save(); g.scale(.05, .05);
      g.font = '800 11px system-ui,sans-serif'; g.fillStyle = '#6b7383'; g.textAlign = 'center';
      g.fillText('DRIFTBOOK', (LW / 2) / .05, (LIDH - .35) / .05);
      g.restore();
    });
  }
  function drawLaptopLocal(g, t, spd) {
    mat(g); charger(g); base(g, t, spd); lid(g, t, spd);
    streaksSide(g, iso(LW, 1.4, .6), iso(LW, 6.0, .6), t, spd, '#f39200', 14, 7);
  }

  /* ---------- room scene (new in v38, original) ---------- */
  function room(g, cw, ch, L, t, spd) {
    const hz = L.hz, fy = L.fy;
    // back wall: dusky evening blue-grey, neutral under both dark and light chrome
    const wall = g.createLinearGradient(0, 0, 0, hz);
    wall.addColorStop(0, '#1e2431'); wall.addColorStop(1, '#2c3444');
    g.fillStyle = wall; g.fillRect(0, 0, cw, hz + 1);
    // window, upper left: night sky, still moon, still stars
    const wx = cw * .07, wy = ch * .11, ww = cw * .40, wh = Math.min(ch * .22, hz - ch * .16);
    rr(g, wx - 6, wy - 6, ww + 12, wh + 12, 8, '#161a23');
    const sky = g.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, '#16233d'); sky.addColorStop(1, '#2b3f62');
    rr(g, wx, wy, ww, wh, 5, sky);
    g.fillStyle = 'rgba(230,236,255,.75)';
    for (let i = 0; i < 14; i++) { const sx = wx + 6 + hash(i, 1) * (ww - 12), sy = wy + 6 + hash(i, 2) * (wh * .7); g.fillRect(sx, sy, 1.4, 1.4); }
    const mx = wx + ww * .72, my = wy + wh * .3, mr = Math.min(ww, wh) * .11;
    const mg = g.createRadialGradient(mx, my, 0, mx, my, mr * 4);
    mg.addColorStop(0, 'rgba(220,230,255,.22)'); mg.addColorStop(1, 'rgba(220,230,255,0)');
    g.fillStyle = mg; g.fillRect(wx, wy, ww, wh);
    g.fillStyle = '#e9edf7'; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
    g.fillStyle = '#16233d'; g.beginPath(); g.arc(mx + mr * .45, my - mr * .2, mr * .9, 0, TAU); g.fill();
    // far rooftops silhouette in window
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.fillStyle = '#111827';
    let x = wx; for (let i = 0; x < wx + ww; i++) { const bw = ww * (.1 + .12 * hash(i, 5)), bh = wh * (.12 + .22 * hash(i, 6)); g.fillRect(x, wy + wh - bh, bw + 1, bh); x += bw; }
    g.restore();
    g.fillStyle = '#161a23'; g.fillRect(wx + ww / 2 - 2, wy, 4, wh); g.fillRect(wx, wy + wh / 2 - 2, ww, 4);
    // shelf, upper right, with plain objects (no text)
    const sx0 = cw * .60, sy0 = ch * .22, sw = cw * .34;
    rr(g, sx0, sy0, sw, 6, 2, '#4a3a2e');
    rr(g, sx0 + sw * .08, sy0 - 34, 10, 34, 2, '#5d6b7d'); rr(g, sx0 + sw * .08 + 12, sy0 - 28, 9, 28, 2, '#8b6f52');
    rr(g, sx0 + sw * .08 + 23, sy0 - 31, 8, 31, 2, '#3f5a52');
    g.fillStyle = '#c9a77a'; g.beginPath(); g.arc(sx0 + sw * .72, sy0 - 11, 11, Math.PI, 0); g.fill();
    g.fillStyle = '#2f7a55'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(sx0 + sw * .72 + (i - 2) * 5, sy0 - 22 - (i % 2) * 6, 4, 10, (i - 2) * .35, 0, TAU); g.fill(); }
    // desk top
    const desk = g.createLinearGradient(0, hz, 0, fy);
    desk.addColorStop(0, '#5a3f2c'); desk.addColorStop(1, '#7a573c');
    g.fillStyle = desk; g.fillRect(0, hz, cw, fy - hz);
    g.strokeStyle = 'rgba(30,18,10,.18)'; g.lineWidth = 1;
    for (let i = 0; i < 9; i++) { const yy = hz + (fy - hz) * (i + .5) / 9 + Math.sin(i * 2.3) * 3; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(cw * .3, yy + 4, cw * .6, yy - 4, cw, yy + 2); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, hz, cw, 3);
    // desk front edge + floor
    g.fillStyle = '#3e2b1e'; g.fillRect(0, fy, cw, Math.max(10, ch * .018));
    const floor = g.createLinearGradient(0, fy, 0, ch);
    floor.addColorStop(0, '#151922'); floor.addColorStop(1, '#0e1117');
    g.fillStyle = floor; g.fillRect(0, fy + Math.max(10, ch * .018), cw, ch);
  }
  function lampAndProps(g, cw, ch, L, t, spd, back) {
    const hz = L.hz;
    const lx = cw * .12, ly = hz + (L.fy - hz) * .1;            // lamp base on desk, back left
    if (back) {
      // lamp light pool on the wall + desk (always on, static)
      const pool = g.createRadialGradient(lx + cw * .2, hz, 0, lx + cw * .2, hz, cw * .8);
      pool.addColorStop(0, 'rgba(255,196,120,.26)'); pool.addColorStop(1, 'rgba(255,196,120,0)');
      g.fillStyle = pool; g.fillRect(0, 0, cw, ch);
      // lamp
      g.strokeStyle = '#2a2d33'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 8, ly - ch * .13); g.lineTo(lx + cw * .1, ly - ch * .17); g.stroke();
      g.fillStyle = '#2a2d33'; g.beginPath(); g.ellipse(lx, ly + 2, 22, 6, 0, 0, TAU); g.fill();
      const hx = lx + cw * .1, hy = ly - ch * .17;
      g.save(); g.translate(hx, hy); g.rotate(.5);
      g.fillStyle = '#353941'; g.beginPath(); g.moveTo(-6, -10); g.lineTo(26, -14); g.lineTo(30, 14); g.lineTo(-6, 8); g.closePath(); g.fill();
      g.fillStyle = '#ffe2b0'; g.beginPath(); g.ellipse(29, 0, 3, 13, 0, 0, TAU); g.fill();
      g.restore();
      return;
    }
    // mug, front right on the desk (still, no steam)
    { const ux = cw * .87, uy = hz + (L.fy - hz) * .62;
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(ux, uy + 2, 19, 5.5, 0, 0, TAU); g.fill();
      rr(g, ux - 15, uy - 32, 30, 32, 5, '#d9dde4');
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(ux + 4, uy - 32, 11, 32);
      g.strokeStyle = '#d9dde4'; g.lineWidth = 4; g.beginPath(); g.arc(ux + 16, uy - 17, 7, -Math.PI / 2, Math.PI / 2); g.stroke();
      g.fillStyle = '#3a2618'; g.beginPath(); g.ellipse(ux, uy - 32, 14, 3.6, 0, 0, TAU); g.fill(); }
    // dust motes drifting through the lamp light: drift phase = t * spd; hidden at spd 0
    if (spd > 0) {
      const ox = lx + cw * .05, oy = hz - ch * .2, rw = cw * .55, rh = ch * .32;
      for (let i = 0; i < 26; i++) {
        const ph = ((t * spd * (.03 + .04 * hash(i, 3)) + hash(i, 4)) % 1 + 1) % 1;
        const px = ox + rw * ((hash(i, 1) + .15 * Math.sin(TAU * (ph + hash(i, 7)))) % 1);
        const py = oy + rh * ph;
        const a = Math.sin(Math.PI * ph) * .55 * Math.min(1, .3 + spd);
        g.fillStyle = `rgba(255,226,180,${a.toFixed(3)})`;
        g.beginPath(); g.arc(px, py, .8 + 1.2 * hash(i, 8), 0, TAU); g.fill();
      }
    }
  }
  function screenSpill(g, L, spd) {
    // soft light from the lid onto the mat/desk, steady at the spd level (no flicker)
    if (spd <= 0) return;
    const p = L.toScene(iso(LW / 2, 3, 0));
    const r = L.s * 150;
    const gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    gr.addColorStop(0, `rgba(120,160,255,${(.10 * spd).toFixed(3)})`); gr.addColorStop(1, 'rgba(120,160,255,0)');
    g.fillStyle = gr; g.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
  }
  function layout(cw, ch) {
    const hz = Math.round(ch * .43), fy = Math.round(ch * .88);
    const bw = BX1 - BX0, bh = BY1 - BY0;
    const s = Math.min(cw * .9 / bw, ch * .42 / bh);
    const cx = cw * .5, cy = ch * .45;
    const ox = cx - (BX0 + bw / 2) * s, oy = cy - (BY0 + bh / 2) * s;
    return { hz, fy, s, ox, oy, toScene: p => [ox + p[0] * s, oy + p[1] * s] };
  }
  function drawScene(g, t, spd, cw, ch) {
    const L = layout(cw, ch);
    room(g, cw, ch, L, t, spd);
    lampAndProps(g, cw, ch, L, t, spd, true);
    screenSpill(g, L, spd);
    g.save(); g.translate(L.ox, L.oy); g.scale(L.s, L.s);
    drawLaptopLocal(g, t, spd);
    g.restore();
    lampAndProps(g, cw, ch, L, t, spd, false);
    // quiet in-scene label (art is proto, not product)
    g.save(); g.font = '700 10px system-ui,sans-serif'; g.fillStyle = 'rgba(255,255,255,.28)'; g.textAlign = 'right';
    g.fillText('proto art', cw - 12, ch * .22 + 22); g.restore();
  }

  const RIGS = [{ id: 'laptop_starter', title: 'Laptop · Starter', sub: 'Tier 0 · Starter gift · Driftbook M14 (fictional) · proto art', label: 'proto art', draw: drawScene }];
  const A = { RIGS, label: 'proto art', byId: Object.fromEntries(RIGS.map(r => [r.id, r])) };
  // Fills the full canvas (cw x ch CSS px). Caller sizes the backing store to cw*dpr x ch*dpr.
  A.draw = function (g, id, t, spd, cw, ch, dpr) {
    const rig = A.byId[id];
    cw = Number(cw) || 0; ch = Number(ch) || 0; dpr = Number(dpr) || 1;
    if (!rig || cw <= 0 || ch <= 0) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, cw, ch);
    g.save(); rig.draw(g, Number(t) || 0, clamp01(spd), cw, ch); g.restore();
  };
  return Object.freeze(A);
})();
