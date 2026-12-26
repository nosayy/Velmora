# VELMORA — mandatory development workflow
Owner approved 2026-12-26. Applies to every contributor and AI development session.

## Source of truth and execution
- Start from current GitHub main, inspect latest CI, roadmap and relevant open issues. Read complete contents of every affected file, connected dependencies and tests before editing. Never assume memory describes current code.
- Deliver the largest coherent safe implementation block feasible per session. Group related implementation, tests, fixes and documentation; prefer atomic multi-file commits where supported. Do not stop after trivial edits if further useful work is possible. Ask only for necessary design decisions, device validation or permission.
- Research the internet for every substantial mechanic or fix: official engine/API documentation, professional game development, biomechanics where relevant, physics, input, camera, animation, transitions, interactions, optimization and edge cases. Batch research and reuse documented findings when still applicable. Cite sources in relevant design notes; distinguish measured results from provisional targets.
- Preserve working functionality and permanent lab. Add focused reproducible tests before accepting mechanics. Reuse recorded passing results unless affected by changes; run full regression for major controller changes and before integration. Stop repetitive failed tuning early (no later than roughly ten unsuccessful attempts, sooner for systemic failures); compare alternatives using equivalent tests.
- Verify commits, CI and deployment before claiming success. Report concise actual changes, test results, blockers and playable link. Never imply continuous monitoring between sessions unless a working automation is configured.
- Jolt Physics 1.1.2 and Three.js 0.180.0 are the active stack. No dual physics engine or restoration of retired Rapier code. Vanilla ES modules, local pinned dependencies, no CDN in release. No paid services without owner consent.
- English game default, Slovak localization later, Slovak lab signs; SK/EN voice pipeline. Web testing until final APK packaging, per owner instruction. Android packaging risk remains open until verified.
- Keep approved scope distinct from proposals in the GDD. Singleplayer first; co-op after release. No unrelated mechanics until movement acceptance. Greybox 1 is a stage, iteration numbers are not stages.

## Mandatory continuity gate — avoid repeating decisions
- Before implementation, read [GDD baseline](docs/GDD-PRODUCTION-BASELINE.md), [mobile traversal research](docs/MOBILE-TRAVERSAL-RESEARCH.md), [device acceptance notes](docs/DEVICE-TEST.md) and this file. For each new mechanic, cross-check existing decisions and actual main code before researching further. Do not rediscover the same design or introduce conflicting controls. Reuse documented research; look up new evidence only for unanswered implementation questions.
- At the end of each implementation block, update the relevant project documentation with confirmed behavior, tests, current iteration, unresolved problems and next concrete block. The owner command 'pokračuj' means resume from that record, not another planning cycle. Do not mark proposals as approved or device-tested.
- Automatic context traversal is the preferred next stance experiment: designated passage, player intent, collision clearance and safe restore of previous manual stance. Retain manual jump and stealth intent. No permanent crawl button added for a mechanic already covered by context. See the documented proposal; verify before integration.

## Smart Controls — binding design constraint
- Android gameplay uses one movement joystick, camera drag and at most two context-sensitive action slots. Reuse these slots as context changes; never add a permanent dedicated button per mechanic. Start from the prior Smart Controls 1.0 decision (2026-12-26). Debug/reset belongs in a separate lab-only utility menu, never the gameplay controls.
- Preserve automatic traversal where safe (stairs and low steps, contextual climbing, water transitions and checkpoints as their systems are completed); joystick deflection controls movement speed. No extra permanent sprint button. Do not mark planned automation implemented before tests.
- Stance actions in iteration 110: standing = jump/crouch; manual crouch = stand; automatic passage = movement only; prone fallback = rise to crouch. No separate mobile crawl action. Keyboard P remains a lab fallback. Labels derive from the accepted collision stance, so blocked transitions cannot mislead the player. Iteration 111 reuses these slots: ground ledge/ladder = climb/jump, hanging = climb/release, ladder = release, automatic vault/transition = movement only. Iteration 112 reuses primary for dive/surface while swimming; no extra gameplay slot. Future interactions must reuse these two slots, not expand the HUD.

## Roadmap
1. Foundation engine (implemented; ongoing validation).
2. Greybox 1: complete locomotion, crouch/crawl, climbing, ladders, swimming/diving, transitions, collision and mobile acceptance. Include necessary camera/input/animation work for movement.
3. Characters and animation refinement.
4. Camera and controls refinement.
5. Interactions and signature mechanics.
6. Inventory, combat and survival.
7. Vertical slice (15–30 minutes representative gameplay).
8. World, story and missions.
9. Realistic graphics, audio and voice.
10. Alpha, beta, optimization and release QA.
11. Google Play 1.0, target 2027, not a guaranteed date.

## Acceptance and reporting
Record evidence in docs/test-results; maintain known issues and roadmap. Never equate commit count with progress. Iteration 108 passed all seven native Jolt regression suites and Pages deployment; stance mechanics still require owner acceptance on device. Iteration 109 restored contextual slots; 110 adds authored auto-stance volumes and native clearance checking with previous manual stance restoration. Local regression 8/8 suites, control/resolver 11/11. Main CI and Pages passed for 110 (run 52008595680 / 52008595675). Owner confirmed iteration 110 works on 2026-12-26; detailed subcases and FPS not reported. Iteration 111 implements designated vault/ledge and ladder traversal; local 10/10 native scenarios, 12/12 focused unit checks, 9/9 regression suites. Device validation pending. Iteration 111 CI and Pages passed (run 52009479934 / 52009479915); device pending. Iteration 112 implements an authored pool with native colliders, automatic swimming and ramp exit, dive/surface, provisional 45-second oxygen with emergency ascent. Local 9/9 native water scenarios, 24/24 focused unit checks, 10/10 native regression suites. Iteration 112 CI and Pages passed (run 52010555393 / 52010555419); device pending. Iteration 113 adds native Jolt camera sphere sweep, orbit pitch, eased recovery, independent input pointers, context action latch and render interpolation; lab void reset. Local 9/9 camera native scenarios including 2000 alternating queries, 11/11 overall native regression suites, 30/30 focused unit tests. Local Chromium launch unavailable; device/browser acceptance pending. Next: complete Greybox 1 acceptance and fix observed device issues; prepare a coherent character/animation prototype only when core movement is accepted. Recheck live status before continuing.

## Adaptive block size
If a large implementation block exceeds available capabilities, immediately reduce scope to the largest executable coherent block. Prefer a completed smaller implementation, fix or test over repeated planning-only reports. Do not increment implementation iterations for status checks alone.
