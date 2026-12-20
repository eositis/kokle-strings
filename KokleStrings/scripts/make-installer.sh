#!/bin/bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

"$root/scripts/make-app.sh"

stage="$(mktemp -d)"
pkgroot="$stage/root"
mkdir -p "$pkgroot"
cp -R "$root/KokleStrings.app" "$pkgroot/Kokle String Picker.app"

component="$stage/KokleStrings.pkg"
pkgbuild \
  --root "$pkgroot" \
  --identifier lv.kokle.strings \
  --version 1.0 \
  --install-location /Applications \
  "$component"

dist="$stage/distribution.xml"
cat > "$dist" << 'EOF'
<?xml version="1.0" encoding="utf-8"?>
<installer-gui-script minSpecVersion="1">
    <title>Kokle String Picker</title>
    <options customize="never" require-scripts="false" hostArchitectures="arm64,x86_64"/>
    <domains enable_anywhere="false" enable_currentUserHome="false" enable_localSystem="true"/>
    <choices-outline>
        <line choice="default"/>
    </choices-outline>
    <choice id="default" title="Kokle String Picker">
        <pkg-ref id="lv.kokle.strings"/>
    </choice>
    <pkg-ref id="lv.kokle.strings" version="1.0" onConclusion="none">KokleStrings.pkg</pkg-ref>
</installer-gui-script>
EOF

out="$root/dist"
mkdir -p "$out"
productbuild --distribution "$dist" --package-path "$stage" "$out/KokleStringPicker.pkg"
rm -rf "$stage"
echo "Built $out/KokleStringPicker.pkg"
