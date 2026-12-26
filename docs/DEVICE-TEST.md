# Foundation device test
Serve the extracted build via a local HTTP server (not file://). Open index.html in Chrome on Android and desktop. Record device, browser, GPU, resolution, profile and ambient conditions.
- Boot without external network after local server is reachable.
- Walk, sprint, jump, collide, orbit camera, test multitouch and gamepad.
- Background/resume and change orientation; verify no stuck inputs.
- Record FPS, frame time, draw calls and thermal behavior over 15 minutes.
- Report errors and reproduction steps. 

## Greybox 1 / 108 acceptance
- Confirm HUD iteration 108; baseline from owner: iteration 104 118–120 FPS, corrected 26 cm curb and build version; crouch accepted in iteration 107.
- C / Prikrčiť: enter crouch, stand in open; confirm 140 cm clearance; jumping disabled while crouched.
- P / Plaziť: enter crawl (60 cm tall, 170 cm long), pass 80 cm tunnel, attempt to rise under the roof, reverse direction, exit, then rise to crouch and stand. Attempt sideways turn in narrow tunnel; visual collider must keep last accepted heading.
- Repeat stance changes while moving; reset from every stance; check jump, 25/26 cm curb and camera; record FPS on POCO X7 Pro.
- Source: https://jrouwe.github.io/JoltPhysics/class_rotated_translated_shape_settings.html and https://jrouwe.github.io/JoltPhysics/class_capsule_shape_settings.html. Native shape creation and original crawl test passed in CI 52006083580; the JavaScript binding expects CapsuleShapeSettings. New heading system is discrete (22.5°); it is not continuous swept rotation or final animation.

Regression correction: the previous oblique wall was only 24 m long, so 12 high-speed cases could walk around its end and still fail the test's X-position assertion. Extend the wall to 50 m within the 60 m floor and use the exact same auto-step height guard as the browser lab. All 80 oblique cases pass locally on Jolt 1.1.2 with this fixture; corner acceptance remains a device test.

## Greybox 1 / 109 Smart Controls
- Confirm only two gameplay buttons in standing/crouch, one while prone; reset is inside the lab-only menu. Move and use contextual actions simultaneously; verify blocked rise leaves the previous action labels, then exit tunnel and rise. Space uses primary context; C/P shortcuts remain; R resets lab. No change to Jolt collision mechanics.
- Input design references: https://developer.apple.com/design/human-interface-guidelines/game-controls ; https://gameaccessibilityguidelines.com/full-list/ ; https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action .

## Greybox 1 / 110 automatic traversal
Walk towards both ends of each marked passage, without pressing a button. Confirm 140 cm selects crouch, 80 cm selects prone, then returns to previous stance after exit. Test side approach, walking past the roof, stop/reverse inside, manual stealth crouch before entering, attempt jump during passage, reset from prone, and 25/26 cm curb. Action slots are hidden only while automatic context is latched. Verify HUD 110 and measure FPS on POCO X7 Pro. Native local checks: 8/8 automatic passage scenarios, 8/8 regression suites overall, 11/11 new/updated control and resolver unit tests. Owner confirmed iteration 110 works on 2026-12-26 (general manual acceptance; individual subcases and FPS not reported). Discrete axis-aligned authored passages only; no generic geometry detection or final animation. Source for native shape clearance: https://github.com/jrouwe/JoltPhysics/blob/master/Jolt/Physics/Character/CharacterVirtual.h (SetShape), plus docs/MOBILE-TRAVERSAL-RESEARCH.md.

## Greybox 1 / 111 climbing
- At marked 60 cm obstacle (x=-10,z=-3), walk straight towards either face. Vault automatically; walk past the side and verify no snap. The 25/26 cm test obstacles remain unchanged, not marked for vaulting.
- At 115 cm ledge (x=-10,z=2), approach front (+Z) and tap Vyliezť, or use secondary Skok and move towards edge while descending. Once hanging use Vyliezť or Pustiť. Check collision and safe landing.
- At 3 m ladder (x=10,z=3), approach front (+Z) and tap Liezť. Joystick up/down climbs/descends; release drops. Walk onto upper landing; approach the same outer edge and attach from top to descend. Check reset while climbing.
- Recheck automatic 140/80 cm passages, walking, stair and curb tests, camera and POCO FPS. No new standalone gameplay buttons. Authored axis-aligned front-facing ledges/ladders, capsule prototype (no hand IK, no generic climbable geometry), no final animation. Local 10/10 native cases, 12/12 focused unit checks, 9/9 native regression suites; device pending.

## Greybox 1 / 112 water
- Walk into the marked pool from the low-Z shore (x=0,z=10); confirm automatic surface swim. The ramp at high-Z (z=17–20) is the intended exit; head towards it and walk onto dry land without an extra action.
- While swimming tap Ponoriť, move in any direction, then Vynoriť. Air decreases only when head is underwater and recovers at surface. Exhaustion requests ascent, not damage or death. Verify walls and floor prevent escaping the pool underwater; repeat through the ramp in both directions. Reset in water.
- Recheck standing/crouch/crawl, curb, vault, ledge, ladder and controls, HUD 112 and FPS. No new buttons. Native tests 9/9 water cases; 10/10 overall suites, 24/24 focused unit checks. Device pending. Upright capsule controller, static authored volume, simplified transparent plane and ramp; no swim animation/current/waves, generic ledge exit, underwater camera effects or survival damage yet.

## Greybox 1 / 113 camera and input
- At the marked wall corner (x=-15,z=-8), rotate around the character and press against each wall. Camera must shorten immediately instead of clipping; when clear, return gradually; character hides at very close range. Test pitch by dragging vertically, including looking up/down while crouched and prone. Check ramp, pool water, climbing/ladder and moving crate.
- Move with left thumb while dragging view with right; add/release a third touch and verify the other fingers retain ownership. Release, cancel, switch apps and return: no stuck joystick or camera. Tap action while context changes: stale action must not run. Reset and move outside floor to verify lab recovery.
- Recheck all 110–112 courses and FPS. Native camera sphere radius .20 m; nearest collider, 9 scenarios including 2000 alternating queries, all 11 native suites and 30 local unit tests pass. Local Chromium launch failed (browser executable missing); no browser/device performance claim. Capsule/final camera tuning, unusual overlaps, transparency/underwater effects and device validation remain pending.

## Greybox 1 / 114 combined regression and performance
- Perform the full course 110–113 in one session, including crawl from both ends of the 80 cm tunnel. The 50 cm curb moved to x=6,z=-2.5 to leave the tunnel mouth unobstructed; 25/26 cm remain at the original positions. Native clearance remains authoritative; crawl entry margin is .31 m (capsule radius .30 m).
- Open Laboratórium to view rolling FPS, worst 1% frame average expressed as FPS, P95 frame time, >50 ms frame count, draw calls, triangles, last-frame physics steps, DPR and camera distance. 1200 foreground frame intervals (about 10 s at 120 FPS / 20 s at 60 FPS), not full-session data, CPU/GPU timings or hardware benchmarks. No upload or telemetry collection outside the device. Run a 10-minute repeated route; send start/end readings and subjective stutter, note device/game mode. Switch apps and resume; verify no sudden movement or catch-up after return. Real WebGL resource restoration still needs a supported browser.
- Local runtime integration uses real Three 0.180.0 scene and Jolt 1.1.2 physics with a stub GPU renderer, mock DOM and synthetic frame timestamps. 13 scenario checks covering startup, stance, jump, 25/26 cm, automatic passages, vault/ledge, ladder, water, camera, void recovery, touch ownership and hidden/context-loss events. 48 Node test results (including suite container), 11/11 native suites. These are not measured device FPS or GPU/browser acceptance. Public 113 page loaded but cloud GL_VENDOR/GL_RENDERER were Disabled. Device validation remains pending.

## Greybox 1 / 115 concurrent movement and jump
- Owner reported on 2026-12-26 that iteration 114 was tested and everything worked except jumping while walking. No FPS or detailed subcase results reported. Do not mark the movement gate complete until 115 touch retest.
- Hold the left joystick at partial deflection (walk), tap Skok with the right thumb and keep moving; repeat at full deflection (run), sideways and diagonal. Jump must begin on press, not release; releasing jump must not stop motion. Hold jump until landing, then release: no phantom second jump. Tap again for a new jump. If possible hold a third finger on camera; release fingers separately. Check crouch and contextual climbing/water actions still use the same slots. Recheck HUD 115.
- Before fix, integrated non-primary touch without a click reproduced failure (horizontal motion continued, Y remained at ground). After fix, four new integrated cases pass: walk/run jump, no delayed duplicate and keyboard fallback, blur/capture cleanup, three contact ownership. 17 integrated scenarios, 52 Node test results including parent container, 11 native suites. Mock pointer events and real Jolt/Three scene, GPU renderer stub; Android retest pending.

## Greybox 1 / 116 character prototype
Owner confirmed on 2026-12-26 that concurrent movement and jump now works in 115 and authorized continuing. Together with the preceding 114 report, this closes the Greybox 1 movement gate for prototype progression (not production QA; FPS and individual detailed device cases were not reported).
- Confirm HUD 116. Walk at different joystick deflections, stop into idle, reverse, jump while moving, crouch and crawl through both low passages. Verify the human proxy follows the capsule without sticking or moving independently, and animation stops if collision blocks motion. Check the 25/26 cm curb rule.
- Check vault, ledge, ladder, surface swim and dive animations, near-wall camera hiding, reset from each stance and background/resume. Inspect obvious clipping, foot sliding, turn direction and FPS in the lab menu. Only two action slots remain.
- Local 57 Node test results including suite container; 18 shared-runtime scenarios; 11 native Jolt regression suites passed. Instance matrices finite, crawl/crouch height envelope checked. Renderer stub; GPU visual quality, hand/foot contact, physical phone FPS and device acceptance for 116 unverified.
