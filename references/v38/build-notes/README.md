# v38 laptop scene (proto art) — 30 Nov 2026
Contract: `ART_V38.draw(g, id, t, spd, cw, ch, dpr)`; id `laptop_starter`. Fills full canvas cw x ch CSS px.
Caller: canvas backing = cw*dpr x ch*dpr, `t = now/1000`, `spd` = server rpm 0..1. Inside: phase = t*spd*k only.
spd 0: fully still (frame diff 0), vent air/dust/screen spill off, activity + status LED off, charger LED on.
Laptop = v37 Driftbook M14 geometry. v37 tile HUD/FAN bar not baked; lid screen keeps ring + wave only.
Room (wall, window, shelf, lamp, wood desk, mug) is new, original, static. "proto art" label drawn under the shelf.
Harness: laptop_v38_harness.html (art viewer only, not the game client). Stills: build-notes/shots.py -> shots/.
