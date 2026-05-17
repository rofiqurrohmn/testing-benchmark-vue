#!/usr/bin/env bash
set -euo pipefail

RESULTS_DIR="results/raw"
mkdir -p "$RESULTS_DIR"

echo "=== HMR Benchmark ==="

measure_hmr() {
  local STACK=$1
  local PORT=$2
  local FILE=$3
  local FILTER=$4

  # Start dev server in background, capture log
  pnpm --filter "$STACK" dev > /tmp/hmr-${STACK}.log 2>&1 &
  local PID=$!
  sleep 8  # Wait for server ready

  local RESULTS=()
  for i in $(seq 1 10); do
    # Inject a change (append a comment)
    echo "<!-- hmr-test-$i -->" >> "$FILE"
    sleep 2

    # Extract HMR timing from log (last line matching pattern)
    local TIME=$(grep -oP "$FILTER" /tmp/hmr-${STACK}.log | tail -1)
    RESULTS+=("$TIME")

    # Revert change
    sed -i '$ d' "$FILE"
    sleep 1
  done

  kill $PID 2>/dev/null || true

  # Output results
  echo "${RESULTS[@]}"
}

# Stack A
echo "Measuring HMR - Stack A..."
TIMES_A=$(measure_hmr "stack-a" 5173 "packages/stack-a/src/pages/DashboardPage.vue" '\d+ms')

# Stack B
echo "Measuring HMR - Stack B..."
TIMES_B=$(measure_hmr "stack-b" 9000 "packages/stack-b/src/pages/DashboardPage.vue" '\d+ms')

echo "{\"stack_a_hmr_ms\": \"$TIMES_A\", \"stack_b_hmr_ms\": \"$TIMES_B\"}" > "$RESULTS_DIR/hmr-results.json"

echo "HMR benchmark complete."
