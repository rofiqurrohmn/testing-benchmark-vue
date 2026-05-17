#!/usr/bin/env bash
set -euo pipefail

RESULTS_DIR="results/raw"
mkdir -p "$RESULTS_DIR"

echo "=== Bundle Size Benchmark ==="

# Build both stacks first
pnpm --filter stack-a build
pnpm --filter stack-b build

analyze_bundle() {
  local DIST=$1
  local NAME=$2

  local JS_RAW=$(find "$DIST" -name "*.js" -exec cat {} + | wc -c)
  local JS_GZIP=$(find "$DIST" -name "*.js" -exec cat {} + | gzip -c -9 | wc -c)
  local JS_BROTLI=$(find "$DIST" -name "*.js" -exec cat {} + | brotli -c -q 11 | wc -c)
  local CSS_RAW=$(find "$DIST" -name "*.css" -exec cat {} + | wc -c)
  local CSS_GZIP=$(find "$DIST" -name "*.css" -exec cat {} + | gzip -c -9 | wc -c)
  local CHUNKS=$(find "$DIST" -name "*.js" | wc -l)
  local LARGEST=$(find "$DIST" -name "*.js" -exec wc -c {} \; | sort -rn | head -1 | awk '{print $1}')
  local TOTAL_FILES=$(find "$DIST" -type f | wc -l)

  echo "{\"name\":\"$NAME\",\"js_raw\":$JS_RAW,\"js_gzip\":$JS_GZIP,\"js_brotli\":$JS_BROTLI,\"css_raw\":$CSS_RAW,\"css_gzip\":$CSS_GZIP,\"chunks\":$CHUNKS,\"largest_chunk\":$LARGEST,\"total_files\":$TOTAL_FILES}"
}

STACK_A_DIST="packages/stack-a/dist/assets"
STACK_B_DIST="packages/stack-b/dist/spa/assets"

RESULT_A=$(analyze_bundle "$STACK_A_DIST" "stack-a")
RESULT_B=$(analyze_bundle "$STACK_B_DIST" "stack-b")

echo "[$RESULT_A,$RESULT_B]" | jq '.' > "$RESULTS_DIR/bundle-size.json"

echo "Bundle analysis complete. Results in $RESULTS_DIR/bundle-size.json"
