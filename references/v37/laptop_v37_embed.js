/* v37 starter laptop: embed library (no UI, no loop, no DOM).
   Contract = v1 ART (v1/src/shell.html): ART_V37.draw(g, id, t, spd, cw, dpr) paints the art band y 67..390.
   spd comes from the caller (server rpm: 0 if OFF / kWh empty / hp 0 / breaker). auto is always false; no sProf.
   Original drawing. Fictional "Driftbook" laptop. No real brands, no real software, no numbers on screen.
   Only global created: window.ART_V37. */
window.ART_V37 = (function () {
  'use strict';
  const W = 360, H = 440, Y0 = 67, Y1 = 390, TAU = Math.PI * 2;
  const CO = Math.cos(Math.PI / 6), SI = 0.5;
  const P = {
    top: '#f6f7f9', left: '#e7e9ed', right: '#d3d7de', edge: '#bcc1ca',
    o2: '#f39200', green: '#2fbf71'
  };
  const SC = 9.6, OXC = 166, OYC = 214;                       // projection (local, not globals)
  const iso = (x, y, z) => [OXC + (x - y) * CO * SC, OYC + (x + y) * SI * SC - z * SC];
  const clamp01 = v => Math.max(0, Math.min(1, Number(v) || 0));
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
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
  // warm air from the side vent; strength and drift speed follow spd; nothing when spd = 0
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
    ledGlow(g, l[0], l[1], 1.3, P.green, .9);                  // charger LED stays on (plugged in)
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
    // activity LED (orange) breathes only while working; status LED (green) = mining on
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
      // generic fictional HUD, no numbers. Motion speed follows spd; idle (spd 0) = still and dim.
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
        const amp = spd;                                       // flat line when idle
        const yy = y0 + 6.55 - amp * (.45 * Math.sin(ph) + .22 * Math.sin(2 * ph + 1.3));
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
  // rig.draw(g, t, spd, auto, rig): art only, never UI. auto ignored (always false in embed).
  function drawLaptop(g, t, spd) {
    spd = clamp01(spd); t = Number(t) || 0;
    g.beginPath(); g.rect(0, Y0, W, Y1 - Y0); g.clip();
    g.fillStyle = '#ffffff'; g.fillRect(0, Y0, W, Y1 - Y0);
    desk(g); charger(g); base(g, t, spd); lid(g, t, spd);
    streaksSide(g, iso(LW, 1.4, .6), iso(LW, 6.0, .6), t, spd, '#f39200', 10, 7);
  }
  const RIGS = [{ id: 'laptop_starter', title: 'Laptop · Starter', sub: 'Tier 0 · Starter gift · Driftbook M14 (fictional)', draw: drawLaptop }];
  const A = { W, H, Y0, Y1, RIGS, byId: Object.fromEntries(RIGS.map(r => [r.id, r])) };
  A.draw = function (g, id, t, spd, cw, dpr) {
    const rig = A.byId[id], s = cw / W;
    if (!rig) return;
    g.setTransform(dpr * s, 0, 0, dpr * s, 0, -Y0 * dpr * s);
    g.clearRect(0, Y0, W, Y1 - Y0);
    g.save(); rig.draw(g, t, spd, false, rig); g.restore();
  };
  return Object.freeze(A);
})();
