#!/usr/bin/env bash
set -euo pipefail

IS_ROOT=0
if [ "$(id -u)" -eq 0 ]; then
  IS_ROOT=1
fi

APP_DIR="${AHUT_WS_DIR:-$HOME/ahut-campus-server}"
SERVICE_NAME="ahut-campus-ws"
PORT="${AHUT_WS_PORT:-5199}"
DOMAIN="${AHUT_SITE_DOMAIN:-zhuangweiping.cn}"

mkdir -p "$APP_DIR"
echo "[ahut-ws] Starting deployment (user=$(whoami), dir=${APP_DIR}, port=${PORT})"

# 1. Locate a Node.js >= 16 runtime, or install standalone Node 22 binary into APP_DIR.
find_node() {
  local candidates=()
  if command -v node >/dev/null 2>&1; then
    candidates+=("$(command -v node)")
  fi
  for p in \
    "${APP_DIR}/node-runtime/bin/node" \
    /www/server/nodejs/*/bin/node \
    /usr/local/bin/node \
    /usr/bin/node \
    "$HOME"/.nvm/versions/node/*/bin/node \
    /root/.nvm/versions/node/*/bin/node
  do
    [ -x "$p" ] && candidates+=("$p")
  done
  for bin in "${candidates[@]}"; do
    local major
    major="$("$bin" -p 'parseInt(process.versions.node.split(".")[0], 10)' 2>/dev/null || echo 0)"
    if [ "${major:-0}" -ge 16 ]; then
      echo "$bin"
      return 0
    fi
  done
  return 1
}

NODE_BIN="$(find_node || true)"
if [ -z "$NODE_BIN" ]; then
  echo "[ahut-ws] Node.js >= 16 not found, downloading standalone Node v22 runtime..."
  ARCH="$(uname -m)"
  case "$ARCH" in
    x86_64|amd64) NODE_ARCH="x64" ;;
    aarch64|arm64) NODE_ARCH="arm64" ;;
    *) echo "[ahut-ws] Unsupported arch: $ARCH"; exit 1 ;;
  esac
  NODE_VER="v22.14.0"
  TAR_NAME="node-${NODE_VER}-linux-${NODE_ARCH}.tar.xz"
  TMP_TAR="${APP_DIR}/${TAR_NAME}"
  rm -rf "${APP_DIR}/node-runtime" "$TMP_TAR"
  mkdir -p "${APP_DIR}/node-runtime"
  if ! curl -fsSL --connect-timeout 15 "https://npmmirror.com/mirrors/node/${NODE_VER}/${TAR_NAME}" -o "$TMP_TAR"; then
    curl -fsSL --connect-timeout 15 "https://nodejs.org/dist/${NODE_VER}/${TAR_NAME}" -o "$TMP_TAR"
  fi
  tar -xJf "$TMP_TAR" -C "${APP_DIR}/node-runtime" --strip-components=1
  rm -f "$TMP_TAR"
  NODE_BIN="${APP_DIR}/node-runtime/bin/node"
fi

echo "[ahut-ws] Using Node binary: ${NODE_BIN} ($("$NODE_BIN" -v))"

# 2. Start or restart the WebSocket server process.
if [ "$IS_ROOT" -eq 1 ] && command -v systemctl >/dev/null 2>&1 && [ -d /run/systemd/system ]; then
  cat > "/etc/systemd/system/${SERVICE_NAME}.service" <<EOF
[Unit]
Description=AHUT Campus 3D Multiplayer WebSocket Server
After=network.target

[Service]
Type=simple
WorkingDirectory=${APP_DIR}
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=${PORT}
ExecStart=${NODE_BIN} ${APP_DIR}/server.cjs
Restart=always
RestartSec=2
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
EOF
  systemctl daemon-reload
  systemctl enable "${SERVICE_NAME}" >/dev/null 2>&1 || true
  systemctl restart "${SERVICE_NAME}"
else
  # Stop any prior instance managed by this user and wait until port is actually freed.
  if [ -f "${APP_DIR}/server.pid" ]; then
    OLD_PID="$(cat "${APP_DIR}/server.pid" 2>/dev/null || true)"
    if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
      kill "$OLD_PID" 2>/dev/null || true
    fi
  fi
  pkill -f "${APP_DIR}/server.cjs" 2>/dev/null || true

  for i in $(seq 1 20); do
    if ! curl -fsS --connect-timeout 1 "http://127.0.0.1:${PORT}/ahut-ws/health" >/dev/null 2>&1; then
      break
    fi
    if [ "$i" -eq 10 ]; then
      pkill -9 -f "${APP_DIR}/server.cjs" 2>/dev/null || true
    fi
    sleep 0.3
  done

  if command -v pm2 >/dev/null 2>&1; then
    pm2 delete "${SERVICE_NAME}" >/dev/null 2>&1 || true
    NODE_ENV=production HOST=127.0.0.1 PORT="${PORT}" pm2 start "${APP_DIR}/server.cjs" \
      --name "${SERVICE_NAME}" --interpreter "${NODE_BIN}" >/dev/null
    pm2 save >/dev/null 2>&1 || true
  else
    # Redirect stdin/stdout/stderr completely so SSH exits immediately.
    if command -v setsid >/dev/null 2>&1; then
      setsid env NODE_ENV=production HOST=127.0.0.1 PORT="${PORT}" \
        "${NODE_BIN}" "${APP_DIR}/server.cjs" \
        </dev/null >>"${APP_DIR}/server.log" 2>&1 &
    else
      nohup env NODE_ENV=production HOST=127.0.0.1 PORT="${PORT}" \
        "${NODE_BIN}" "${APP_DIR}/server.cjs" \
        </dev/null >>"${APP_DIR}/server.log" 2>&1 &
    fi
    NEW_PID=$!
    echo "$NEW_PID" > "${APP_DIR}/server.pid"
  fi
fi

# 3. Verify local WebSocket server health and confirm new process stayed alive.
READY=0
for _ in $(seq 1 20); do
  if curl -fsS "http://127.0.0.1:${PORT}/ahut-ws/health" >/dev/null 2>&1; then
    if [ -z "${NEW_PID:-}" ] || kill -0 "$NEW_PID" 2>/dev/null; then
      READY=1
      break
    fi
  fi
  sleep 0.35
done
if [ "$READY" -ne 1 ]; then
  echo "[ahut-ws] ERROR: local health check failed on 127.0.0.1:${PORT}"
  tail -n 30 "${APP_DIR}/server.log" 2>/dev/null || true
  exit 1
fi
echo "[ahut-ws] Local server healthy: $(curl -fsS "http://127.0.0.1:${PORT}/ahut-ws/health")"

# 4. If running as root, also ensure Nginx reverse proxy for /ahut-ws -> 127.0.0.1:${PORT}.
if [ "$IS_ROOT" -eq 1 ]; then
  NGINX_BIN=""
  for cand in /www/server/nginx/sbin/nginx /usr/sbin/nginx "$(command -v nginx 2>/dev/null || true)"; do
    if [ -n "$cand" ] && [ -x "$cand" ]; then
      NGINX_BIN="$cand"
      break
    fi
  done

  VHOST=""
  if [ -n "$NGINX_BIN" ]; then
    if [ -f "/www/server/panel/vhost/nginx/${DOMAIN}.conf" ]; then
      VHOST="/www/server/panel/vhost/nginx/${DOMAIN}.conf"
    else
      for f in /www/server/panel/vhost/nginx/*.conf /etc/nginx/conf.d/*.conf /etc/nginx/sites-enabled/*; do
        [ -f "$f" ] || continue
        if grep -Eq "server_name[^;]*[[:space:]]${DOMAIN}([[:space:];]|$)" "$f"; then
          VHOST="$f"
          break
        fi
      done
    fi
  fi

  if [ -n "$NGINX_BIN" ] && [ -n "$VHOST" ]; then
    echo "[ahut-ws] Found Nginx vhost: ${VHOST}"
    WS_BLOCK="# BEGIN AHUT-WS
location ^~ /ahut-ws {
    proxy_pass http://127.0.0.1:${PORT};
    proxy_http_version 1.1;
    proxy_set_header Upgrade \$http_upgrade;
    proxy_set_header Connection \"upgrade\";
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_read_timeout 86400s;
    proxy_send_timeout 86400s;
    proxy_buffering off;
}
# END AHUT-WS"

    ACTIVE_VHOST="$(grep -Ev '^[[:space:]]*#' "$VHOST" || true)"
    REWRITE_FILE="$(printf '%s\n' "$ACTIVE_VHOST" | grep -Eo '/www/server/panel/vhost/rewrite/[^;[:space:]]+\.conf' | head -n 1 || true)"
    PROXY_GLOB="$(printf '%s\n' "$ACTIVE_VHOST" | grep -Eo '/www/server/panel/vhost/nginx/proxy/[^;[:space:]]+\*\.conf' | head -n 1 || true)"
    PROXY_DIR=""
    [ -n "$PROXY_GLOB" ] && PROXY_DIR="$(dirname "$PROXY_GLOB")"

    ALREADY_CONFIGURED=0
    if printf '%s\n' "$ACTIVE_VHOST" | grep -q "location.*/ahut-ws" 2>/dev/null; then
      ALREADY_CONFIGURED=1
    elif [ -n "$REWRITE_FILE" ] && [ -f "$REWRITE_FILE" ] && grep -Ev '^[[:space:]]*#' "$REWRITE_FILE" | grep -q "location.*/ahut-ws" 2>/dev/null; then
      ALREADY_CONFIGURED=1
    elif [ -n "$PROXY_DIR" ] && [ -f "${PROXY_DIR}/ahut-ws.conf" ]; then
      ALREADY_CONFIGURED=1
    fi

    if [ "$ALREADY_CONFIGURED" -eq 0 ]; then
      TARGET_FILE=""
      BACKUP_FILE=""
      CREATED_NEW=0
      if [ -n "$PROXY_DIR" ]; then
        mkdir -p "$PROXY_DIR"
        TARGET_FILE="${PROXY_DIR}/ahut-ws.conf"
        CREATED_NEW=1
        printf '%s\n' "$WS_BLOCK" > "$TARGET_FILE"
      elif [ -n "$REWRITE_FILE" ]; then
        mkdir -p "$(dirname "$REWRITE_FILE")"
        touch "$REWRITE_FILE"
        TARGET_FILE="$REWRITE_FILE"
        BACKUP_FILE="${REWRITE_FILE}.ahut-ws.bak"
        cp -a "$REWRITE_FILE" "$BACKUP_FILE"
        printf '\n%s\n' "$WS_BLOCK" >> "$REWRITE_FILE"
      else
        TARGET_FILE="$VHOST"
        BACKUP_FILE="${VHOST}.ahut-ws.bak"
        cp -a "$VHOST" "$BACKUP_FILE"
        "$NODE_BIN" -e '
          const fs = require("node:fs");
          const file = process.argv[1];
          const block = process.argv[2];
          const text = fs.readFileSync(file, "utf8");
          const idx = text.lastIndexOf("}");
          if (idx === -1) process.exit(1);
          fs.writeFileSync(file, text.slice(0, idx) + "\n" + block + "\n" + text.slice(idx), "utf8");
        ' "$VHOST" "$WS_BLOCK"
      fi

      if "$NGINX_BIN" -t; then
        "$NGINX_BIN" -s reload || systemctl reload nginx || true
        [ -n "$BACKUP_FILE" ] && rm -f "$BACKUP_FILE"
        echo "[ahut-ws] Nginx reloaded successfully!"
      else
        echo "[ahut-ws] WARNING: nginx -t failed, rolling back changes."
        if [ "$CREATED_NEW" -eq 1 ]; then
          rm -f "$TARGET_FILE"
        elif [ -n "$BACKUP_FILE" ] && [ -f "$BACKUP_FILE" ]; then
          mv "$BACKUP_FILE" "$TARGET_FILE"
        fi
      fi
    fi
  fi
fi

# 5. Check whether public HTTPS /ahut-ws proxy is already reachable.
if curl -fsS --connect-timeout 5 "https://${DOMAIN}/ahut-ws/health" 2>/dev/null | grep -q '"service":"ahut-campus-server"'; then
  echo "[ahut-ws] Public proxy verified: https://${DOMAIN}/ahut-ws/health"
else
  echo "[ahut-ws] Local WS server is running on 127.0.0.1:${PORT}, awaiting Nginx /ahut-ws reverse proxy in Baota Panel."
fi
