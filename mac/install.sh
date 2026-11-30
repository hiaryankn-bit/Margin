#!/bin/bash
# Builds Margin.app from source on this Mac and puts it in ~/Applications.
# Run:  curl -fsSL https://raw.githubusercontent.com/hiaryankn-bit/Margin/main/mac/install.sh | bash
set -euo pipefail
BASE="https://raw.githubusercontent.com/hiaryankn-bit/Margin/main/mac"
APP="$HOME/Applications/Margin.app"

if ! xcrun --find swiftc >/dev/null 2>&1; then
  echo "Margin needs Apple's free Command Line Tools to build. A window will open: click Install,"
  echo "wait for it to finish, then run this command again."
  xcode-select --install || true
  exit 1
fi

TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
echo "Downloading Margin…"
curl -fsSL "$BASE/Margin.swift" -o "$TMP/Margin.swift"
curl -fsSL "$BASE/icon.png" -o "$TMP/icon.png"

echo "Building (about a minute)…"
xcrun swiftc -O -target "$(uname -m)-apple-macos12.0" -o "$TMP/Margin" "$TMP/Margin.swift" -framework Cocoa -framework WebKit

if pgrep -xq Margin; then osascript -e 'quit app "Margin"' 2>/dev/null || true; sleep 1; fi
rm -rf "$APP"; mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp "$TMP/Margin" "$APP/Contents/MacOS/Margin"

ICON="$TMP/Margin.iconset"; mkdir -p "$ICON"
for s in 16 32 128 256 512; do
  sips -z $s $s "$TMP/icon.png" --out "$ICON/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) "$TMP/icon.png" --out "$ICON/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$ICON" -o "$APP/Contents/Resources/Margin.icns"

cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>Margin</string>
  <key>CFBundleDisplayName</key><string>Margin</string>
  <key>CFBundleIdentifier</key><string>io.github.hiaryankn-bit.margin</string>
  <key>CFBundleExecutable</key><string>Margin</string>
  <key>CFBundleIconFile</key><string>Margin</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>LSMinimumSystemVersion</key><string>12.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.education</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSMicrophoneUsageDescription</key><string>Margin uses the microphone for the voice tutor and lecture recording.</string>
  <key>NSCameraUsageDescription</key><string>Margin uses the camera only if you choose to photograph your work.</string>
</dict></plist>
PLIST

codesign --force --deep --sign - "$APP" >/dev/null 2>&1 || true
echo "Installed: $APP"
open "$APP"
