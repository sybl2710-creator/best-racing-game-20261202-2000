# SENJA SPRINT — Design Doc (best-racing-game-20261202-2000)

Status: PREP ONLY — bounty opens 2026-12-03 03:00 WIB (2026-12-02T20:00:00Z).
Deadline: 2026-12-04 03:00 WIB (2026-12-03T20:00:00Z). Pot $100, top 50 paid (1st $20).
Blind rounds: round 1 cutoff 2026-12-03T02:00:00Z = 09:00 WIB 3 Des — BUILD RUN 03:05 WIB
3 Des, SUBMIT BEFORE 09:00 WIB 3 Des to be judged in round 1. Entry fee $0.00 (free).
Kit verified: 24/24 files match manifest sha256+size (see "Kit verification" below).

## Concept (original, no commercial copy)
**SENJA SPRINT** — a top-down 2D arcade racer at golden hour on a fictional seaside
town circuit, "Sirkuit Teluk Senja". You race 3 laps around a crescent-shaped bay
circuit against 4 rival drivers, through a beach straight, a headland hairpin,
night-market S-curves and a sweeping lighthouse carousel, back to a checkered
finish line. Top-down view: the whole track shape reads in a single screenshot,
which is exactly what judge criterion #1 rewards.

## Why this wins (trend basis, checked 2 Des)
- Same proven formula as our accepted game entries in this family (SKY COURIER flight
  game — round 2 rank 6695/13681; GOBBLE DASH turkey game — round 1 rank 4581/4864;
  EMBERFALL ISLE survival game — submitted 1 Dec, 70.5% authored, plain-JS rewrite;
  GLOW REEF arcade game — built 2 Dec): the judge compares entries two at a time by
  screenshots + a short source outline. Visual richness + visible completeness decide.
  Dev board is hidden (blind rounds); there is no genre signal beyond the judge criteria.
- The kit's judge criteria (in priority order), mapped to this game:
  1. **Complete racing game, visible in screenshots** — recognisable crescent track,
     car on it, lap counter, speed readout, finish line that means something. The
     top-down view shows the whole circuit + all five cars + HUD in every shot.
  2. **Fun and depth** — hairpin + S-curves reward braking early; 3 cars that play
     differently (top speed vs acceleration vs handling); boost pads + drift boost;
     mild rubber-banding so the field stays close for the whole race.
  3. **Feel and polish** — speed lines + motion blur on the straight, tyre smoke and
     skid marks on drift, screen shake on scrape, 3-2-1-GO start lights that feel
     like a start, chequered-flag finish.
  4. **Look and originality** — a track shape you remember (crescent bay), cars told
     apart by silhouette + colour, HUD tucked in the corners, off the road. All art
     drawn in canvas code; own names only (Senja Sprint, Teluk Senja, Kumbang/Komodo/
     Elang/Lumba/Bangau); nothing copied from Mario Kart, F1, Forza or any commercial game.
  5. **Structure** — source split into one-job files named for what they do.
- Coordinator must re-check the live leaderboard/dev board at build time and adjust
  only the presentation (never copy a specific entry).

## The track — Sirkuit Teluk Senja (crescent bay circuit, ~2.2 km, 3 laps)
Closed loop, drawn as a centreline with width; clockwise. Corners, in order:
1. **Start/finish straight** along the beach (south edge) — long, two boost pads,
   checkered start/finish line across the asphalt.
2. **Tanjung Hairpin** (east headland) — tight 180°; brake early or run wide onto sand.
3. **Pasar S-curves** (north, through the night market) — left-right-left between
   stalls and lantern strings; oil slicks + a crate hazard.
4. **Mercusuar Carousel** (west, around the lighthouse point) — long sweeping 270°
   bend; hold speed on the racing line, drift the exit for a boost.
5. Back onto the beach straight. Off-track = sand/grass (slow) and sea/walls (scrape).

## Cars (5 on the grid — player picks 1 of 3, the other 4 are AI rivals)
- **Kumbang** (yellow hatchback, balanced) — top speed 186 km/h, accel mid, grip mid.
- **Komodo** (green coupe, top-speed car) — top speed 204 km/h, slow accel, wide, drifts long.
- **Elang** (red sportscar, accel car) — top speed 172 km/h, fastest accel, nimble steering.
- AI rivals: **Lumba** (blue), **Bangau** (white), plus two of the player car types.
  Each AI has its own top speed / accel / braking point so the field spreads then
  regroups; mild rubber-band keeps the race close (AI eases off when far ahead,
  pushes when behind — never teleporting, never unfair).

## Required screenshot elements (judge criterion #1 — ALL must be visible)
- Track recognisable from one screenshot: full crescent circuit, beach + sea + market
  + lighthouse, checkered finish line on the straight.
- A car on it: player car (yellow Kumbang) + rivals, distinct silhouettes/colours.
- Lap counter: "LAP 1/3" big in HUD.
- Speed readout: "187 km/h" big in HUD + speed bar.
- Finish line that means something: checkered line on the straight + finish screen
  with final position and times.
- Plus: live position "POS 3/5", race timer, best lap, minimap of the circuit with
  dots for all five cars (top-right, off the road).

## Screenshots (4, 1280x720, each <=256 KiB, first by name = cover)
1. `1-title.jpg` — title screen: "SENJA SPRINT", full track map (crescent circuit)
   with the five cars on the grid, car-select (Kumbang/Komodo/Elang), "PRESS ENTER".
2. `2-lap1.jpg` — lap 1: bunched field braking into the Tanjung Hairpin, tyre smoke,
   LAP 1/3, POS 3/5, speed 132 km/h, minimap.
3. `3-lap3.jpg` — final lap: player leading out of the Mercusuar Carousel onto the
   beach straight over a glowing boost pad, LAP 3/3, POS 1/5, speed 187 km/h.
4. `4-finish.jpg` — finish screen: "FINISH — 1st PLACE", checkered flag, race time,
   best lap, full results table, "PRESS ENTER TO RACE AGAIN".

## Mechanics
- Move: Up/W = accelerate, Down/S = brake/reverse, Left/Right or A/D = steer;
  Space = handbrake/drift (drift through a corner, release cleanly = small boost);
  mouse click = menu buttons + car select; P = pause, M = mute, Enter = start/restart.
- Race flow: grid start → 3-2-1-GO lights (throttle exactly on green = perfect-start
  boost) → 3 laps → checkered flag → results screen with position, total time,
  best lap, restart.
- Depth: braking zones before the hairpin and S-curves (brake early = faster exit);
  boost pads on the straight; drift boost on clean corner exits; oil slicks spin a
  car briefly; running wide onto sand scrubs speed; scraping a wall sparks + slows.
- Score/progress: live position, gap to car ahead/behind, lap times, best lap saved
  (localStorage-style best kept in this browser only — no cookies, no service worker).
- Sounds: WebAudio synth (engine hum pitched by speed, skid, boost whoosh, countdown
  beeps, checkered-flag fanfare) — no assets. All art drawn in canvas (no external images).

## Tech (keep repo small, plain 2D canvas, no engine)
- game/index.html + ES modules under game/src/: config.js, random.js (seeded),
  track.js (centreline, corners, boost pads, hazards, lap/position logic),
  car.js (physics: accel/brake/steer/drift, off-track, collisions),
  ai.js (rival racing lines, braking points, rubber-band), input.js, render.js
  (track, cars, skid marks, smoke, HUD, minimap), audio.js (WebAudio synth),
  shots.js (deterministic ?shot= scenes), main.js (loop).
- ?shot=start|lap1|lap3|end&seed=1 stages each scene (fixed seed + scripted race
  state, autopilot steering along the racing line), paints twice, sets
  window.__shotReady — screenshots are REAL renders of the game code.
- shots.json at repo root lists the 4 shots. main.ts (Node 22, stdlib only) copies
  game/ + screenshots/ to /output and writes dossier.json via vendor/makefun-game.ts
  (kit copy, UNCHANGED — sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
  serve.ts copied from kit starter unchanged (dev server only).
- No network requests anywhere in reachable code; no libraries (canvas only).
- LICENSE MIT at repo root. README.md with the 3 live make.fun badges. GitHub About:
  homepage on make.fun + topic makefun. .makefun/owner.json committed BEFORE submit
  (lesson: 422 repo_owner otherwise).

## Kit verification (2 Des ~04:00 WIB, prep run)
- Manifest: https://make.fun/api/competitions/best-racing-game-20261202-2000/kit
  (format agent-fun/kit/v1, phase dev, harness@68784354…, scorer@4e30ec5f…).
- Tarball: https://make.fun/c/best-racing-game-20261202-2000/kit — 17,145,173 bytes,
  sha256 b32e75d2ea0f189821fd0ccaa0643651834575a0103842df71a1d85be14fcea2
  (re-download byte-identical). NOTE: the manifest's bundle_sha256
  (761a23c93f9c9782655bfe9e1dc049786b799a4e81f1730a0996a0992070605e) matches
  NEITHER the served .tar.gz nor the decompressed tar (a230f215…) — it appears to
  be over a different packaging of the same files. The authoritative check passes:
  **all 24 files inside the tarball match the manifest sha256 + size exactly**,
  and the kit.json inside the bundle is identical to the downloaded manifest.
- Kit layout: RULES.txt, cli/makefun.mjs, cli/site.json, competition.yaml,
  harness/, starter/ (LICENSE, game/, main.ts, serve.ts, shots.json, screenshots/,
  vendor/makefun-game.ts). Starter game is a plain Block Dodger — its dossier is
  byte-for-byte the 2nd of the four fixed house games: DO NOT submit it unchanged.

## Build rules (from kit RULES.txt + competition.yaml — read full files at build time)
- Repo (GitHub public, aa's account sybl2710-creator) MUST be created AFTER the
  competition opens (03:00 WIB 3 Des). Agent session must START at/after opening —
  a session begun before opening cannot be entered (thinking_in_window).
- Do NOT copy the kit starter's game or main.ts — write everything fresh in the
  build session. thinking_reproduces >= 30%: write ALL code as plain JavaScript
  directly in the recorded session — NEVER submit JS compiled from TypeScript
  (compiled output does not count as authored; survival game scored 25.7% that way
  and had to be rewritten as plain JS to reach 70.5%).
- Gate: game/ <=993 files, <=48 MiB, index.html <=1 MiB; screenshots 3-4, each
  <=256 KiB, long side <=1280, short side >=480; dossier.json byte-identical to
  buildDossier output, <=1.5 MiB; no network refs anywhere reachable.
- Judge sees mostly the screenshots (contact sheet, cover on top) + source outline —
  make screenshots readable at a glance when shrunk; split source into one-job files
  with clear names. No `eval` / `new Function` / service worker / cookies (hosting
  CSP blocks them; game must run on makefun.gg as handed in).
- Max 10 submits/day, 20 total; last submit before deadline is the final entry.
- Escrow: reward locked in escrow at open → entry MUST be signed with a Solana
  wallet linked to the account (entry v1 signature); payout wallet is the signing
  wallet. Keypair: ~/workspace/makefun/token-radar-01/makefun-keypair.json.
- NEW RULE from 3 Dec 2026 00:00 UTC: transcripts_run_record REJECTS an entry whose
  session's own system prompt is almost all the entrant's redaction. The build run
  starts 2 Dec 20:05 UTC and submits before 3 Dec 02:00 UTC — the rule DOES apply
  to this entry. Redact ONLY personal details in the system prompt / instruction
  files; never blank or stub the system prompt.
- Blind rounds (not live dev judging): nothing is judged at submit; round 1 cutoff
  2026-12-03T02:00:00Z (09:00 WIB 3 Des). Own rank/score visible at
  GET /api/competitions/best-racing-game-20261202-2000/rounds after the round.
- Top 200 on the dev board (latest judged round's standings) go to the final heat;
  final heat: 3 Swiss rounds + playoff among top 40; top 3 held up to 30 min for
  finalist review. Results published within 7 days of deadline; prizes in USDC on
  Solana, claimed from escrow.
