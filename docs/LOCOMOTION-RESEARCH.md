# Locomotion research — physics and camera

Verified references:
- https://rapier.rs/docs/user_guides/c/character_controller/ — generic controller limitations, shape movement, grounding, slopes and snap.
- https://rapier.rs/docs/user_guides/c/character_controller_stairs/ — grounded-only autostep, maximum height and minimum tread width.
- https://www.unrealengine.com/tech-blog/six-ingredients-for-a-dynamic-third-person-camera — spring arm, camera lag, adjustable camera distance.

VELMORA design proposals (not measured AAA parameters): retain fixed 60 Hz simulation; separate physical capsule from interpolated visual pose and camera; use collision-aware camera distance and damp vertical tracking without delaying player input; preserve authored staircase collision and distinct gait; investigate explicit step eligibility and clearance before enabling automatic step. Do not smooth physical collision positions to conceal bugs. Profile query count and frame time on target Android hardware before adopting extra probes. Foot IK, biomechanics and mobile performance research remain open; no animation or controller implementation is claimed by this document.
