---
name: WebGL in screenshot sandbox
description: Why 3D (three.js/R3F) apps fail in Screenshot tool captures and how to handle it
---

The Screenshot tool's headless browser cannot create a WebGL context, so any three.js / React Three Fiber canvas shows "Error creating WebGL context" in captures even though the app works fine on real devices/browsers.

**Why:** Headless GPU sandbox limitation, not an app bug.

**How to apply:** Don't debug WebGL errors seen only in Screenshot output. Verify the surrounding UI renders instead. Apps should include a `detectWebGL()` guard (see `artifacts/3d-game/src/App.tsx`) to show a friendly fallback instead of a crash overlay on unsupported browsers.
