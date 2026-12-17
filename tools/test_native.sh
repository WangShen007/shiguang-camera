#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p test/j
java -jar tools/ecj.jar -1.8 -proc:none -encoding UTF-8 -classpath tools/json.jar -d test/j src/cc/meal/lens/{Provider,Research,UpdateChannel}.java tools/{ProviderTest,UpgradeTest,TransportTest}.java
for suite in ProviderTest UpgradeTest TransportTest;do
  args=()
  if [ "$suite" = "UpgradeTest" ] && [ -f dist/Shiguang-2.1.apk ];then args+=(dist/Shiguang-2.1.apk);fi
  java -ea -cp test/j:tools/json.jar cc.meal.lens.$suite "${args[@]}"
done
