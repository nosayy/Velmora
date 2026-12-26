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
Record evidence in docs/test-results; maintain known issues and roadmap. Never equate commit count with progress. Current iteration 106 native crouch suite passed 5/5; browser/device acceptance pending at time of writing. Recheck live status before continuing.

## Adaptive block size
If a large implementation block exceeds available capabilities, immediately reduce scope to the largest executable coherent block. Prefer a completed smaller implementation, fix or test over repeated planning-only reports. Do not increment implementation iterations for status checks alone.
