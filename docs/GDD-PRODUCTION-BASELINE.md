# VELMORA — Game design and production baseline
Date: 2026-12-26 | GDD 0.5 | Greybox 1 movement accepted for prototype progression; character stage started.

## Approved by project owner
- Android-first landscape realistic third-person 3D adventure; PC/web support; Google Play release goal. Original IP, working title VELMORA (trademark availability not verified).
- Two selectable protagonists; companion in selected missions only. Science/mysticism/survival atmosphere; connected open regions; occasional combat; balanced survival.
- Checkpoints plus optional separate hardcore mode; equipment and skills progression; Slovak and English voice acting; adjustable navigation; 8–12 hour campaign target.
- Most small objects physically interactive; selective destruction; dynamic and scripted time/weather; map revealed by exploration; unlockable outfits/equipment; live 3D menu changes with progress; postgame exploration and New Game+.
- Singleplayer first; co-op after release. Monetization undecided.

## Proposed content (not yet approved)
Adrian Vale and Elena Cross; missing expedition, ancient Velmora civilization, Meridian organization, seventh gate; six regions: jungle, Temple of Silence, underground city, mountains, submerged world, seventh gate. Prologue included in first region's five missions. 32 main missions, 24 side missions, 18 optional tombs, 60 artifacts, 12 camps, 3 endings, 3 km² target. Region mission counts 5/5/6/5/5/6. Main mission sequence:
1. Posledný signál; Prvý oheň; Stopy v džungli; Nie sme sami; Brána v skalách.
2. Kamenné srdce; Cesta svetla; Pod povrchom; Prvý kľúč; Prebudenie.
3. Zabudnuté ulice; Hlasy minulosti; Rieka života; Kráľovský archív; Cena poznania; Cesta k oblohe.
4. Na hrane; Biela smrť; Observatórium; Zrada; Posledný most.
5. Pod hladinou; Mesto bez vzduchu; Príliv; Hlbiny; Cesta späť.
6. Všetky cesty; Srdce Velmory; Posledná expedícia; Meridian; Rozhodnutie; Ozveny.
Resource-based economy, crafting and camps, no grind or lootboxes proposed. Three skill branches (movement, survival, tactics). Pending approval: ending logic, cinematic format, side quest format, fast travel, artifact rewards, animal behavior, expansions and release content scope.

## Mobile input design (owner direction recovered from 2026-12-26 chat)
Android landscape: left joystick, drag camera, one or two context-sensitive action slots. No permanent action button per new mechanic. Smart Controls 1.0 intended automatic stairs/low traversal and situational action reuse for ladders, water, objects and levers. These are design requirements, not a claim that every mechanic is currently implemented. Jolt lab 109 restores the two slots for stance/jump. Lab reset is separate from gameplay.

## Research and technical decisions
- Crystal Dynamics Underworld postmortem: keep mechanics playable during preproduction; iterate art and level design together; avoid disruptive engine refactoring. https://www.gamedeveloper.com/business/postmortem-crystal-dynamics-i-tomb-raider-underworld-i-
- Naughty Dog Uncharted postmortem: simplify overcomplicated AI/animation; iterate greybox before expensive art. https://www.gamedeveloper.com/design/postmortem-naughty-dog-s-i-uncharted-drake-s-fortune-i-
- Naughty Dog GDC 2017: animation prototypes, blending, responsive control over pure simulation. https://www.naughtydog.com/blog/naughty_dog_gdc_2017
- Android: profile CPU/GPU per scene and sustained thermal behavior. https://developer.android.com/games/optimize/gameperformance and https://developer.android.com/games/optimize/adpf
- Active stack: vanilla ES modules, Three.js 0.180.0 WebGL2, Jolt Physics 1.1.2 WASM, GLB/glTF, KTX2, Web Audio, IndexedDB, Capacitor Android shell, GitHub Pages development builds. Pin dependencies locally; no CDN runtime dependency. WebView performance and packaging are unverified; retain platform abstraction and reconsider if prototype fails.
- Jolt CharacterVirtual is the active controller: https://jrouwe.github.io/JoltPhysics/class_character_virtual.html
- KTX2 GPU compression: https://threejs.org/docs/pages/KTX2Loader.html
- Play Asset Delivery for assets only, native integration to validate: https://developer.android.com/guide/playcore/asset-delivery
- New personal Play accounts: 12 opted-in testers continuously 14 days before applying for production access; recheck at release. https://support.google.com/googleplay/android-developer/answer/14151465

## Production gates
1. Technical spike: web-based Android testing, touch/gamepad/keyboard, WebGL2/WASM, save/reload, lifecycle, context loss and sustained profiling. Owner defers APK packaging until final version; native packaging risk remains unverified.
2. Greybox: movement, camera collision, climbing, swimming, physical interaction, checkpoints. Fixed-step simulation with bounded catch-up and interpolated rendering.
3. Vertical slice: 15–30 minutes representative jungle/temple gameplay, final-quality sample character, puzzle, combat/stealth encounter, audio and both language pipeline samples. Measure actual content cost and performance before approving full scope.
4. Asset pipeline: source files separate from optimized runtime assets; licenses/provenance, LODs, collision meshes, compression, automated validation. No unlicensed models/audio/voices.
5. Production: build regions only after core is playable; content data separate from engine; stable entity IDs and input commands for future co-op. No network implementation before singleplayer completion.
6. QA: unit/integration/browser/device tests, save migrations, corrupted save recovery, suspend/resume, low memory, thermal tests, offline mode, multiple GPU vendors. Target 30 FPS lower supported tier and sustained 60 FPS on capable phones, not guaranteed. Initial mobile budgets 100–300k visible triangles and 80–150 draw calls, tune by profiling.
7. Release: signed AAB, asset packs, privacy/data safety, content rating, target API and applicable policies, internal/closed testing, production approval. No claim of release readiness without evidence.

## Documentation rules
Maintain this baseline, decision log, architecture, asset license register, test matrix, changelog and known issues. Distinguish approved decisions, proposals and measured results. Never claim tests, commits or deployment without verification. No gameplay code added by this documentation commit.

Mandatory execution workflow and approved roadmap: [AGENTS.md](../AGENTS.md).

## Character/animation prototype (116)
Owner confirmed on 2026-12-26 that concurrent movement and jump now works in 115 and authorized continuing. Together with the preceding 114 report, this closes the Greybox 1 movement gate for prototype progression (not production QA; FPS and individual detailed device cases were not reported). Simulation remains authoritative: animated presentation follows fixed-step measured displacement and accepted collider state. Prototype uses procedural joint coordinates with one instanced mesh, separate from collision. Future production pipeline: original skinned GLB with separate animation clips, blended by state and speed, foot/hand contact alignment; no final character identity, design, or asset approved here. See [character animation architecture](CHARACTER-ANIMATION.md).

## Character/animation rig and export (117)
Iteration 117 replaces the instanced proxy with a single vertex-colored SkinnedMesh, 15 named hierarchical bones and normalized two-joint skin weights. Existing procedural 15-state poses remain the live driver. Grounded locomotion uses two bounded native Jolt downward contact probes and analytical two-link leg adjustment; authored hang/ladder targets adjust arms within existing reach. No changes to Jolt movement tick, collision shapes or two contextual action slots. The deterministic Node exporter emits an original 514,428-byte GLB (15 named sampled clips) in dist/assets/characters/greybox.glb during build. GLTFLoader round-trip and AnimationMixer playback tested; live lab still uses directly generated skin, not GLB loading. Local: 61/61 Node results including 18 runtime scenarios and parent suite, 11/11 native suites, build/export succeeded. Device acceptance for 116/117 and measured FPS are pending. This original low-detail prototype is not a final character, motion capture, continuous foot locking or arbitrary traversal IK. See [character animation architecture](CHARACTER-ANIMATION.md).

## Stage 3 — gait continuity (118)
Owner described the 117 character as visually poor on 2026-12-26 and confirmed we should stay on the roadmap; no specific visual bug, FPS or detailed movement retest reported. Iteration 118 refines stage 3 locomotion only: distance-matched stance/swing gait with continuous speed profile, opposite arm swing, stable grounded leg/arm lengths (.435/.435 m, .28/.26 m), bounded short world-space foot anchors with Jolt support checks, release on swing/stop/turn/support loss/air/stance reset, eased yaw and interpolation of render phase/yaw, 140 ms crossfade between pose families (collision stance swaps snap). Grounded lengths are prototype design values, not final anatomy. The unchanged native movement tick and two action slots remain authoritative. Local 67/67 Node results including 19 shared-runtime cases and parent suite, 11/11 native suites, GLB build/round-trip passed (515,348 bytes). Flat-ground mathematical stance test and bounded contact test passed; visual quality, moving platforms, contact normals and device FPS remain unverified.
Final character appearance and approved visual design remain later art work; continue motion and asset validation without unrelated scope.

## Stage 3 — video-driven presentation (119)
Owner supplied a 62.7-second portrait phone screen recording of iteration 118 on 2026-12-26. Sampled HUD readings 85–108 FPS while recording, not an unrecorded benchmark or guaranteed sustained range. Visible: movement, edge/vault traversal, automatic crawl tunnel and standing restore, stairs and crate approach. Visual problems: generic raised-arm path pose, crawl limbs above ground, signs covering character, portrait HUD overlaps lab menu; no evidence of a new collision failure or complete device acceptance; swimming/ladder not separately verified in recording. Iteration 119 addresses presentation: lower crawl pose and alternating contact heights, surface-swim head raised, path-body tuck driven by actual position relative to authored ledge, retained entry face for vault, bounded hand target and release after crossing. Small ground contact shadow uses a cached 3.8 m native downward ray at about 15 Hz (flat projected approximation, not real lighting); signage shrinks/fades when close to player or camera, portrait HUD reserves separate lab-menu space. No change to native movement tick, collision shapes or action slots. Local 71/71 Node results (20 shared-runtime cases plus parent suite), 11/11 native suites, GLB build succeeded. New GPU/phone visual validation and performance comparison still pending.
