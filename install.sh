#!/usr/bin/env bash
# Ilias1988 fork, 2026-12-25. Builds the checked-out source only.
set -euo pipefail
cd "$(dirname "$0")"
command -v docker >/dev/null && docker compose version >/dev/null || {
  echo 'Install Docker and Docker Compose from https://docs.docker.com/engine/install/ first.' >&2
  exit 1
}
if [ ! -f .env ]; then
  umask 077
  cp .env.example .env
  echo 'Created .env. Set a unique POSTGRES_PASSWORD, then run this script again.'
  exit 0
fi
if grep -q '^POSTGRES_PASSWORD=change-me-please$' .env; then
  echo 'Replace the example database password in .env before starting.' >&2
  exit 1
fi
docker compose up --build -d
echo 'Open http://localhost:8787. Read the one-time setup secret with:'
echo 'docker compose exec artex cat /app/auth/.artex-setup-token'
