#!/bin/bash
set -euo pipefail
root="$(cd "$(dirname "$0")/www" && pwd)"
cd "$root"
echo "Open this address on the iPhone, iPad, or Galaxy Note10+:"
ipconfig getifaddr en0 2>/dev/null || true
echo "http://127.0.0.1:8765/"
python3 -m http.server 8765
