#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
platform="${ANDROID_PLATFORM_JAR:-${sdk:+$sdk/platforms/android-36/android.jar}}"
bt="${ANDROID_BUILD_TOOLS_DIR:-${sdk:+$sdk/build-tools/36.0.0}}"
[[ -f "$platform" && -x "$bt/aapt2" ]] || { echo 'Set ANDROID_HOME to an SDK with Android 36 and Build Tools 36.0.0.' >&2; exit 1; }
out="${BELLWAKE_OUT:-$root/build}"
mkdir -p "$out/classes" "$out/dex"
rm -f "$out/unsigned.apk" "$out/aligned.apk"
"$bt/aapt2" compile --dir android/res -o "$out/resources.zip"
"$bt/aapt2" link -I "$platform" --manifest android/AndroidManifest.xml -A dist -o "$out/unsigned.apk" "$out/resources.zip"
if [[ -n "${ECJ_JAR:-}" ]]; then
  java -jar "$ECJ_JAR" -8 -proc:none -classpath "$platform" -d "$out/classes" android/java/io/bellwake/game/MainActivity.java
else
  javac -source 8 -target 8 -classpath "$platform" -d "$out/classes" android/java/io/bellwake/game/MainActivity.java
fi
mapfile -t classes < <(find "$out/classes" -name '*.class' -type f)
"$bt/d8" --min-api 26 --lib "$platform" --output "$out/dex" "${classes[@]}"
(cd "$out/dex"; zip -qj "$out/unsigned.apk" classes.dex)
"$bt/zipalign" -f 4 "$out/unsigned.apk" "$out/aligned.apk"
keystore="${BELLWAKE_KEYSTORE:-$out/demo-key.jks}"
if [[ ! -f "$keystore" ]]; then
  [[ -z "${BELLWAKE_KEYSTORE:-}" ]] || { echo 'Provided keystore does not exist.' >&2; exit 1; }
  keytool -genkeypair -keystore "$keystore" -storepass android -alias bellwake -keypass android \
    -dname 'CN=Bellwake Demo' -keyalg RSA -keysize 2048 -validity 3650 > /dev/null
fi
export BELLWAKE_STORE_PASSWORD="${BELLWAKE_STORE_PASSWORD:-android}"
"$bt/apksigner" sign --ks "$keystore" --ks-key-alias "${BELLWAKE_KEY_ALIAS:-bellwake}" \
  --ks-pass env:BELLWAKE_STORE_PASSWORD --out "$out/Bellwake-Android.apk" "$out/aligned.apk"
"$bt/apksigner" verify --verbose "$out/Bellwake-Android.apk"
