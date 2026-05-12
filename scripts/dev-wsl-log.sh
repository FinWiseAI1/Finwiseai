#!/usr/bin/env bash
cd "$(dirname "$0")/.." || exit 1

if command -v script >/dev/null 2>&1; then
  exec script -q -e -c "next dev --webpack" /dev/null
fi

mkdir -p .next
LOG=".next/dev-server.log"
: >"$LOG"
echo "Log: $PWD/$LOG"
nohup next dev --webpack >>"$LOG" 2>&1 </dev/null &
NP=$!
tail -f "$LOG" &
TP=$!
wait "$NP"
kill "$TP" 2>/dev/null || true
