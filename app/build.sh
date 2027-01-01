#!/bin/bash
set -euo pipefail
SDK=$HOME/sdk
BT=$SDK/build-tools/34.0.0
JAR=$SDK/platforms/android-34/android.jar
OUT=$HOME/native/out
rm -rf "$OUT" gen obj dex
mkdir -p "$OUT" gen obj dex

"$BT/aapt2" compile --dir res -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/base.apk" -I "$JAR" --manifest AndroidManifest.xml \
  "$OUT/res.zip" --java gen \
  --min-sdk-version 21 --target-sdk-version 34 \
  --version-code 18 --version-name 3.9 -A assets

"$HOME/jdk/bin/javac" -encoding UTF-8 -source 8 -target 8 -Xlint:-options \
  -bootclasspath "$JAR" -d obj $(find src gen -name '*.java')

"$BT/d8" --lib "$JAR" --min-api 21 --output dex $(find obj -name '*.class')

cd dex && zip -q -u "$OUT/base.apk" classes.dex && cd ..
"$BT/zipalign" -f -p 4 "$OUT/base.apk" "$OUT/aligned.apk"
echo "BUILD OK: $OUT/aligned.apk"
