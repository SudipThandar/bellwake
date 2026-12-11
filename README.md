# Bellwake: The Drowned Belfry

An original 2D metroidvania demo for Android, with a browser build. Explore four linked rooms, climb the abbey for an air dash, cross the broken causeway and defeat Vesper, the Bell Dragon. Three optional tide seals are hidden off the main path. The lantern at each entrance restores health and sets the respawn point for the current run.

## Play
- Android: install Bellwake-Android.apk on Android 8.0 or later. It is a demo-signed, sideloadable APK, not a Play Store release. It plays offline and requests no permissions. Progress is per run.
- Browser: open dist/index.html, or serve the dist directory with any static server.
- Keyboard: arrows or A/D, Space jump, Z slash, X or Left Shift dash, E rest, Esc pause. Android has on-screen buttons and plays in landscape.
- Tap or briefly hold Jump for different jump heights. Dash across the gap after acquiring the Tide Sigil. Vesper is most vulnerable after a charge or breath attack.

## Build and test
The gameplay is written in JavaScript and renders to Canvas 2D. The Android app bundles the same files in a fullscreen WebView; it does not fetch any web resources. This is not a Unity project.
Install Android SDK Platform 35, Build Tools 35.0.0, a JDK, and zip; set ANDROID_HOME, then run `bash android/build.sh`. The output is `build/Bellwake-Android.apk`. The generated development signing key stays in build/; keep your own signing key if you plan to distribute later.
Run automated gameplay checks with `node tests/game-smoke.cjs`.

Original characters and environments, with generated background paintings. No Hollow Knight game assets are included.
