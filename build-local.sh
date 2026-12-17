#!/usr/bin/env bash
# Build from existing SDK and dependencies in tools (see README)
set -eu
cd "$(dirname "$0")"
mkdir -p build/{compiled,classes,dex} dist
BT="${BT:-$PWD/tools/sdk/android-15}"; ANDROID_JAR="${ANDROID_JAR:-$PWD/tools/sdk/android-35/android.jar}"
engine=tools/engine.jar; engineApi=tools/engine-api.jar; zxing=tools/zxing.jar
unzip -p tools/litert.aar classes.jar > "$engine"
unzip -p tools/litert-api.aar classes.jar > "$engineApi"
java -jar tools/ecj.jar -1.8 -proc:none -encoding UTF-8 -classpath "$ANDROID_JAR:$engine:$engineApi:$zxing" -d build/classes src/cc/meal/lens/*.java
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/unaligned.apk --manifest AndroidManifest.xml -I "$ANDROID_JAR" -A assets build/res.zip
"$BT/d8" --release --min-api 26 --lib "$ANDROID_JAR" --output build/dex build/classes/cc/meal/lens/*.class "$engine" "$engineApi" "$zxing"
python3 - <<'PY'
from zipfile import ZipFile,ZIP_DEFLATED
with ZipFile('build/unaligned.apk','a',compression=ZIP_DEFLATED) as z:
 z.write('build/dex/classes.dex','classes.dex')
 with ZipFile('tools/litert.aar') as a:
  for n in a.namelist():
   if n.startswith('jni/') and n.endswith('.so'): z.writestr(n.replace('jni/','lib/'),a.read(n))
PY
"$BT/zipalign" -f -p 4 build/unaligned.apk build/unsigned.apk
SIGN_STORE="${SIGN_STORE:-build/demo-key.p12}"
if [ ! -e "$SIGN_STORE" ] && [ "$SIGN_STORE" != "build/demo-key.p12" ]; then
  echo "Signing keystore not found" >&2; exit 1
fi
if [ ! -e "$SIGN_STORE" ]; then
  keytool -genkeypair -noprompt -alias localmeal -keyalg RSA -keysize 3072 -validity 3650 -keystore build/demo-key.p12 -storepass android -keypass android -dname "CN=Local Meal Lens, O=Prototype, C=JP"
fi
export SIGN_PASS="${SIGN_PASS:-android}" KEY_PASS="${KEY_PASS:-${SIGN_PASS:-android}}"
"$BT/apksigner" sign --ks "$SIGN_STORE" --ks-pass env:SIGN_PASS --key-pass env:KEY_PASS --v4-signing-enabled false --out dist/Shiguang-2.1.apk build/unsigned.apk
"$BT/apksigner" verify --verbose dist/Shiguang-2.1.apk
"$BT/aapt" dump badging dist/Shiguang-2.1.apk | head -25
ls -lh dist/Shiguang-2.1.apk
