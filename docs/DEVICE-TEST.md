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
