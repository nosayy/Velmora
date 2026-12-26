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
WASD/arrows, Shift sprint, Space jump, drag camera; mobile joystick and action buttons; basic gamepad movement and jump.
## Status
CI and web artifact confirmed at commit 16669c668e991b5609c56ec7061f2b583c3fb81d. Browser and Android runtime not yet verified. Default GitHub Pages branch deployment may omit generated vendor files; use the artifact until deployment configuration is validated.
[Production baseline](docs/GDD-PRODUCTION-BASELINE.md) | [Device test](docs/DEVICE-TEST.md)
