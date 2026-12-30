#!/bin/sh
set -e

cd "$(dirname "$0")/.."
mkdir -p build
rm -f build/omahue.zip
zip -qr build/omahue.zip manifest.json icons src LICENSE
echo "build/omahue.zip"
