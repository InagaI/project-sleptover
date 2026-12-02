# Project Sleeper

An iPhone-friendly workout app with an editable four-week full-body plan, exercise diagrams and substitutions, set logging, rest timers, and progress and recovery check-ins.

## Run locally

Serve the repository root over HTTP on localhost and open it in a browser. For example, with Python installed:

```sh
python -m http.server 8000
```

Visit http://localhost:8000/. Offline caching requires localhost or HTTPS. In production, open the app online once to let its offline cache finish installing.

## Publish on GitHub Pages

1. Put the contents of this directory at the root of the default branch of `InagaI/project-sleptover`. Include the hidden `.nojekyll` file.
2. Open the repository's **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose the default branch and **/(root)**, then save.
3. Wait for GitHub's Pages deployment to succeed and open the site link shown in Pages settings. The default address is https://inagai.github.io/project-sleptover/.
4. On an iPhone, open the address in Safari, tap **Share → Add to Home Screen**, enable **Open as Web App** if shown, and tap **Add**. Open it once from the Home Screen while online. Try reopening it in Airplane Mode and loading the exercise library.

When changing files listed in `sw.js`, bump the cache version so an updated shell is installed. Close existing app windows to let the new worker take over.

## Data and routine

The default program uses three full-body sessions each week. Edit any session independently. Record loads in pounds and waist measurements in inches. A second check-in on the same date replaces the first. Workout progress and personal bests use completed sets. The rest timer uses a saved deadline, so it shows the correct time when you return after locking the screen or switching apps. Check the app for the timer result if it was backgrounded.

Workout history, check-ins, routine edits and uploaded wallpapers are stored in browser storage. The app has no account, analytics, or data upload. Open **Settings → Download backup** to save a JSON copy, and use **Restore** to move your data to another browser or Home Screen installation. Treat a backup as private because it includes your training data and wallpaper. Keep backups outside the repository, especially before clearing browser data or changing devices.

