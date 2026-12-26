# Locomotion research — physics and camera

Verified references:
- https://rapier.rs/docs/user_guides/c/character_controller/ — generic controller limitations, shape movement, grounding, slopes and snap.
- https://rapier.rs/docs/user_guides/c/character_controller_stairs/ — grounded-only autostep, maximum height and minimum tread width.
- https://www.unrealengine.com/tech-blog/six-ingredients-for-a-dynamic-third-person-camera — spring arm, camera lag, adjustable camera distance.

VELMORA design proposals (not measured AAA parameters): retain fixed 60 Hz simulation; separate physical capsule from interpolated visual pose and camera; use collision-aware camera distance and damp vertical tracking without delaying player input; preserve authored staircase collision and distinct gait; investigate explicit step eligibility and clearance before enabling automatic step. Do not smooth physical collision positions to conceal bugs. Profile query count and frame time on target Android hardware before adopting extra probes. Foot IK, biomechanics and mobile performance research remain open; no animation or controller implementation is claimed by this document.

## Biomechanics, animation and mobile pacing
- https://pubmed.ncbi.nlm.nih.gov/34933229/ — 101 adults aged 18–35, 30,609 descending steps; self-selected speed 0.79 ± 0.16 m/s, cycle 0.97 ± 0.18 s, mean foot overhang 17.07 ± 6.66%. These are human descent measurements, not sprint or game targets.
- https://pubmed.ncbi.nlm.nih.gov/17126461/ — ascent and descent have different hip, knee and ankle kinematics and kinetics; use distinct clips.
- https://dev.epicgames.com/documentation/unreal-engine/pose-warping-in-unreal-engine — orientation and stride adaptation; slope warping is described as experimental.
- https://dev.epicgames.com/documentation/unreal-engine/animation-in-lyra-sample-game-in-unreal-engine — distance matching for starts/stops/landings and stride warping for locomotion.
- https://dev.epicgames.com/documentation/unreal-engine/ik-rig-in-unreal-engine — feet and pelvis adjustment for uneven terrain.
- https://dev.epicgames.com/documentation/en-us/unreal-engine/frame-pacing-for-mobile-devices-in-unreal-engine — stable presentation cadence and latency; native Swappy is not directly available to browser JS.

Proposed implementation: distinct ascent/descent clips, measured actual capsule velocity for stride adaptation, foot targets on visual treads rather than collision ramp, grounded/contact-phase gating and bounded pelvis offsets. Keep animation and camera independent from physical collision. Use fixed 60 Hz simulation and render interpolation; profile query counts, CPU/GPU frame time and sustained thermal performance on target Android. 60 fps is a provisional target (16.67 ms frame budget), not a measured result. Defer skeletal animation until physics is stable. Explicit geometric step eligibility and clearance still require implementation and tests.
