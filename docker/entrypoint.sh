#!/bin/sh
set -eu

APP_ENVIRONMENT=${APP_ENVIRONMENT:-}
API_BASE_URL=${API_BASE_URL:-}
NEST_API_BASE_URL=${NEST_API_BASE_URL:-}
PRIMEUI_LICENSE=${PRIMEUI_LICENSE:-}
WEB_ROOT=${WEB_ROOT:-/usr/share/nginx/html}

fail() {
  printf 'Container configuration error: %s\n' "$1" >&2
  exit 1
}

validate_url() {
  name=$1
  value=$2

  case "$value" in
    http://?*|https://?*) ;;
    *) fail "$name must be a non-empty HTTP(S) URL" ;;
  esac

  case "$value" in
    *[!A-Za-z0-9:/._~%-]*) fail "$name contains unsupported characters; percent-encode non-ASCII path data" ;;
  esac

  authority=${value#*://}
  case "$authority" in
    ''|/*|:*) fail "$name must include a host" ;;
  esac

  if [ "$APP_ENVIRONMENT" != 'dev' ]; then
    case "$value" in
      http://localhost|http://localhost/*|http://localhost:*|https://localhost|https://localhost/*|https://localhost:*|http://127.0.0.1|http://127.0.0.1/*|http://127.0.0.1:*|https://127.0.0.1|https://127.0.0.1/*|https://127.0.0.1:*|http://\[::1\]*|https://\[::1\]*)
        fail "$name cannot target a local host outside development"
        ;;
    esac
  fi
}

case "$APP_ENVIRONMENT" in
  preprod|prod) ;;
  *) fail 'APP_ENVIRONMENT must be preprod or prod' ;;
esac

validate_url 'API_BASE_URL' "$API_BASE_URL"

if [ -n "$NEST_API_BASE_URL" ]; then
  validate_url 'NEST_API_BASE_URL' "$NEST_API_BASE_URL"
fi

if [ -n "$PRIMEUI_LICENSE" ]; then
  case "$PRIMEUI_LICENSE" in
    *[!A-Za-z0-9._-]*) fail 'PRIMEUI_LICENSE contains unsupported characters' ;;
  esac

  [ "${#PRIMEUI_LICENSE}" -le 4096 ] || fail 'PRIMEUI_LICENSE exceeds 4096 characters'
fi

config_directory="$WEB_ROOT/config"
config_path="$config_directory/app-config.json"
temporary_config="$config_path.tmp.$$"

umask 022
mkdir -p "$config_directory" /tmp/client_temp /tmp/proxy_temp /tmp/fastcgi_temp /tmp/uwsgi_temp /tmp/scgi_temp
trap 'rm -f "$temporary_config"' EXIT HUP INT TERM

{
  printf '{\n  "environment": "%s",\n  "apiBaseUrl": "%s"' "$APP_ENVIRONMENT" "$API_BASE_URL"

  if [ -n "$NEST_API_BASE_URL" ]; then
    printf ',\n  "nestApiBaseUrl": "%s"' "$NEST_API_BASE_URL"
  fi

  if [ -n "$PRIMEUI_LICENSE" ]; then
    printf ',\n  "primeUiLicense": "%s"' "$PRIMEUI_LICENSE"
  fi

  printf '\n}\n'
} > "$temporary_config"

mv "$temporary_config" "$config_path"
trap - EXIT HUP INT TERM

exec "$@"