#!/bin/bash
# Kam BI: build the iPhone app and upload it to App Store Connect.
# Run from Terminal:  bash ~/Documents/"Kam BI"/"1 Edit the app (iPhone)"/upload-to-app-store.sh
set -e
TEAM_ID="837HU3U49W"
DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"
cd ios/App
BUILD="$(date +%Y%m%d%H%M)"
OUT="$DIR/../2 Builds sent to Apple/$BUILD"
mkdir -p "$OUT"
cat > "$OUT/ExportOptions.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>upload</string>
  <key>teamID</key><string>$TEAM_ID</string>
  <key>signingStyle</key><string>automatic</string>
  <key>manageAppVersionAndBuildNumber</key><false/>
  <key>uploadSymbols</key><true/>
</dict></plist>
PLIST
echo "1/2 Building Kam BI (build $BUILD)… this takes a few minutes."
xcodebuild -project "App.xcodeproj" -scheme "App" -configuration Release \
  -destination 'generic/platform=iOS' -archivePath "$OUT/Kam BI.xcarchive" \
  DEVELOPMENT_TEAM="$TEAM_ID" CODE_SIGN_STYLE=Automatic CURRENT_PROJECT_VERSION="$BUILD" \
  -allowProvisioningUpdates archive -quiet
echo "2/2 Uploading to App Store Connect…"
xcodebuild -exportArchive -archivePath "$OUT/Kam BI.xcarchive" \
  -exportOptionsPlist "$OUT/ExportOptions.plist" -exportPath "$OUT/export" \
  -allowProvisioningUpdates
echo ""
echo "Done. Kam BI build $BUILD was uploaded. Apple will email you when it has finished processing (about 10-30 minutes)."
