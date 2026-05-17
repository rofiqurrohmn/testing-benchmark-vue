#!/usr/bin/env bash
set -euo pipefail

RESULTS_DIR="results/raw"
mkdir -p "$RESULTS_DIR"

echo "=== DX Metrics ==="

# node_modules size
NM_A=$(du -sb packages/stack-a/node_modules 2>/dev/null | cut -f1 || echo 0)
NM_B=$(du -sb packages/stack-b/node_modules 2>/dev/null | cut -f1 || echo 0)

# Package count
PKG_A=$(ls packages/stack-a/node_modules | wc -l)
PKG_B=$(ls packages/stack-b/node_modules | wc -l)

# Config file LOC
CONFIG_A=$(cat packages/stack-a/vite.config.ts packages/stack-a/tsconfig.json 2>/dev/null | wc -l)
CONFIG_B=$(cat packages/stack-b/quasar.config.ts packages/stack-b/tsconfig.json 2>/dev/null | wc -l)

# Source LOC (excluding node_modules)
SRC_A=$(find packages/stack-a/src -name "*.vue" -o -name "*.ts" | xargs wc -l | tail -1 | awk '{print $1}')
SRC_B=$(find packages/stack-b/src -name "*.vue" -o -name "*.ts" | xargs wc -l | tail -1 | awk '{print $1}')

# TypeScript errors
TS_ERR_A=$(cd packages/stack-a && npx tsc --noEmit 2>&1 | grep -c "error TS" || echo 0)
TS_ERR_B=$(cd packages/stack-b && npx tsc --noEmit 2>&1 | grep -c "error TS" || echo 0)

cat > "$RESULTS_DIR/dx-metrics.json" << EOF
{
  "stack_a": {
    "node_modules_bytes": $NM_A,
    "package_count": $PKG_A,
    "config_loc": $CONFIG_A,
    "source_loc": $SRC_A,
    "typescript_errors": $TS_ERR_A
  },
  "stack_b": {
    "node_modules_bytes": $NM_B,
    "package_count": $PKG_B,
    "config_loc": $CONFIG_B,
    "source_loc": $SRC_B,
    "typescript_errors": $TS_ERR_B
  }
}
EOF

echo "DX metrics complete."
