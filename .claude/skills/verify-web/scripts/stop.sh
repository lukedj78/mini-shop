#!/bin/bash
# Stops what launch.sh started and removes its database. The evidence stays.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
[ -f .verification/run.json ] || { echo "Nothing to stop."; exit 0; }
read -r PID DATA < <(node -p "const r = JSON.parse(fs.readFileSync('.verification/run.json')); [r.pid, r.data].join(' ')")
kill -- "-$PID" 2>/dev/null || true
case "$DATA" in */verify-mini-shop-*) rm -rf "$DATA" ;; esac
rm .verification/run.json
echo "Stopped."
