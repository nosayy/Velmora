# Effective step boundary

CI 51997432578: 56 passed, 6 failed. The calibrated 0.205 m Rapier autostep parameter passes the straight reference fixture but is not a universal geometric limit. Rotated 45-degree 25 cm approach rejected; 180-degree run climbed 26 cm; four oblique approaches climbed 26 cm. Each grouped test stops on its first failed assertion, so not all 128 scenarios necessarily executed.

Design decision: retain authored staircase ramp collision and separate gait profile. For ordinary obstacles, investigate explicit geometric surface-height eligibility before enabling autostep. Do not treat continuous slopes as discrete steps. Preserve wall sliding, grounded state, jump behavior, dynamic obstacles and capsule clearance. A scalar calibration alone is insufficient. Verify against all existing straight, rotated and oblique fixtures before integration.
