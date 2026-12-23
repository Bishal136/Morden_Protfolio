#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
ENV_FILE="${REPO_DIR}/server/.env"
LOCK_DIR="/tmp/portfolio-deploy.lockdir"

cleanup() {
  rmdir "${LOCK_DIR}" 2>/dev/null || true
}

if ! mkdir "${LOCK_DIR}" 2>/dev/null; then
  echo "[deploy] Another deployment is already running."
  exit 0
fi
trap cleanup EXIT

cd "${REPO_DIR}"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "[deploy] Error: ${ENV_FILE} not found. Copy server/.env.example to server/.env first."
  exit 1
fi

# shellcheck source=deploy/load-env.sh
source "${SCRIPT_DIR}/load-env.sh"
load_env_file "${ENV_FILE}"

DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"

ensure_webhook_firewall_rule "${WEBHOOK_PORT:-9000}"

# Ensure persistent host folders exist with container `node` UID 1000 ownership
mkdir -p \
  "${REPO_DIR}/server/uploads/images" \
  "${REPO_DIR}/server/uploads/videos" \
  "${REPO_DIR}/certbot/conf" \
  "${REPO_DIR}/certbot/www"

if [[ "$(id -u)" -eq 0 ]]; then
  chown -R 1000:1000 "${REPO_DIR}/server/uploads"
fi

echo "[deploy] Updating git branch '${DEPLOY_BRANCH}'..."
GIT_TERMINAL_PROMPT=0 git fetch origin "${DEPLOY_BRANCH}"
GIT_TERMINAL_PROMPT=0 git pull --ff-only origin "${DEPLOY_BRANCH}"

echo "[deploy] Building and restarting containers using server/.env..."
docker compose --env-file "${ENV_FILE}" up -d --build --remove-orphans

# Refresh Nginx rendered templates in case DOMAIN or routes changed
if docker compose --env-file "${ENV_FILE}" ps --services --filter "status=running" | grep -qx "nginx"; then
  docker compose --env-file "${ENV_FILE}" exec -T nginx /bin/sh /entrypoint.sh --render-only
  docker compose --env-file "${ENV_FILE}" exec -T nginx nginx -s reload
fi

echo "[deploy] Pruning dangling Docker images..."
docker image prune -f >/dev/null 2>&1 || true

echo "[deploy] Deployment complete at $(date -u +"%Y-%m-%dT%H:%M:%SZ")."
