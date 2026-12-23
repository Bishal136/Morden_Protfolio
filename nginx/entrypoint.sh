#!/bin/sh
set -eu

DOMAIN="${DOMAIN:-localhost}"
WEBHOOK_PORT="${WEBHOOK_PORT:-9000}"
UPLOAD_MAX_BODY_SIZE="${UPLOAD_MAX_BODY_SIZE:-150m}"
WEBHOOK_HOST_IP="${WEBHOOK_HOST_IP:-}"
if [ -z "${WEBHOOK_HOST_IP}" ]; then
  WEBHOOK_HOST_IP="$(awk '$1 ~ /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/ && $0 ~ /(^|[[:space:]])host\.docker\.internal([[:space:]]|$)/ {print $1; exit}' /etc/hosts 2>/dev/null || true)"
fi
if [ -z "${WEBHOOK_HOST_IP}" ]; then
  WEBHOOK_HOST_IP="127.0.0.1"
fi
export DOMAIN WEBHOOK_PORT WEBHOOK_HOST_IP UPLOAD_MAX_BODY_SIZE

LE_CERT="/etc/letsencrypt/live/${DOMAIN}/fullchain.pem"
LE_KEY="/etc/letsencrypt/live/${DOMAIN}/privkey.pem"
FALLBACK_DIR="/etc/nginx/ssl-fallback/${DOMAIN}"
FALLBACK_CERT="${FALLBACK_DIR}/fullchain.pem"
FALLBACK_KEY="${FALLBACK_DIR}/privkey.pem"

mkdir -p /etc/nginx/snippets /etc/nginx/conf.d

# Render shared reverse-proxy and static upload locations
envsubst '${WEBHOOK_PORT} ${WEBHOOK_HOST_IP} ${UPLOAD_MAX_BODY_SIZE}' \
  < /etc/nginx/portfolio-templates/locations.conf.template \
  > /etc/nginx/snippets/portfolio-locations.conf

if [ "${DOMAIN}" = "localhost" ] \
  || [ "${DOMAIN}" = "yourdomain.com" ] \
  || [ "${DOMAIN}" = "_" ] \
  || [ -z "${DOMAIN}" ]; then
  TEMPLATE="/etc/nginx/portfolio-templates/http.conf.template"
  echo "[nginx] Serving HTTP-only mode for ${DOMAIN}."
elif [ -f "${LE_CERT}" ] && [ -f "${LE_KEY}" ]; then
  SSL_CERT_FILE="${LE_CERT}"
  SSL_KEY_FILE="${LE_KEY}"
  export SSL_CERT_FILE SSL_KEY_FILE
  envsubst '${SSL_CERT_FILE} ${SSL_KEY_FILE}' \
    < /etc/nginx/portfolio-templates/ssl-server.conf.template \
    > /etc/nginx/snippets/ssl-server.conf
  TEMPLATE="/etc/nginx/portfolio-templates/https.conf.template"
  echo "[nginx] Let's Encrypt certificate found for ${DOMAIN}; activating HTTPS + HSTS mode."
else
  mkdir -p "${FALLBACK_DIR}"
  if [ ! -f "${FALLBACK_CERT}" ] || [ ! -f "${FALLBACK_KEY}" ]; then
    echo "[nginx] Generating temporary fallback TLS certificate for ${DOMAIN} on port 443..."
    openssl req -x509 -nodes -newkey rsa:2048 -days 30 \
      -keyout "${FALLBACK_KEY}" \
      -out "${FALLBACK_CERT}" \
      -subj "/CN=${DOMAIN}" \
      -addext "subjectAltName=DNS:${DOMAIN},DNS:www.${DOMAIN}" >/dev/null 2>&1
  fi
  SSL_CERT_FILE="${FALLBACK_CERT}"
  SSL_KEY_FILE="${FALLBACK_KEY}"
  export SSL_CERT_FILE SSL_KEY_FILE
  envsubst '${SSL_CERT_FILE} ${SSL_KEY_FILE}' \
    < /etc/nginx/portfolio-templates/ssl-server.conf.template \
    > /etc/nginx/snippets/ssl-server.conf
  TEMPLATE="/etc/nginx/portfolio-templates/bootstrap-ssl.conf.template"
  echo "[nginx] Serving HTTP (80) + fallback HTTPS (443) for ${DOMAIN} (run ./deploy/init-ssl.sh for trusted Let's Encrypt TLS)."
fi

envsubst '${DOMAIN} ${WEBHOOK_PORT} ${UPLOAD_MAX_BODY_SIZE}' \
  < "${TEMPLATE}" \
  > /etc/nginx/conf.d/default.conf

nginx -t

if [ "${1:-}" = "--render-only" ]; then
  exit 0
fi

exec nginx -g "daemon off;"
