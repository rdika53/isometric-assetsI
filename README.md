# Isometric assets – Bitcoin Idle: Cloud Mining Farm

Final snapshot **2026-12-02 (WIB)**. Working copy: `/workspace/idle-miner-proto`.

This repository is the final art and catalog drop for the 29 miner tiles (c0–c31). It is not the live game server.

## Style
- v36 canvas, 30° isometric, transparent crop **720×646 @2x**
- TideCore GIFs: 40 frames, 16 fps (2.5 s loop), under 1 MB
- Hardware brands are fictional (Tidebook, TideM, TideCore, HashBrick, VOLTA, VoltBox, FrostPeak, Glacier, Breeze, Tidepool)
- HashBrick tiles carry no coin logos (removed 2026-12-05). PRO line: embossed "PRO" (H3 style) below HASHBRICK; H3 / H3 PRO top box aligned with the top plate. Generator: `generator/iso-art-1205.js`

## Tier list (display names)
1. **Tidebook** — multi-algo starter (SHA-256 / RandomX / Etchash)
2. **CPU** (RandomX, XMR) — **TideM1**, **TideM2**, **TideM3**, **TideM4**
3. **PC** — **TideRX**, **TideRTX**
4. **GPU Rig** (Etchash, ETC) — **GT Rig**, **RX Rig**, **RTX Rig**
5. **TideCore** (RandomX, XMR) — **TideCore**, **TideCore x2**, **x3**, **x4**, **x5**
6. **ASIC DOGE** (Scrypt) — HashBrick regular: **H1**, **H2 Dual**, **H3**, **H4**, **H4 Dual**, **H5 Hydro**, **H5 Hydro Dual**
7. **ASIC BTC** (SHA-256) — HashBrick PRO: **H1 PRO**, **H2 Dual PRO**, **H3 PRO**, **H4 PRO**, **H4 Dual PRO**, **H5 Hydro PRO**, **H5 Hydro Dual PRO**

Internal art ids (c0, c2–c5, c7, c8, c10–c31) are unchanged. TideCore Dual was renamed **TideCore x2** (still c21). CPU Stock/Tower/Dual/AIO were renamed TideM1–4 (still c2–c5).

## Layout
- `source/` — `iso-art.js` (RIGS), `iso-farm.js`, `catalog.mjs` (29 models + category), `fixture-state.json`
- `tiles-final/` — 29 PNG tiles (720×646 @2x) and 5 TideCore GIFs (c20, c21/x2, c22–c24)
- `previews/` — `all-tiles-named.png` (29 tiles), `changes-1202b.png` (TideM1–4 + 14 HashBrick), `new-tiles-1202.png` (earlier 10-tile sheet)
- `generator/` — render pipeline (`render.html`, `render_tiles.py`, `render_contact.html`, `render_1202.py`, `render_1202b.py`, `iso-art-new.js`)
- `references/` — v37/v38 laptop references
- `GDD-LOCK-2026-11-30.md` / `.html` — GDD lock with the 2026-12-02 tier list
- `archive/_superseded/` — previous filenames (CPU Stock/Tower/Dual/AIO, TideCore Dual, old H3 Pro file, work previews)
- `LICENSE` — original repository license (unchanged)

## tiles-final file list
| File | Display name |
|---|---|
| `c0-tidebook.png` | Tidebook |
| `c2-tidem1.png` | TideM1 |
| `c3-tidem2.png` | TideM2 |
| `c4-tidem3.png` | TideM3 |
| `c5-tidem4.png` | TideM4 |
| `c18-tiderx.png` | TideRX |
| `c19-tidertx.png` | TideRTX |
| `c15-gt-rig.png` | GT Rig |
| `c16-rx-rig.png` | RX Rig |
| `c17-rtx-rig.png` | RTX Rig |
| `c20-tidecore.png` + `.gif` | TideCore |
| `c21-tidecore-x2.png` + `.gif` | TideCore x2 |
| `c22-tidecore-x3.png` + `.gif` | TideCore x3 |
| `c23-tidecore-x4.png` + `.gif` | TideCore x4 |
| `c24-tidecore-x5.png` + `.gif` | TideCore x5 |
| `c7-hashbrick-h1.png` | HashBrick H1 (DOGE) |
| `c12-hashbrick-h2-dual.png` | HashBrick H2 Dual (DOGE) |
| `c8-hashbrick-h3.png` | HashBrick H3 (DOGE) |
| `c10-hashbrick-h4.png` | HashBrick H4 (DOGE) |
| `c13-hashbrick-h4-dual.png` | HashBrick H4 Dual (DOGE) |
| `c11-hashbrick-h5-hydro.png` | HashBrick H5 Hydro (DOGE) |
| `c14-hashbrick-h5-hydro-dual.png` | HashBrick H5 Hydro Dual (DOGE) |
| `c25-hashbrick-h1-pro.png` | HashBrick H1 PRO (BTC) |
| `c26-hashbrick-h2-dual-pro.png` | HashBrick H2 Dual PRO (BTC) |
| `c27-hashbrick-h3-pro.png` | HashBrick H3 PRO (BTC) |
| `c28-hashbrick-h4-pro.png` | HashBrick H4 PRO (BTC) |
| `c29-hashbrick-h4-dual-pro.png` | HashBrick H4 Dual PRO (BTC) |
| `c30-hashbrick-h5-hydro-pro.png` | HashBrick H5 Hydro PRO (BTC) |
| `c31-hashbrick-h5-hydro-dual-pro.png` | HashBrick H5 Hydro Dual PRO (BTC) |

29 PNG + 5 GIF = 34 files in `tiles-final/`.

## Notes
- `catalog.mjs` is the iso-live catalog only. Live `server/src/catalog.mjs` is not in this repo and was not changed.
- Some hashrates are placeholders (regular HashBrick DOGE GH/s, TideCore x3–x5, DOGE pool/tuning constants). See comments in `source/catalog.mjs`.

## Sounds (2026-12-02, Dika)
- `tiles-final/<tile>.ogg` — 29 seamless 8 s mono loops (44.1 kHz Vorbis), same basename as each PNG. Procedural (no samples): fan blade-pass tones + airflow, coil whine, 100 Hz PSU hum, pump + bubbles on AIO/Hydro.
- `tiles-final/sounds.json` — file, name, RMS/peak dBFS, sha8. Loudness rises with tier (Tidebook −32 dBFS RMS → HashBrick Dual PRO −16.4). Hydro is quieter than air-cooled.
- Generator: `generator/sound_tiles.py` (seeded, reproducible).


Download everything (tiles, sounds, previews): `aset-isometric+sound.zip`.
