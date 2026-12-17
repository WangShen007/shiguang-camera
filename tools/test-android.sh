#!/usr/bin/env bash
# Smoke test on a connected Android test device or emulator.
# Installs only the supplied debug/test APK. No user photos or permissions are needed.
set -eu
APK="${1:-dist/Shiguang-2.0.apk}"
adb get-state
adb install -r "$APK"
adb shell am start -W -n cc.meal.lens/.MainActivity
adb shell pm list packages cc.meal.lens | grep cc.meal.lens
echo '确认页面打开，再手动选择一张清晰、居中的食物照片。'
echo '检查候选 → 选择食物 → 修改克数 → 确认记入日记 → 重启后检查。'
