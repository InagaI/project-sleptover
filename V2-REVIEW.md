# Project Sleeper V2 review — December 3, 2026

**Status: browser-tested release for GitHub Pages. Publication authorized; check GitHub Actions for deployment status.**

## Changes

- Retained the original purple visual identity, wallpaper upload and animation, accent, blur, opacity, icons and exercise diagrams. Improved spacing, form labels, mobile touch targets, navigation and training overview.
- Added a dated December 2026 calendar: 13 full-body sessions on Monday/Wednesday/Friday, with recovery days. A/B/C sessions emphasize chest, back, shoulders and arms with gentle lower-body movement. Unconfirmed machines are not required. Foot-loading bridges and heel slides start skipped.
- Kept the existing library and instruction data. Added muscle labels, common mistakes, weight conventions and explanations of sets, repetitions and RIR. Text guides cover every planned exercise; diagrams remain simplified references for the original illustrated movements. No new illustration is presented as medically validated.
- Added bike warm-up and optional cardio finisher logging; set-by-set loads, repetitions, automatic saved-deadline rest timers, previous sets, adjustable starting loads, and conservative progression guidance.
- Temporary substitutions retain original logged sets. Permanent substitutions apply to future dated occurrences and newly planned copies. Historical workout records remain unchanged.
- Added manual food diary categories, fractional servings, label-based macros, daily totals, reusable meals with recipe instructions, editable 2,100 kcal / 155 g protein defaults, 5 g creatine target, shake counts and water.
- Added manual cardio duration, treadmill speed/incline, distance, resistance, optional heart rate and machine-reported calories. No calories or heart rates are inferred.
- Added sleep, energy, soreness, foot discomfort before/after, weight and body measurements, private device-local photos, historical charts and strength trends.

## Preservation and saving

The original `project-sleeper-v1:<site path>` localStorage record is never written or removed by V2. Valid V1 data is copied into a new path-scoped IndexedDB database. Both routine variants, completed history, an unfinished workout, timer deadline, theme and uploaded wallpaper are copied. December 2 is considered logged only when the existing history contains that workout; no completion or performance is invented.

V2 writes are queued and atomic. The header reports Saving, Saved, Draft saved, or Not saved according to the actual outcome. Invalid/incomplete input is retained as a separate draft, while valid saved fields remain intact. Set completion requires valid repetitions and load. Quota or write failure retains the last committed record; the in-memory state can be exported. A revision check rejects attempts by an older window to overwrite newer saved data.

Full JSON backups include workouts, schedules, food, recipes, cardio, check-ins, appearance, photos and unfinished field drafts. Both V1 and V2 imports are validated before changes. A pre-import snapshot can be recovered. Unreadable records are preserved rather than silently replaced by defaults.

V1 did not record per-hand versus combined loads. Those historical loads are explicitly labelled unspecified, remain in history and previous-performance displays, and are excluded from new strength charts. V2 records each new exercise's convention.

Browser storage is not a cloud backup. Clearing website data, private browsing, eviction, device loss or changing origins can remove or isolate data. Safari and an installed iPhone app can have separate storage. Requesting persistent storage is optional and browser-controlled. Export regularly. Photos and backups are private but not encrypted by this app.

## Verification completed

Run from the repository root with Node 24 or another modern Node version:

```powershell
node --test tests/*.test.js
node --check v2-app.js
node --check model.js
node --check storage.js
node --check sw.js
git diff --check
```

**19 automated tests pass.** They cover schedule dates and equipment, independent routine edits, V1 migration including a December 2 fixture and unfinished session, wallpaper/preferences preservation, V2 JSON round trips, missing nutrition and fractional servings, temporary and permanent substitutions, preserved swapped sets, chronological previous sets, invalid-import rejection, load conventions, atomic save/restore logic, cross-window conflict rejection, failed-write recovery, offline-cache assets, and actual app event handlers for set logging, timers, completion, nutrition and restored data. The UI handler test also checks durable invalid-field drafts.

The IndexedDB tests use a small transactional stand-in; the service-worker test uses a simulated cache. These checks are useful regressions, **not proof of real Safari storage, layout or offline behavior**. JavaScript syntax and whitespace checks pass.

## Browser verification update - December 4, 2026 (Pacific)

- Test 320, 375, 390 and 430 px mobile widths and a desktop width. Check overflow, checkbox touch targets, number keyboards, font scaling, fixed navigation, focus and timer placement.
- Import a private copy of an actual V1 backup on an isolated origin or browser profile. Confirm the December 2 record, custom wallpaper, both routines and unfinished workout. Never put that private backup in Git.
- Reload partway through a workout and through a partially typed field. Finish a workout with substitutions. Check previous sets, timer after backgrounding/locking, and history.
- Verify food totals against the test label values, fractional servings and a reused recipe. Confirm water, supplements, cardio and recovery fields survive reload.
- Upload a test photo and wallpaper, export, restore and recover the pre-import snapshot. Verify no network uploads of personal data.
- Install online, close/reopen, then test offline navigation, exercises, data entry, refresh and full app reopening on an iPhone. External reference links require internet.
- Test an update from V1: close all old tabs and the installed app once so its waiting worker can activate. After V2 is running, subsequent updates provide a save-and-reload prompt. Verify old scoped shell caches are removed after activation while unrelated caches are retained.

The earlier preview blocker is resolved. Actual Chrome headless checks now pass at 320, 375, 390, 430 and 1280 pixel widths on all screens, including the active workout layout. Actual IndexedDB migration, unfinished-workout reload, automatic rest timers, temporary/permanent substitutions, workout completion, fractional nutrition, reusable meals, cardio, recovery, photo/wallpaper handling, backup export/import and recovery snapshots passed. Offline reload and saving passed with the browser network disabled. A separate browser test loaded the original V1 app and service worker, updated to V2, closed the old app, verified old scoped cache removal and reopened V2 offline. Both result JSON files and reproducible browser test scripts are included in the repository. There were no uncaught browser errors. Physical iPhone/Safari-specific behavior and background notification delivery have not been verified. The checklist above remains useful for an optional real-device smoke test and future releases.

## Review and deployment

Start a local preview from the extracted repository in a normal terminal:

```powershell
node dev-server.js
```

Open `http://127.0.0.1:8000` in a browser. This preview uses a different origin from the live app, so it cannot read live saved data; use a private exported backup for a migration check.

Keep production at `https://inagai.github.io/project-sleptover/`. Changing that origin or path would isolate existing saved data. This working copy originated from the public `main` ZIP, inspected at upstream `bdee9ff7d55f443f7ad5853f4e59754bda0c773f`; its local baseline is a snapshot, not a clone of upstream Git history. The changes are now on local branch sleeper-v2-publish based on fetched origin/main, preserving real upstream history. No force push is needed. The connected GitHub integration has confirmed write access. Publication uses one atomic commit based on the inspected upstream head, retaining its history. Deployment status is visible in the repository Actions tab.

After browser QA passes, fetch the current upstream repository, compare it with the inspected version, and apply only the reviewed changes. Do not force-push this snapshot branch. Review this report and any remaining limitations before merging into the GitHub Pages source branch.

## Practical limits

No account or cloud service is introduced. There is no cross-device sync, automatic food database, wearable integration or guaranteed background timer notification. Future routines can be planned on individual dates and edited; recurring schedule generation beyond December is not automated. Images are stored in the same atomic state record, so very large photo collections can increase save cost and consume browser quota. Maintain external backups and keep the photo collection modest.
