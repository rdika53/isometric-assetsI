/* Draws IsoArt canvases. Clock is kept per rig id so a 5s re-render does not reset the fan.
   spd comes from data-rpm (server rpm). auto=false. Does not compute production. */
'use strict';
(function () {
  const ART_ID = {
    start: 'c0', tb1: 'c0',
    rx1: 'c18', rtx1: 'c19',
    cpu1: 'c2', cpu2: 'c3', cpu3: 'c4', cpu4: 'c5',
    tc1: 'c20', tc2: 'c21', tc3: 'c22', tc4: 'c23', tc5: 'c24',
    gpu1: 'c15', gpu2: 'c16', gpu3: 'c17',
    a1: 'c7', a2: 'c12', a3: 'c8', a4: 'c10', a5: 'c13', a6: 'c11', a7: 'c14',
    d1: 'c25', d2: 'c26', d3: 'c27', d4: 'c28', d5: 'c29', d6: 'c30', d7: 'c31',
  };
  const NAME_ID = {
    'Tidebook': 'c0',
    'TideRX': 'c18',
    'TideRTX': 'c19',
    'TideM1': 'c2',
    'Breeze S1': 'c2',
    'CPU · Stock': 'c2',
    'TideM2': 'c3',
    'FrostPeak T1 Tower': 'c3',
    'CPU · Tower': 'c3',
    'TideM3': 'c4',
    'FrostPeak PA-D2 Dual': 'c4',
    'CPU · Dual': 'c4',
    'TideM4': 'c5',
    'Glacier 240 AIO': 'c5',
    'CPU · AIO': 'c5',
    'TideCore': 'c20',
    'TideCore x2': 'c21',
    'TideCore Dual': 'c21',
    'TideCore x3': 'c22',
    'TideCore x4': 'c23',
    'TideCore x5': 'c24',
    'GT Rig': 'c15',
    'RX Rig': 'c16',
    'RTX Rig': 'c17',
    'VOLTA B6 Blower Rig': 'c15',
    'FrostPeak RX-58 x6': 'c16',
    'FrostPeak X-90 x5': 'c17',
    'HashBrick H1': 'c7',
    'HashBrick H2 Dual': 'c12',
    'HashBrick H3': 'c8',
    'HashBrick H3 Pro': 'c8',   // old pre-split name; the PRO (BTC) tile is 'HashBrick H3 PRO' → c27
    'HashBrick H4': 'c10',
    'HashBrick H4 Dual': 'c13',
    'HashBrick H5 Hydro': 'c11',
    'HashBrick H5 Hydro Dual': 'c14',
    'HashBrick H1 PRO': 'c25',
    'HashBrick H2 Dual PRO': 'c26',
    'HashBrick H3 PRO': 'c27',
    'HashBrick H4 PRO': 'c28',
    'HashBrick H4 Dual PRO': 'c29',
    'HashBrick H5 Hydro PRO': 'c30',
    'HashBrick H5 Hydro Dual PRO': 'c31',
    'HashBrick H9': 'c7',
    'HashBrick H9 Dual': 'c12',
    'HashBrick H17 Pro': 'c8',
    'HashBrick H21': 'c10',
    'HashBrick H21 Dual': 'c13',
    'HashBrick H23 Hyd': 'c11',
    'HashBrick H23 Hyd Dual': 'c14',
  };
  window.isoArtId = function (modelId, model) {
    if (modelId && ART_ID[modelId]) return ART_ID[modelId];
    if (model && NAME_ID[model]) return NAME_ID[model];
    return '';
  };
  window.isoCanvasHtml = function (artId, rpm, rid) {
    if (!artId || !window.IsoArt || !window.IsoArt.byId[artId]) return '';
    const sp = (typeof rpm === 'number' && isFinite(rpm)) ? Math.max(0, rpm) : 0;
    return '<canvas class="iso" data-art="' + artId + '" data-rpm="' + sp + '" data-rid="' +
      String(rid == null ? artId : rid).replace(/"/g, '') + '" aria-hidden="true"></canvas>';
  };

  const clock = new Map();
  let last = performance.now();
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!window.IsoArt) { requestAnimationFrame(tick); return; }
    document.querySelectorAll('canvas.iso').forEach((c) => {
      const id = c.dataset.art;
      if (!IsoArt.byId[id]) return;
      const spd = Math.max(0, Number(c.dataset.rpm) || 0);
      const key = c.dataset.rid || id;
      if (!clock.has(key)) clock.set(key, 0);
      if (!reduce) clock.set(key, clock.get(key) + dt * spd);
      const t = clock.get(key);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(32, c.clientWidth || 160);
      const ch = Math.round(cw * (IsoArt.Y1 - IsoArt.Y0) / IsoArt.W);
      const Wpx = Math.round(cw * dpr), Hpx = Math.round(ch * dpr);
      if (c.width !== Wpx || c.height !== Hpx) { c.width = Wpx; c.height = Hpx; }
      const g = c.getContext('2d');
      if (!g) return;
      IsoArt.draw(g, id, t, reduce ? 0 : spd, cw, dpr);
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
