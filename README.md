# VELMORA
Original Android-first third-person adventure. Foundation v0.0.1.
## Run locally
Requires Node.js 22 and npm. From the repository root:
```sh
npm install
npm run vendor
npm test
node scripts/build.mjs
npx --yes http-server dist -p 8080
```
Open http://localhost:8080. Alternatively serve the extracted CI artifact with any static HTTP server. Do not open via file://.
## Controls
WASD, Shift sprint, Space contextual action, C crouch, P crawl, R lab reset, drag camera horizontally/vertically. Mobile: joystick and at most two contextual action slots (stand: jump/crouch, crouched: stand, automatic passage: no action necessary). Marked vaults are automatic; nearby ledge/ladder uses the same primary action, with jump as secondary. Ladder climb uses joystick up/down, release to drop. Water entry and ramp exit are automatic; the same primary action dives/surfaces. Reset is in the lab menu.
## Status
Jolt Physics 1.1.2 is the sole active physics engine. The root opens the Greybox 1 lab. Iteration 104 curb and version fixes and iteration 107 crouch were accepted on the owner's device. Iteration 108 adds horizontal capsule crawling at 0.6 m/s, 80 cm clearance course and collision-checked discrete heading changes; device acceptance pending. Iteration 109 restores Smart Controls; iteration 110 adds automatic stance selection at marked 140/80 cm passages, no separate mobile crawl action. Manual C/P keyboard fallback retained. Owner reported iteration 110 works; individual subcases and FPS not separately reported. Iteration 111 adds a marked 60 cm vault, 115 cm ledge and 3 m ladder, native collision-controlled velocity paths; device acceptance pending. Iteration 112 adds the physical pool, automatic swim/shore transition, dive/surface actions and provisional oxygen recovery; device validation pending. Iteration 113 adds native sphere-sweep camera obstruction, immediate pull-in/eased recovery, pitch, independent touch pointers, render interpolation and lab void recovery. Device validation pending. Iteration 114 shares the actual lab runtime with automated integration tests, adds rolling performance diagnostics inside the lab menu and pauses safely during hidden-page/context-loss events. Corrected the overlapping 50 cm curb at the crawl exit and verified both crawl directions and the 25/26 cm boundary in the combined course. Owner tested iteration 114 and reported all mechanisms worked except simultaneous movement and jump; FPS and individual subcases not reported. Iteration 115 issues contextual actions directly on pointerdown, including non-primary touch, without compatibility click or release duplication; device retest of concurrent move/jump pending.
[Production baseline](docs/GDD-PRODUCTION-BASELINE.md) | [Device test](docs/DEVICE-TEST.md)

[Mandatory development workflow and roadmap](AGENTS.md)

## Iteration 116 — character prototype
Owner confirmed on 2026-12-26 that concurrent movement and jump now works in 115 and authorized continuing. Together with the preceding 114 report, this closes the Greybox 1 movement gate for prototype progression (not production QA; FPS and individual detailed device cases were not reported). The lab now displays an articulated humanoid instead of the visible collision capsule; the underlying colliders and two contextual controls are unchanged. Visual states cover idle/walk/jog/run, jump/fall, crouch/crawl, climb/hang/path, swim/dive. This is a procedural test character, not the final protagonist or motion-captured animation. 57 Node results and 11 native suites passed locally before commit; visual/device acceptance pending.

## Iteration 117 — skinned character and asset pipeline
Iteration 117 replaces the instanced proxy with a single vertex-colored SkinnedMesh, 15 named hierarchical bones and normalized two-joint skin weights. Existing procedural 15-state poses remain the live driver. Grounded locomotion uses two bounded native Jolt downward contact probes and analytical two-link leg adjustment; authored hang/ladder targets adjust arms within existing reach. No changes to Jolt movement tick, collision shapes or two contextual action slots. The deterministic Node exporter emits an original 514,428-byte GLB (15 named sampled clips) in dist/assets/characters/greybox.glb during build. GLTFLoader round-trip and AnimationMixer playback tested; live lab still uses directly generated skin, not GLB loading. Local: 61/61 Node results including 18 runtime scenarios and parent suite, 11/11 native suites, build/export succeeded. Device acceptance for 116/117 and measured FPS are pending.
