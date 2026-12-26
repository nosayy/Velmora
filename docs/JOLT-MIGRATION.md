# Jolt evaluation — Greybox 1

Active engine: JoltPhysics.js 1.1.2 single-threaded WASM, CharacterVirtual. Previous runtime retired. General world geometry and remaining mechanics still require validation.

## Primary references
- https://jrouwe.github.io/JoltPhysics/class_character_virtual.html
- https://github.com/jrouwe/JoltPhysics/blob/master/Docs/Architecture.md
- https://github.com/jrouwe/JoltPhysics.js

Use native ExtendedUpdate (Update, StickToFloor, WalkStairs), explicit gravity and fixed 60 Hz. CharacterVirtual position convention must be verified before mapping capsule center. Inner body or contact listener needed for sensors and physical interactions. Save character state separately.

## Acceptance
1. Verify official npm package, pin version, load WASM in Node and Android browser.
2. Reproduce flat-floor tests at 10, 20, 60 m widths and all directions; capsule height 1.8 m, radius .35 m.
3. Test 18/25/26 cm obstacles at all four existing gait speeds, oblique entry, consecutive stairs, slopes, jumping, moving platforms and props.
4. Verify memory disposal, frame pacing, sustained mobile performance and offline asset loading.
5. Port remaining mechanics into the Jolt lab. No paid services. No claim of passing before CI and device tests.
