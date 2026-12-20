#!/bin/bash
set -euo pipefail

root="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$root/.." && pwd)"
assets="$root/app/src/main/assets/www"
rm -rf "$assets"
mkdir -p "$assets"
cp -R "$repo/mobile/www/." "$assets/"

export JAVA_HOME="${JAVA_HOME:-$(/opt/homebrew/bin/brew --prefix openjdk@17)/libexec/openjdk.jdk/Contents/Home}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export PATH="$JAVA_HOME/bin:$PATH"

cd "$root"
gradle assembleDebug
mkdir -p "$repo/dist"
cp "$root/app/build/outputs/apk/debug/app-debug.apk" "$repo/dist/KokleStringPicker-note10.apk"
echo "Built $repo/dist/KokleStringPicker-note10.apk"
