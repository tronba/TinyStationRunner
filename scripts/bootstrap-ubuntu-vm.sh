#!/usr/bin/env bash
set -euo pipefail

if [[ "${EUID}" -eq 0 ]]; then
  echo "Run this script as a normal user with sudo access, not as root."
  exit 1
fi

if ! command -v sudo >/dev/null 2>&1; then
  echo "sudo is required."
  exit 1
fi

echo "==> Updating apt metadata"
sudo apt-get update

echo "==> Installing base packages"
sudo apt-get install -y \
  ca-certificates \
  curl \
  ffmpeg \
  git \
  build-essential \
  python3 \
  python3-pip

if ! command -v node >/dev/null 2>&1; then
  echo "==> Installing Node.js 22"
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
else
  echo "==> Node.js already installed: $(node --version)"
fi

echo "==> Installing npm workspace dependencies"
npm install

echo "==> Ensuring server env file exists"
if [[ ! -f apps/server/.env && -f apps/server/.env.example ]]; then
  cp apps/server/.env.example apps/server/.env
fi

echo "==> Bootstrap complete"
echo "Next steps:"
echo "  npm run prisma:generate --workspace @tinystationrunner/server"
echo "  npm run dev:server"
echo "  npm run dev:web"
