#!/usr/bin/env bash
set -euo pipefail

RESULTS_DIR="results/raw"
mkdir -p "$RESULTS_DIR"

echo "=== Build Time Benchmark ==="

# Cold build - Stack A (5 runs, clear cache before each)
echo "Running cold build - Stack A..."
hyperfine \
  --runs 5 \
  --prepare 'rm -rf packages/stack-a/dist packages/stack-a/node_modules/.vite' \
  --export-json "$RESULTS_DIR/build-cold-a.json" \
  'pnpm --filter stack-a build'

# Cold build - Stack B
echo "Running cold build - Stack B..."
hyperfine \
  --runs 5 \
  --prepare 'rm -rf packages/stack-b/dist packages/stack-b/node_modules/.vite' \
  --export-json "$RESULTS_DIR/build-cold-b.json" \
  'pnpm --filter stack-b build'

# Warm build - Stack A (5 runs, no cache clear)
echo "Running warm build - Stack A..."
hyperfine \
  --runs 5 \
  --export-json "$RESULTS_DIR/build-warm-a.json" \
  'pnpm --filter stack-a build'

# Warm build - Stack B
echo "Running warm build - Stack B..."
hyperfine \
  --runs 5 \
  --export-json "$RESULTS_DIR/build-warm-b.json" \
  'pnpm --filter stack-b build'

echo "Build benchmark complete. Results in $RESULTS_DIR/"
