#!/bin/bash
# deploy.sh — pull, build, and reload via pm2
#
# Usage:
#   ./deploy.sh
#
# Assumes:
#   - nvm is installed at ~/.nvm
#   - pm2 is installed globally
#   - .env exists in the repo root
#   - APP_NAME matches the pm2 process name

set -e

APP_NAME="feeder"           # pm2 process name — change to match your app
BRANCH="main"               # branch to deploy from
ENTRY="dist/index.js"       # compiled entry point

export NVM_DIR=~/.nvm
source ~/.nvm/nvm.sh

echo "==> pulling latest code"
git pull origin "$BRANCH"

. ./.env

echo "==> installing dependencies"
npm ci --no-progress

echo "==> building"
rm -rf dist
npm run build

echo "==> reloading pm2"
pm2 reload "$APP_NAME" --update-env || pm2 start "$ENTRY" --name "$APP_NAME"
pm2 save

echo "==> done"
