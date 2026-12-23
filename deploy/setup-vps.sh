#!/usr/bin/env bash
set -euo pipefail

if [[ "$(id -u)" -ne 0 ]]; then
  echo "[setup] Run this script with sudo: sudo ./deploy/setup-vps.sh"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
ENV_FILE="${REPO_DIR}/server/.env"

cd "${REPO_DIR}"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "[setup] Error: ${ENV_FILE} is missing. Run: cp server/.env.example server/.env and fill your secrets first."
  exit 1
fi

for cmd in docker node git; do
  if ! command -v "${cmd}" >/dev/null 2>&1; then
    echo "[setup] Error: Required command '${cmd}' is not installed on this VPS."
    exit 1
  fi
done

if ! docker compose version >/dev/null 2>&1; then
  echo "[setup] Error: Docker Compose v2 plugin ('docker compose') is not available."
  exit 1
fi

# shellcheck source=deploy/load-env.sh
source "${SCRIPT_DIR}/load-env.sh"
load_env_file "${ENV_FILE}"

if [[ -z "${MONGO_URI:-}" ]]; then
  echo "[setup] Error: MONGO_URI is missing or empty in server/.env."
  exit 1
fi

if [[ "${MONGO_URI}" == *"<username>"* || "${MONGO_URI}" == *"<password>"* || "${MONGO_URI}" == *"<cluster>"* ]]; then
  echo "[setup] Error: Replace placeholder MONGO_URI in server/.env with your real MongoDB connection URI."
  exit 1
fi

if [[ "${GITHUB_WEBHOOK_SECRET:-}" == replace_with_* || -z "${GITHUB_WEBHOOK_SECRET:-}" ]]; then
  echo "[setup] Error: Set a strong GITHUB_WEBHOOK_SECRET in server/.env before starting the webhook daemon."
  exit 1
fi

chmod +x "${REPO_DIR}/deploy/deploy.sh" "${REPO_DIR}/deploy/init-ssl.sh" "${REPO_DIR}/nginx/entrypoint.sh"

echo "[setup] Preparing persistent directories..."
mkdir -p \
  "${REPO_DIR}/server/uploads/images" \
  "${REPO_DIR}/server/uploads/videos" \
  "${REPO_DIR}/certbot/conf" \
  "${REPO_DIR}/certbot/www"
chown -R 1000:1000 "${REPO_DIR}/server/uploads"

if command -v ufw >/dev/null 2>&1; then
  echo "[setup] Configuring UFW firewall (allowing SSH, HTTP 80, HTTPS 443, private Docker webhook)..."
  ufw allow OpenSSH >/dev/null 2>&1 || ufw allow 22/tcp >/dev/null 2>&1
  ufw allow 80/tcp >/dev/null 2>&1
  ufw allow 443/tcp >/dev/null 2>&1
  ensure_webhook_firewall_rule "${WEBHOOK_PORT:-9000}"
  if ufw status | grep -qi "inactive"; then
    echo "[setup] Note: UFW is installed but inactive. Review rules and enable manually with: sudo ufw enable"
  fi
fi

NODE_BIN="$(command -v node)"
SERVICE_FILE="/etc/systemd/system/portfolio-webhook.service"

echo "[setup] Installing systemd unit ${SERVICE_FILE}..."
cat > "${SERVICE_FILE}" <<EOF
[Unit]
Description=Modern Portfolio GitHub Auto-Deploy Webhook Listener
After=network.target docker.service
Requires=docker.service

[Service]
Type=simple
WorkingDirectory=${REPO_DIR}
Environment=ENV_FILE=${ENV_FILE}
ExecStart=${NODE_BIN} ${REPO_DIR}/deploy/webhook-server.js
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable portfolio-webhook.service
systemctl restart portfolio-webhook.service

CRON_FILE="/etc/cron.d/portfolio-certbot-renew"
echo "[setup] Configuring automatic Let's Encrypt renewal cron (${CRON_FILE})..."
cat > "${CRON_FILE}" <<EOF
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin
15 3 * * * root cd ${REPO_DIR} && docker compose --env-file ${ENV_FILE} --profile ssl run --rm certbot renew --quiet && docker compose --env-file ${ENV_FILE} exec -T nginx nginx -s reload >/dev/null 2>&1
EOF
chmod 644 "${CRON_FILE}"

echo "[setup] Starting initial Docker Compose stack using server/.env..."
docker compose --env-file "${ENV_FILE}" up -d --build
refresh_nginx_proxy "${ENV_FILE}"

echo ""
echo "[setup] Complete!"
echo "  - Webhook daemon status: systemctl status portfolio-webhook"
echo "  - Webhook URL for GitHub: https://${DOMAIN:-yourdomain.com}/hooks/deploy"
echo "  - Next (once DNS A-record points here): ./deploy/init-ssl.sh"
