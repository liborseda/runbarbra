#!/usr/bin/env bash
# Runs the RunBarbra checks against a local stand-in for GitHub Pages.
# First time: npm install && npx playwright install chromium
set -euo pipefail
cd "$(dirname "$0")"
node srv.js & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
echo "== Syntax: no JavaScript newer than ES2018 (iOS 12/13)"
node -e "const a=require('acorn'),fs=require('fs');const h=fs.readFileSync('../index.html','utf8');for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))a.parse(m[1],{ecmaVersion:2018});const f=fs.readFileSync('../404.html','utf8');for(const m of f.matchAll(/<script>([\s\S]*?)<\/script>/g))a.parse(m[1],{ecmaVersion:5});console.log('ok')"
echo "== Regression suite"
node suite.js
echo "== Names are spoken in lower case"
node speech-case.js
if [ "${1:-}" = "--all" ]; then
  echo "== Speech engine: patched vs original, 3,000 renders (a few minutes)"
  node engine.js
  echo "== Layout on common screen sizes"
  node layout.js
fi
