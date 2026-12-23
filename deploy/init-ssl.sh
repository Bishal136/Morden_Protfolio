#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
ENV_FILE="${REPO_DIR}/server/.env"

cd "${REPO_DIR}"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "[ssl] Error: ${ENV_FILE} not found."
  exit 1
fi

# shellcheck source=deploy/load-env.sh
source "${SCRIPT_DIR}/load-env.sh"
load_env_file "${ENV_FILE}"

DOMAIN="${DOMAIN:-}"
CERTBOT_EMAIL="${CERTBOT_EMAIL:-}"

if [[ -z "${DOMAIN}" || "${DOMAIN}" == "localhost" || "${DOMAIN}" == "yourdomain.com" ]]; then
  echo "[ssl] Error: Set a real public DOMAIN in server/.env before running init-ssl.sh."
  exit 1
fi

if [[ -z "${CERTBOT_EMAIL}" || "${CERTBOT_EMAIL}" == "you@yourdomain.com" ]]; then
  echo "[ssl] Error: Set a valid CERTBOT_EMAIL in server/.env before running init-ssl.sh."
  exit 1
fi

mkdir -p "${REPO_DIR}/certbot/conf" "${REPO_DIR}/certbot/www"

echo "[ssl] Ensuring client and nginx containers are running in HTTP mode..."
docker compose --env-file "${ENV_FILE}" up -d nginx

DOMAIN_ARGS=(-d "${DOMAIN}")
if [[ "${DOMAIN}" != www.* ]]; then
  if [[ "${CERTBOT_INCLUDE_WWW:-false}" == "true" ]] || getent hosts "www.${DOMAIN}" >/dev/null 2>&1; then
    echo "[ssl] Including www.${DOMAIN} in certificate request."
    DOMAIN_ARGS+=(-d "www.${DOMAIN}")
  else
    echo "[ssl] Skipping www.${DOMAIN} (DNS A record not detected; set CERTBOT_INCLUDE_WWW=true to force)."
  fi
fi

STAGING_FLAG=()
if [[ "${CERTBOT_STAGING:-0}" == "1" ]]; then
  STAGING_FLAG+=(--staging)
  echo "[ssl] Using Let's Encrypt STAGING environment."
fi

echo "[ssl] Requesting Let's Encrypt certificate for ${DOMAIN}..."
docker compose --env-file "${ENV_FILE}" --profile ssl run --rm certbot certonly \
  --webroot \
  -w /var/www/certbot \
  --email "${CERTBOT_EMAIL}" \
  --agree-tos \
  --no-eff-email \
  --keep-until-expiring \
  "${STAGING_FLAG[@]}" \
  "${DOMAIN_ARGS[@]}"

echo "[ssl] Activating HTTPS + HSTS configuration in Nginx..."
docker compose --env-file "${ENV_FILE}" exec -T nginx /bin/sh /entrypoint.sh --render-only
docker compose --env-file "${ENV_FILE}" exec -T nginx nginx -s reload

echo "[ssl] HTTPS is now live at https://${DOMAIN}!"
