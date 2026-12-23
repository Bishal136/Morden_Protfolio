#!/bin/sh
set -eu

DOMAIN="${DOMAIN:-localhost}"
WEBHOOK_PORT="${WEBHOOK_PORT:-9000}"
UPLOAD_MAX_BODY_SIZE="${UPLOAD_MAX_BODY_SIZE:-150m}"
export DOMAIN WEBHOOK_PORT UPLOAD_MAX_BODY_SIZE

CERT_FILE="/etc/letsencrypt/live/${DOMAIN}/fullchain.pem"
KEY_FILE="/etc/letsencrypt/live/${DOMAIN}/privkey.pem"

mkdir -p /etc/nginx/snippets /etc/nginx/conf.d

# Render shared reverse-proxy and static upload locations once
envsubst '${WEBHOOK_PORT} ${UPLOAD_MAX_BODY_SIZE}' \
  < /etc/nginx/portfolio-templates/locations.conf.template \
  > /etc/nginx/snippets/portfolio-locations.conf

if [ "${DOMAIN}" != "localhost" ] \
  && [ "${DOMAIN}" != "yourdomain.com" ] \
  && [ "${DOMAIN}" != "_" ] \
  && [ -f "${CERT_FILE}" ] \
  && [ -f "${KEY_FILE}" ]; then
  TEMPLATE="/etc/nginx/portfolio-templates/https.conf.template"
  echo "[nginx] TLS certificate found for ${DOMAIN}; activating HTTPS configuration."
else
  TEMPLATE="/etc/nginx/portfolio-templates/http.conf.template"
  echo "[nginx] Serving HTTP + ACME mode for ${DOMAIN} (run ./deploy/init-ssl.sh when DNS is ready)."
fi

envsubst '${DOMAIN} ${WEBHOOK_PORT} ${UPLOAD_MAX_BODY_SIZE}' \
  < "${TEMPLATE}" \
  > /etc/nginx/conf.d/default.conf

nginx -t

if [ "${1:-}" = "--render-only" ]; then
  exit 0
fi

exec nginx -g "daemon off;"
