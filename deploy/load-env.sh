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
