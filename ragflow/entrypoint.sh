#!/usr/bin/env bash

set -e
umask 077

cd /ragflow

echo "Start RAGFlow $@, version: $(cat /ragflow/VERSION)"

render_service_conf() {
    local -A input_env=()
    local entry name
    while IFS= read -r -d '' entry; do
        name="${entry%%=*}"
        if [[ -n "$name" ]]; then
            input_env["$name"]="${entry#*=}"
        fi
    done

    # Expand environment placeholders without reinterpreting the YAML around them.
    local pattern='[$][{]([a-zA-Z_][a-zA-Z0-9_]*)(:-([^}]*))?[}]|[$]([a-zA-Z_][a-zA-Z0-9_]*)'
    local line rendered placeholder varname value
    while IFS= read -r line || [[ -n "$line" ]]; do
        rendered=""
        while [[ "$line" =~ $pattern ]]; do
            placeholder="${BASH_REMATCH[0]}"
            varname="${BASH_REMATCH[1]:-${BASH_REMATCH[4]}}"
            value="${input_env[$varname]}"
            rendered+="${line%%"$placeholder"*}${value:-${BASH_REMATCH[3]}}"
            line="${line#*"$placeholder"}"
        done
        printf '%s%s\n' "$rendered" "$line"
    done < "$1"
}

# Railway can start the seven services concurrently.
for key in MYSQL_PASSWORD MINIO_PASSWORD REDIS_PASSWORD CLICKHOUSE_PASSWORD ADMIN_DEFAULT_PASSWORD RAGFLOW_SECRET_KEY RAGFLOW_CONNECTOR_KEY; do
    [[ -n "${!key:-}" ]] || { echo "Missing $key" >&2; exit 1; }
done
deadline=$((SECONDS + 300))
for endpoint in "$MYSQL_HOST:3306" "$MINIO_HOST:9000" "$KVROCKS_HOST:6379" "$NATS_HOST:4222" "$CLICKHOUSE_HOST:9000" "$INFINITY_HOST:23817"; do
    host=${endpoint%:*}
    port=${endpoint##*:}
    until timeout 2 bash -c 'exec 3<>"/dev/tcp/$1/$2"' _ "$host" "$port" 2>/dev/null; do
        (( SECONDS < deadline )) || { echo "Timeout waiting for $host:$port" >&2; exit 1; }
        sleep 2
    done
done

# Capture the environment before the renderer creates any temporary variables.
rm -f conf/service_conf.yaml
render_service_conf conf/service_conf.yaml.template < <(command env -0) > conf/service_conf.yaml

if [ "$#" -eq 0 ]; then
    echo "Starting nginx..."
    /usr/sbin/nginx -c /etc/nginx/nginx.conf
fi

export LD_LIBRARY_PATH="/usr/lib/x86_64-linux-gnu/"
exec bin/ragflow_server "$@"
