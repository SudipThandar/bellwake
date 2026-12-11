# Bellwake: The Lantern Path

Version 0.3.0 is the illustrated expansion of Bellwake, a short offline Android metroidvania. Wick's route spans twelve districts with hand-inked fantasy paintings, pose-based sprites, an animated run cycle, and four boss encounters. Eleven optional Tide Seals are scattered through the route. Ground dash works immediately; the Tide Sigil adds an air dash and the Wind Rune adds a second jump.

## Play
Install the signed APK from GitHub Releases on Android 8.0 or newer. The package uses the same demo certificate as the prior versions. To experience the new early districts, choose New Game; that overwrites the current save after confirmation. To keep the old checkpoint, choose Continue. Save at any lantern. The Journey menu tracks visited districts and Tide Seals.

For desktop play open dist/index.html with a static server. Move with arrows or A/D; jump with Space; slash with Z; dash with X or Left Shift; rest with E; pause with Esc; journey map with M. Landscape touch buttons are available on phones. Music and effects have separate volume sliders.

## Build
Requires Android SDK Platform 36, Build Tools 36.0.0, JDK, Python and zip. Set ANDROID_HOME and run bash android/build.sh then node tests/game-smoke.cjs. For an unsigned AAB set BUNDLETOOL_JAR and run bash android/bundle.sh after building the APK.
The shipped game runs offline in an Android WebView under a restricted local asset origin. It has no network permission, accounts, ads, or analytics. Production Play Store testing and signing are not included.

## Art and music
The shipped sprite atlases and scene paintings live in dist/paint. The painterly sprite poses derive from the Bellwake concept bible. The player’s run cycle has six frames; jump, dash and attack use separate poses. Enemy movement uses pose transforms and attack effects. tools/pack-paint.py is the packing recipe for the high-resolution master artwork; pre-packed assets are included to build without the original masters.
Five original loops and eighteen rendered sound effects are bundled. tools/render-audio.py regenerates them with NumPy, SciPy, and FFmpeg.
