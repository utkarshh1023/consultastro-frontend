#!/usr/bin/env bash
# Installs the APK on the running emulator and checks that it opens, stays open, and survives being sent to the background and killed.
set -euo pipefail
APK="$1"; ID="${2:-com.consultastro.app}"; mkdir -p smoke
alive() { adb shell pidof "$ID" >/dev/null || { adb logcat -d > smoke/logcat.txt; echo "The app is not running after: $1"; grep -A25 -E "FATAL EXCEPTION|ReactNativeJS.*(Error|Exception)" smoke/logcat.txt | head -60; exit 1; }; }
open() { adb shell am start -W -a android.intent.action.VIEW -d "$1" "$ID" >/dev/null; sleep 6; }
adb install -r "$APK"; adb logcat -c
adb shell monkey -p "$ID" -c android.intent.category.LAUNCHER 1 >/dev/null; sleep 25; alive "first start"; adb exec-out screencap -p > smoke/1-onboarding.png
adb shell uiautomator dump /sdcard/ui.xml >/dev/null; adb pull /sdcard/ui.xml smoke/ui.xml >/dev/null; grep -q "Your sky, calculated" smoke/ui.xml || { adb logcat -d > smoke/logcat.txt; echo "The first screen did not appear"; exit 1; }
adb shell input keyevent KEYCODE_HOME; sleep 3; adb shell monkey -p "$ID" -c android.intent.category.LAUNCHER 1 >/dev/null; sleep 4; alive "return from background"
adb shell am force-stop "$ID"; open "consultastro://support"; alive "cold start from a link"; adb exec-out screencap -p > smoke/2-link.png
adb shell input keyevent KEYCODE_BACK; sleep 2
adb logcat -d > smoke/logcat.txt; ! grep -q "FATAL EXCEPTION" smoke/logcat.txt || { grep -A25 "FATAL EXCEPTION" smoke/logcat.txt; exit 1; }
echo "Installed, opened, resumed and opened from a link without a crash."
