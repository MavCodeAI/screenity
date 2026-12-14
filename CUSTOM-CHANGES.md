# Screenity custom local development — GPLv3
Based on upstream commit e9abefcaa486b4d8e530a3bd12f9b6deecbf42bf.
Original Screenity by Alyssa X; original LICENSE and third-party notices retained.
This is a modified, unofficial local-only build, not a Screenity Pro service.
 
Changes: opt-in shortcut overlay (excludes editable fields, plain typing, untrusted events), opt-in enhanced microphone processing for combined mic paths, local exported-video history, cropper null guard and unused runtime import removal.

Build: npm ci; npm run build:release.
Tests: node --test custom-tests/*.test.mjs; npx playwright install chromium; node custom-tests/browser-smoke.cjs.
Browser smoke tests use fake media devices and verify real media encoding/decoding, extension startup, editor, popup and empty local export library. Actual Screenity recording workflow is not verified: optional Chrome capture permission prompt did not resolve in headless Chromium. SCREENITY_TEST_FULL=1 is an explicitly incomplete diagnostic, not a passing acceptance test.
MediaPipe dynamic dependency warning remains. No paid services configured. No remote fork created.

## R3
Added an opt-in experimental live click zoom (requires the original Zoom to point switch; browser visual capture not validated), centered social aspect-ratio crop presets (no resizing or upscale), and English/Urdu/Pashto/Dari localization of the local exports library only. The full extension is not translated. Added bounded capture permission responses and a preflight invoked during the page click; permission is never inferred on timeout. The headless full recording diagnostic now returns to the idle Start recording button instead of hanging, but capture permission remains unresolved and start-stop-export has not passed. Unit tests: 14 passed. Chromium smoke checks: 6 passed, including the new language switch; browser media encoding used fake media devices. MediaPipe warning remains visible; no warning suppression. Branding, offline captions, silence removal, and full visual redesign remain unimplemented. No remote fork or paid services.
