#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir hosting-output
mkdir hosting-output/public
cp -R assets src index.html spo02.html manifest.json sw.js offline.html hosting-output/public/
cd hosting-output
test -s public/assets/styles/layout.css
test -s public/src/core/config.js
test -s public/src/brands/medical/data.js
for file in public/src/core/*.js public/src/core/*.mjs public/src/brands/medical/data.js; do
  node --input-type=module --check < "$file"
done
printf '%s\n' '{"hosting":{"public":"public","ignore":["**/.*","**/node_modules/**"]}}' > firebase.json
