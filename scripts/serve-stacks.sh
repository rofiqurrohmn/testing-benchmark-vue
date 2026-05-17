#!/usr/bin/env bash
set -euo pipefail

echo "Building both stacks..."
pnpm --filter stack-a build
pnpm --filter stack-b build

echo "Serving Stack A on :4001, Stack B on :4002"
npx http-server packages/stack-a/dist -p 4001 --silent &
npx http-server packages/stack-b/dist/spa -p 4002 --silent &

echo "Servers running. Press Ctrl+C to stop."
wait
