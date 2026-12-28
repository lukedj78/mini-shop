#!/bin/bash
# Starts a new shop with an empty database on port 3300 and waits until its pages are usable.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
PORT="${VERIFY_PORT:-3300}"
if curl -s -o /dev/null "http://localhost:$PORT/"; then echo "Port $PORT is taken by something this run did not start." >&2; exit 1; fi
mkdir -p .verification
DATA=$(mktemp -d "${TMPDIR:-/tmp}/verify-mini-shop-XXXXXX")
export PORT DATABASE_FILE="$DATA/shop.db" EVE_TELEMETRY_DISABLED=1
# `setsid` makes a group of its own, so stop.sh stops the assistant's process too.
setsid pnpm dev --port "$PORT" > .verification/server.log 2>&1 &
echo "{\"pid\": $!, \"port\": $PORT, \"data\": \"$DATA\", \"commit\": \"$(git rev-parse HEAD)\"}" > .verification/run.json
for _ in $(seq 60); do
  if curl -s "http://localhost:$PORT/" | grep -q 'Aggiungi Trottola'; then echo "Ready: http://localhost:$PORT"; exit 0; fi
  sleep 1
done
echo "Not ready after a minute. The end of .verification/server.log:" >&2
tail -20 .verification/server.log >&2
exit 1
