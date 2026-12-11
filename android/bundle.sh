#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
: "${BUNDLETOOL_JAR:?Set BUNDLETOOL_JAR to the official bundletool jar}"
sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
platform="${ANDROID_PLATFORM_JAR:-${sdk:+$sdk/platforms/android-36/android.jar}}"
bt="${ANDROID_BUILD_TOOLS_DIR:-${sdk:+$sdk/build-tools/36.0.0}}"
out="${BELLWAKE_OUT:-$root/build}"
[[ -f "$out/dex/classes.dex" ]] || { echo "Run android/build.sh to prepare the DEX first." >&2; exit 1; }
rm -f "$out/base.zip" "$out/Bellwake-0.2.0-unsigned.aab"
"$bt/aapt2" link --proto-format -I "$platform" --manifest android/AndroidManifest.xml -A dist -o "$out/proto.apk" "$out/resources.zip"
python3 - "$out" <<'PY'
import sys,zipfile
from pathlib import Path
d=Path(sys.argv[1])
with zipfile.ZipFile(d/"proto.apk") as source, zipfile.ZipFile(d/"base.zip","w",zipfile.ZIP_DEFLATED) as dest:
    for name in source.namelist():
        if name=="AndroidManifest.xml":
            dest.writestr("manifest/"+name,source.read(name))
        elif not name.endswith("/") and (name=="resources.pb" or name.startswith(("res/","assets/"))):
            dest.writestr(name,source.read(name))
    dest.write(d/"dex/classes.dex","dex/classes.dex")
PY
java -jar "$BUNDLETOOL_JAR" build-bundle --modules="$out/base.zip" --output="$out/Bellwake-0.2.0-unsigned.aab"
java -jar "$BUNDLETOOL_JAR" validate --bundle="$out/Bellwake-0.2.0-unsigned.aab"
