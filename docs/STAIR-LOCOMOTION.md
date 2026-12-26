# Stair locomotion specification (provisional)
Research: https://doi.org/10.1371/journal.pone.0294161 ; https://doi.org/10.1371/journal.pone.0239148 ; https://pubmed.ncbi.nlm.nih.gov/26830440/ ; https://pmc.ncbi.nlm.nih.gov/articles/PMC5713493/ ; https://rapier.rs/docs/user_guides/c/character_controller_stairs/
Human study horizontal preferred walking speeds: level 1.25, ascent 0.51, descent 0.56 m/s. Game targets below are provisional, not AAA measurements.

| Gait | Level | Ascent | Descent |
|---|---:|---:|---:|
| Walk | 1.6 | 0.7 | 0.8 |
| Jog | 3.2 | 1.1 | 1.3 |
| Run | 4.5 | 1.5 | 1.7 |
| Sprint | 5.335 | 1.8 | 2.0 |

Detect stair geometry ahead, distinguish ramps and isolated obstacles, anticipate speed changes, preserve grounded contact, handle stop/reverse/diagonal/lateral movement, restore speed smoothly on exit. Keep physical and visual smoothing separate. Future character animation: dedicated ascent/descent gait, foot IK and pelvis adjustment, camera vertical damping. Do not mark complete until real Rapier integration and manual lab tests pass. Test each gait in both directions, transition, stop/reverse, diagonal entry, side exit, narrow tread, height limits, jump, ceiling, dynamic obstacles, frame-rate independence and regression of other movement modes.
