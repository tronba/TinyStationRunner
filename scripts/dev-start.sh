#!/usr/bin/env bash
set -euo pipefail

if [[ ! -f apps/server/.env && -f apps/server/.env.example ]]; then
  cp apps/server/.env.example apps/server/.env
fi

echo "Starting TinyStationRunner Phase 0 scaffold"
echo "Server: http://localhost:4000/api/health"
echo "Web:    http://localhost:5173"
echo

echo "Run these in separate terminals:"
echo "  npm run dev:server"
echo "  npm run dev:web"
