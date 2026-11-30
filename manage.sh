#!/usr/bin/env bash
# Helper script to start, stop, check status, and rebuild the InfiniBand Exam Simulator.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PID_FILE="$ROOT_DIR/.simulator.pid"
LOG_FILE="$ROOT_DIR/.simulator.log"
PORT_FILE="$ROOT_DIR/.simulator.port"
DEFAULT_PORT=8765

is_running() {
  if [[ -f "$PID_FILE" ]]; then
    local pid
    pid="$(cat "$PID_FILE" 2>/dev/null || true)"
    if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
      return 0
    fi
  fi
  return 1
}

open_browser() {
  local url="$1"
  if command -v open >/dev/null 2>&1; then
    open "$url" >/dev/null 2>&1 || true
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$url" >/dev/null 2>&1 || true
  fi
}

cmd_start() {
  local port="${1:-$DEFAULT_PORT}"
  if is_running; then
    local cur_port
    cur_port="$(cat "$PORT_FILE" 2>/dev/null || echo "$DEFAULT_PORT")"
    echo "Simulator is already running (PID $(cat "$PID_FILE"))."
    echo "UI URL: http://localhost:${cur_port}/"
    exit 0
  fi

  if ! command -v python3 >/dev/null 2>&1; then
    echo "Error: python3 is required to run the local server."
    echo "Tip: You can still open InfiniBand-Exam-Simulator.html directly in your browser."
    exit 1
  fi

  cd "$ROOT_DIR"
  nohup python3 -m http.server "$port" --bind 127.0.0.1 >"$LOG_FILE" 2>&1 &
  local pid=$!
  echo "$pid" >"$PID_FILE"
  echo "$port" >"$PORT_FILE"
  sleep 0.4

  if ! kill -0 "$pid" 2>/dev/null; then
    rm -f "$PID_FILE" "$PORT_FILE"
    echo "Failed to start server on port ${port}. Check $LOG_FILE (port may already be in use)."
    exit 1
  fi

  local url="http://localhost:${port}/"
  echo "InfiniBand Exam Simulator started (PID $pid)."
  echo "Access UI : $url"
  echo "Stop with : ./manage.sh stop"

  if [[ "${2:-}" == "--open" || "${1:-}" == "--open" ]]; then
    open_browser "$url"
  fi
}

cmd_stop() {
  if ! is_running; then
    rm -f "$PID_FILE" "$PORT_FILE"
    echo "Simulator is not running."
    exit 0
  fi
  local pid
  pid="$(cat "$PID_FILE")"
  kill "$pid" 2>/dev/null || true
  sleep 0.2
  if kill -0 "$pid" 2>/dev/null; then
    kill -9 "$pid" 2>/dev/null || true
  fi
  rm -f "$PID_FILE" "$PORT_FILE"
  echo "InfiniBand Exam Simulator stopped (PID $pid)."
}

cmd_status() {
  if is_running; then
    local pid port
    pid="$(cat "$PID_FILE")"
    port="$(cat "$PORT_FILE" 2>/dev/null || echo "$DEFAULT_PORT")"
    echo "Status : RUNNING (PID $pid)"
    echo "UI URL : http://localhost:${port}/"
  else
    rm -f "$PID_FILE" "$PORT_FILE"
    echo "Status : STOPPED"
  fi
}

cmd_build() {
  cd "$ROOT_DIR"
  python3 build.py
}

case "${1:-help}" in
  start)
    if [[ "${2:-}" == "--open" ]]; then
      cmd_start "$DEFAULT_PORT" "--open"
    else
      cmd_start "${2:-$DEFAULT_PORT}" "${3:-}"
    fi
    ;;
  stop)
    cmd_stop
    ;;
  restart)
    cmd_stop
    cmd_start "${2:-$DEFAULT_PORT}" "${3:-}"
    ;;
  status)
    cmd_status
    ;;
  build)
    cmd_build
    ;;
  *)
    cat <<EOF
Usage: ./manage.sh <command> [options]

Commands:
  start [port] [--open]   Start local UI server in background (default port: 8765)
  stop                    Stop the running local UI server
  restart [port]          Restart the local UI server
  status                  Check whether the UI server is running and show URL
  build                   Rebuild InfiniBand-Exam-Simulator.html & index.html from src/

Examples:
  ./manage.sh start
  ./manage.sh start --open
  ./manage.sh start 9000
  ./manage.sh status
  ./manage.sh stop
EOF
    ;;
esac
