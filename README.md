# Life Empire V0.4C — Smooth gameplay and save protection

Install over V0.4B / Pages patch in existing Games-build folder. No files need deletion. Run npm test, then npm run dev. The optional Three.js dependency is unchanged (0.180.0); npm install if needed. For Pages, copy node_modules/three/build/three.module.js and three.core.js into vendor/ and the license; keep .nojekyll. Relative URLs support /Games/. Deploy from main / root. Do not push node_modules or save JSON files.

## Save protection
Existing localStorage key `life-empire-v02` and schema version 2 remain unchanged. Do not clear site data. Settings offers JSON export, import with confirmation, and last local backup restoration. Reset also saves a backup. Unsupported/corrupted saves are not overwritten automatically; a separate tab's changes block subsequent saves until reload or explicit restore. One save per browser origin/profile; no cross-device or server persistence. Export from localhost and import on GitHub Pages to transfer progress. Keep exported saves privately. Use only one active game tab.

## Graphics
Auto adapts render resolution on GPU renderers if frame times are repeatedly slow. Smooth lowers resolution, pedestrian mesh detail/count and draw frequency on GPU; High keeps full render scale. Software fallback stays limited and CPU-bound. FPS is measured rendering cadence, not a guaranteed target. Static geometry only rebuilds when visible stock changes; dynamic geometry generated at a lower frequency; Three renderer reuses geometry buffers when sizes match and caches static shadow maps. No new high-detail assets in this update.

## Verification
12 model tests, JS syntax checks; mobile browser emulation with injected modules and simulated storage passed purchase, settings, restore and backup. Actual HTTP browser navigation blocked in this environment; real save persistence, GPU rendering, Three.js and device FPS require local/live verification.
