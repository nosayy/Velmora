# Foundation device test
Serve the extracted build via a local HTTP server (not file://). Open index.html in Chrome on Android and desktop. Record device, browser, GPU, resolution, profile and ambient conditions.
- Boot without external network after local server is reachable.
- Walk, sprint, jump, collide, orbit camera, test multitouch and gamepad.
- Background/resume and change orientation; verify no stuck inputs.
- Record FPS, frame time, draw calls and thermal behavior over 15 minutes.
- Report errors and reproduction steps. No device results yet.
