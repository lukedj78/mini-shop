#!/bin/bash
# Says whether the running shop is the one launch.sh started, still on the same commit. Changes nothing.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
[ -f .verification/run.json ] || { echo "No run: use launch.sh first." >&2; exit 1; }
read -r PID PORT DATA COMMIT < <(node -p "const r = JSON.parse(fs.readFileSync('.verification/run.json')); [r.pid, r.port, r.data, r.commit].join(' ')")
kill -0 "$PID" 2>/dev/null || { echo "The process $PID is gone." >&2; exit 1; }
[ "$COMMIT" = "$(git rev-parse HEAD)" ] || { echo "The commit moved since the launch: stop and launch again." >&2; exit 1; }
[ -f "$DATA/shop.db" ] || { echo "No database in $DATA." >&2; exit 1; }
curl -s "http://localhost:$PORT/" | grep -q 'Aggiungi Trottola' || { echo "The catalogue does not answer on port $PORT." >&2; exit 1; }
curl -sf "http://localhost:$PORT/eve/v1/health" > /dev/null || { echo "The assistant's process does not answer." >&2; exit 1; }
echo "Healthy: process $PID, port $PORT, database $DATA/shop.db"
