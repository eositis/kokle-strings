#!/bin/bash
set -euo pipefail

if ! xcodebuild -version >/dev/null 2>&1; then
  echo "Xcode is required to build the iPhone/iPad app. This Mac currently has Command Line Tools only."
  echo "Until Xcode is installed, open mobile/www in Safari on the iPhone or iPad and use Add to Home Screen."
  exit 1
fi

root="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$root/.." && pwd)"
www="$root/KokleStrings/www"
rm -rf "$www"
mkdir -p "$www"
cp -R "$repo/mobile/www/." "$www/"

xcodebuild \
  -project "$root/KokleStrings.xcodeproj" \
  -scheme KokleStrings \
  -destination "generic/platform=iOS Simulator" \
  -configuration Debug \
  build
