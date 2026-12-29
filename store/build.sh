#!/bin/sh
# Chrome Web Store에 올릴 ZIP을 만든다
set -e
cd "$(dirname "$0")/.."
version=$(sed -n 's/.*"version": "\(.*\)".*/\1/p' extension/manifest.json)
out="$PWD/dist/recent-tab-switcher-$version.zip"
mkdir -p dist
rm -f "$out"
cd extension
zip -qrX "$out" . -x '*.DS_Store'
echo "$out"
