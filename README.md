# VELMORA
Original Android-first third-person adventure. Foundation v0.0.1.
## Run locally
Requires Node.js 22 and npm. From the repository root:
```sh
npm install
npm run vendor
npm test
node scripts/build.mjs
npx --yes http-server dist -p 8080
```
Open http://localhost:8080. Alternatively serve the extracted CI artifact with any static HTTP server. Do not open via file://.
## Controls
WASD, Shift sprint, Space jump, C crouch, drag camera; mobile joystick and action buttons.
## Status
Jolt Physics 1.1.2 is the sole active physics engine. The root opens the Greybox 1 lab. Iteration 104 passed user mobile testing; iteration 106 native crouch tests passed 5/5; mobile acceptance pending.
[Production baseline](docs/GDD-PRODUCTION-BASELINE.md) | [Device test](docs/DEVICE-TEST.md)

[Mandatory development workflow and roadmap](AGENTS.md)
