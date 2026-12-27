# Don't Say It! — Culture Clash
100 cards, two teams, no backend. All scores and settings are stored on the current device. An active round uses real elapsed time, even if the app is closed. No shared scores between devices.

## Publish for free
1. Visit https://github.com and select Sign up. Verify your email and sign in.
2. Click the + menu, New repository. Name it `culture-clash-taboo`. Choose Public, then Create repository. Public repositories are required for free GitHub Pages hosting.
3. Extract the ZIP. In the empty repository choose the uploading an existing file link (or Add file > Upload files). Select every extracted file, not the ZIP or enclosing folder. Ensure index.html is at the repository root. Commit changes to main.
4. Open repository Settings > Pages. Under Build and deployment choose Deploy from a branch, main, / (root), then Save.
5. Wait a few minutes. Return to Settings > Pages and use Visit site. The address is https://YOUR-USERNAME.github.io/culture-clash-taboo/ . Enable Enforce HTTPS if available.
6. Open the published link while online and wait for Offline ready. Start a test game, then switch to airplane mode and reopen to confirm offline gameplay. Reset before the trip.

## Install
- iPhone: open the published link in Safari, tap Share (or the menu containing Share), select Add to Home Screen, enable Open as Web App if shown, then Add.
- Android: open in Chrome, tap Install app in the game if available, or Chrome's three-dot menu > Install app / Add to Home screen.
- Desktop: use the browser's install icon or menu if supported.

## Update
Edit the files, increment CACHE in service-worker.js within the taboo-pwa- namespace (e.g. taboo-pwa-v1.3), and commit all changes together. Reopen the app online. Updates apply automatically between rounds. The app reloads and retains local progress. Keep the local storage KEY unchanged for compatible releases. The service worker removes only obsolete Taboo caches. Offline devices cannot receive updates until connected.

## Troubleshooting
404: confirm index.html is at the root and Pages deployment succeeded in Actions. Offline setup failure: verify HTTPS and all files are uploaded with exact filenames. If installation is unavailable, use the browser menu or play in the browser. Clearing site data deletes saved scores. Private browsing may restrict storage. GitHub Pages free public hosting is subject to GitHub terms and limits; source code is public.

## Local preview
Open index.html after extraction to preview gameplay. Installation and service workers require HTTPS or localhost. No dependencies or build step.

## Version 1.1 upgrade
Upload all ten files to the existing repository root and commit together. Existing v1.0 installations may need to tap Update app once or close all app windows and reopen online. From v1.1 onward, checks run on launch, reconnect, foreground and every minute while open. Updates activate between rounds; offline devices update when next online and open. For future releases change the service worker cache version. Scores remain under the original storage key.

## Version 1.2
- Recover older or incomplete saved games without hanging on the loading screen; retain compatible team names, scores, cards and settings.
- Use a Taboo-only offline cache so that updating this game does not delete the Culture Clash Charades cache on the same GitHub Pages domain.
- Show usable-game and offline-preparation status separately. Detect subsequent worker updates even when the page started without a service worker, and defer refresh until an active round ends.
- The original storage key and 100-card bank are unchanged. Reopen online once to receive the updated offline files; device storage remains local.

## Version 1.3 — Single-word decks
- Every one of the 100 targets and all five forbidden clues per card are individual words, with no phrases, across all four categories. Single-word names and cultural terms remain.
- Card indices, storage key, team names, settings, scores and no-repeat bookkeeping remain compatible with earlier releases. Existing used card slots stay used until a reset. Updates activate between rounds when possible.
- `node test-words.cjs` verifies category counts, single words, unique targets and five distinct clues per card, and cache/version consistency. Real-device update and offline testing are not yet verified.
