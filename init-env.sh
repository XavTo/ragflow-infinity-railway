#!/bin/sh
set -eu
cd "$(dirname "$0")"
umask 077
if [ -e .env ]; then
  echo ".env already exists" >&2
  exit 1
fi
temp_file=$(mktemp .env.XXXXXX)
trap 'rm -f -- "$temp_file"' EXIT
(
 set -e
 for key in SQL ROOT S3 KV CH SIGN ADMIN; do
   value=$(openssl rand -hex 32)
   printf '%s=%s\n' "$key" "$value"
 done
 value=$(openssl rand -base64 32)
 printf 'CONNECTOR=%s\n' "$value"
) > "$temp_file"
ln -- "$temp_file" .env
