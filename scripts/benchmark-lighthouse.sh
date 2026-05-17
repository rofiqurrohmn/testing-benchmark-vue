#!/usr/bin/env bash
set -euo pipefail

RESULTS_DIR="results/raw"
mkdir -p "$RESULTS_DIR"

PORT_A=4001
PORT_B=4002

echo "=== Lighthouse Benchmark ==="

# Build both
pnpm --filter stack-a build
pnpm --filter stack-b build

# Serve production builds
npx http-server packages/stack-a/dist -p $PORT_A --silent &
PID_A=$!
npx http-server packages/stack-b/dist/spa -p $PORT_B --silent &
PID_B=$!

sleep 3  # Wait for servers

cleanup() {
  kill $PID_A $PID_B 2>/dev/null || true
}
trap cleanup EXIT

# Run 5 times per stack
for i in $(seq 1 5); do
  echo "Run $i/5 - Stack A..."
  npx lighthouse "http://localhost:$PORT_A" \
    --output json \
    --output-path "$RESULTS_DIR/lh-a-$i.json" \
    --chrome-flags="--headless=new --no-sandbox" \
    --only-categories=performance \
    --throttling.cpuSlowdownMultiplier=4 \
    --throttling-method=simulate \
    --quiet

  echo "Run $i/5 - Stack B..."
  npx lighthouse "http://localhost:$PORT_B" \
    --output json \
    --output-path "$RESULTS_DIR/lh-b-$i.json" \
    --chrome-flags="--headless=new --no-sandbox" \
    --only-categories=performance \
    --throttling.cpuSlowdownMultiplier=4 \
    --throttling-method=simulate \
    --quiet
done

echo "Lighthouse benchmark complete."
