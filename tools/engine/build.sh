#!/usr/bin/env bash
# Rebuilds vendor/mespeak.js from the npm packages and applies RunBarbra's patches.
# Needs Node.js, npm and Python 3. Check the result with: ../../tests/run.sh --all
set -euo pipefail
cd "$(dirname "$0")"
npm install --no-audit --no-fund
npx esbuild entry.js --bundle --format=iife --platform=browser --outfile=mespeak.bundle.js
python3 patch.py mespeak.bundle.js ../../vendor/mespeak.js
rm mespeak.bundle.js
