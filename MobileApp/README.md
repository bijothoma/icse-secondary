# ICSE Refresher (Android, React Native / Expo)

Offline Android version of the ICSE Class 10 practice web app in `../app`. Same subjects (Mathematics, Physics, Chemistry,
Biology, History & Civics, Geography, English 1, English 2, Malayalam), lessons, summaries, practice sets and
model papers (shuffled questions, first-try score, ✓/✗ marking, worked answers, keywords, quotes, past-paper year tags,
breadcrumbs, Malayalam "show answer" hold). Package id: `com.bijothoma.icserefresher`.

## How it works
- `scripts/sync-data.js` copies the JSON/images from `../app/data` into `content/` (leaving
  out `src/` working files and the copyrighted `local/` texts) and writes `src/lib/registry.ts`, a table of lazy
  `require()` calls (Metro needs every bundled file named in code). Run it after changing anything in `../app`:
  `npm run sync-data`.
- Screens live in `src/screens`, routes in `src/app` (Expo Router; one catch-all route mirrors the web hash routes
  `/<level>`, `/<subject>`, `/<subject>/<lesson>[/text|translation|summary|summary-en|paper]`).
- `src/lib/util.ts` holds the shuffle, quote and note helpers ported from `app.js`.

## Commands
```bash
npm install
npm run sync-data     # refresh bundled content from ../app
npm run typecheck
npx expo start        # needs a development build, not Expo Go
```

## Building
- **Play Store (recommended): EAS cloud build** — `npx eas-cli@latest build --platform android --profile production`
  produces the signed `.aab`; `--profile preview` gives an installable `.apk`. Needs a free Expo account (`eas login`);
  EAS manages the upload keystore, and you upload the AAB in Play Console.
- **Local Windows build** (`npx expo run:android`) fails at the CMake step because react-native-gesture-handler's
  generated file names exceed Windows' 260-character path limit. Either turn on Windows long paths (needs admin), or build
  from a very short folder (e.g. `E:\mn`) and set `android.externalNativeBuild.cmake.buildStagingDirectory` to a short
  folder such as `E:/c` in `android/app/build.gradle` (the `android/` folder is generated and not committed).
