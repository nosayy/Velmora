# Rapier compatibility comparison

CI run: https://github.com/nosayy/Velmora/actions/runs/51998314653

| Engine | Pass | Fail | Suite duration ms |
|---|---:|---:|---:|
| Compat 0.19.0 | 58 | 6 | 2068.140654 |
| Compat 0.21.0 | 45 | 19 | 1687.623117 |
| SIMD Compat 0.21.0 | 45 | 19 | 1432.058937 |

Both 0.21 variants fail the same 19 tests with the existing controller configuration, including basic 18 cm obstacles and stairs. This establishes incompatibility with current tuning, not an engine defect. Suite durations are not benchmarks: separate runners and early assertion failures confound comparisons. Retain 0.19.0 production dependency for now. Investigate geometric eligibility independently of engine version; compare candidates using identical successful workloads and actual Android browser measurements before migration.
