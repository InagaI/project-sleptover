# Project Sleeper V2

An iPhone-oriented, device-local training and nutrition app. The existing Project Sleeper identity, wallpaper controls, exercise library and historical data are retained. No accounts, cloud service, food database or wearable is required.

**Release status: browser-tested release for GitHub Pages. Check GitHub Actions for deployment status.** Read [V2-REVIEW.md](V2-REVIEW.md) for the complete change report, verification results, limitations and release checklist.

## Run and test

No dependencies need to be installed. Use a modern Node version (validated with Node 24):

```powershell
node dev-server.js
```

Open `http://127.0.0.1:8000`. A different origin has its own data; export a private backup from the live app to test migration locally.

```powershell
node --test tests/*.test.js
```

Nineteen automated tests pass. Actual Chrome browser tests also pass for mobile/desktop layouts, data persistence, backup restore, V1 migration, offline operation and service-worker upgrades. Physical iPhone Safari remains unverified. See the result JSON files and V2-REVIEW.md.

## Structure

- `index.html`, `style.css`: the original application shell and styles extended for V2.
- `data.js`: retained V1 exercise library, schema validator and canvas references.
- `model.js`: December schedule, new exercise details, migration and V2 validation, nutrition calculations and substitutions.
- `storage.js`: atomic, queued-by-caller IndexedDB writes, migration and revision checks.
- `v2-app.js`: V2 screens and event handlers. `app.js` is retained V1 source for reference; it is not the active entry point.
- `sw.js`: versioned offline shell with a waiting-update mechanism. Change the cache version when deploying changed shell assets.
- `tests/`: dependency-free Node regression tests with explicit browser API stand-ins.
- `V1-README.md`: archived original documentation.

## Data and privacy

V2 copies valid data from the original path-scoped localStorage key without modifying it. Settings provides full export/import, pre-import recovery, original-data recovery and storage information. Data remains specific to this origin, browser and installation. Export regularly; browser storage can be cleared or evicted. Progress photos are local and included in backups; neither photos nor backups are encrypted by the app.

December 2 logs are preserved when present. Blank cardio and nutrition fields remain unknown. Legacy load conventions are not guessed. Planned December sessions use confirmed equipment; foot-loading movements can be skipped or substituted.

## Publication

Retain `https://inagai.github.io/project-sleptover/` so existing data remains accessible. The release branch sleeper-v2-publish is based on fetched origin/main and preserves upstream history. Do not force-push. The runtime is intended for the existing GitHub Pages URL.
