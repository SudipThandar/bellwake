# Bellwake: The Drowned Belfry

Play as Wick, a lantern courier in a brass helmet, in a short original Android metroidvania. Explore six linked areas, fight the Rootbound Knight and Vesper the Bell Dragon, collect five optional tide seals, and carry the light home.

## Play
Install the APK on Android 8.0 or later, or open dist/index.html in a desktop browser. The game works offline and needs no account. Rest at a lantern to move your checkpoint and restore health. Continue picks up from your last saved lantern.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Arrows / A/D | Arrows |
| Jump | Space | Jump |
| Sword | Z | Slash |
| Dash | X / Left Shift | Dash |
| Rest and save | E near a lantern | Rest |
| Pause | Esc | Pause |

Ground dash works from the start. Find the Tide Sigil in the abbey to unlock air dash. Use it at the broken causeway.

## Build and verify
This is a Canvas 2D and JavaScript game, bundled in an offline Android WebView shell. It is not a Unity project. The Android app has no network permission. All art, three music loops and 16 sound effects are bundled. The audio source is in tools/render-audio.py; rendering requires FFmpeg, NumPy, and SciPy.
Install Android SDK Platform 36, Build Tools 36.0.0, a JDK and zip; set ANDROID_HOME and run bash android/build.sh. Run node tests/game-smoke.cjs for the gameplay tests. For an unsigned Android App Bundle, set BUNDLETOOL_JAR to the official bundletool and run bash android/bundle.sh after building. Do not use the demo signing key for your Play upload.
