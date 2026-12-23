#!/usr/bin/env bash

# Safely load KEY=VALUE pairs from a dotenv file into exported shell variables
# without executing shell syntax (&, $, ;, *, quotes, CRLF, etc.).
load_env_file() {
  local env_file="$1"
  local line key val

  if [[ ! -f "${env_file}" ]]; then
    echo "[env] Error: Environment file not found at ${env_file}" >&2
    return 1
  fi

  while IFS= read -r line || [[ -n "${line}" ]]; do
    line="${line%$'\r'}"
    line="${line#"${line%%[![:space:]]*}"}"

    [[ -z "${line}" || "${line}" == \#* ]] && continue
    [[ "${line}" != *=* ]] && continue

    key="${line%%=*}"
    val="${line#*=}"

    key="${key#export }"
    key="${key#"${key%%[![:space:]]*}"}"
    key="${key%"${key##*[![:space:]]}"}"

    [[ ! "${key}" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] && continue

    val="${val#"${val%%[![:space:]]*}"}"
    val="${val%"${val##*[![:space:]]}"}"

    if [[ "${#val}" -ge 2 ]]; then
      if [[ "${val:0:1}" == '"' && "${val: -1}" == '"' ]]; then
        val="${val:1:${#val}-2}"
      elif [[ "${val:0:1}" == "'" && "${val: -1}" == "'" ]]; then
        val="${val:1:${#val}-2}"
      fi
    fi

    printf -v "${key}" '%s' "${val}"
    export "${key}"
  done < "${env_file}"
}

# Allow Docker bridge subnets (RFC1918 private ranges) to reach the host webhook listener
# without opening the webhook port to the public internet.
ensure_webhook_firewall_rule() {
  local webhook_port="${1:-9000}"
  if [[ "$(id -u)" -ne 0 ]] || ! command -v ufw >/dev/null 2>&1; then
    return 0
  fi

  local subnet
  for subnet in 172.16.0.0/12 10.0.0.0/8 192.168.0.0/16; do
    ufw allow from "${subnet}" to any port "${webhook_port}" proto tcp comment "Portfolio Docker->Webhook" >/dev/null 2>&1 || true
  done
}

# Re-render bind-mounted Nginx templates and reload safely even when the Nginx image wasn't rebuilt.
refresh_nginx_proxy() {
  local env_file="$1"
  if docker compose --env-file "${env_file}" ps --services --filter "status=running" | grep -qx "nginx"; then
    docker compose --env-file "${env_file}" exec -T nginx /bin/sh /entrypoint.sh --render-only
    docker compose --env-file "${env_file}" exec -T nginx nginx -s reload
  fi
}
