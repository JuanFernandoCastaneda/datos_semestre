#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PYTHON_BIN="${PYTHON_BIN:-python3}"

if ! command -v "$PYTHON_BIN" >/dev/null 2>&1; then
  echo "Error: python3 is required but was not found." >&2
  exit 1
fi

if [ ! -d "$ROOT_DIR/.venv" ]; then
  echo "Creating Python virtual environment (.venv)"
  "$PYTHON_BIN" -m venv "$ROOT_DIR/.venv"
fi

# shellcheck source=/dev/null
source "$ROOT_DIR/.venv/bin/activate"

python -m pip install --upgrade pip >/dev/null
python -m pip install -r "$ROOT_DIR/requirements.txt"
python "$ROOT_DIR/back/scripts/seed_sqlite.py"

if command -v pnpm >/dev/null 2>&1; then
  NODE_PM="pnpm"
elif command -v npm >/dev/null 2>&1; then
  NODE_PM="npm"
else
  echo "Error: pnpm or npm must be installed to run the frontend." >&2
  exit 1
fi

pushd "$ROOT_DIR/back" >/dev/null
uvicorn app:app --host 0.0.0.0 --port 8000 --reload &
BACK_PID=$!
popd >/dev/null

echo "Backend started (PID: $BACK_PID) at http://localhost:8000"

pushd "$ROOT_DIR/front" >/dev/null
if [ "$NODE_PM" = "pnpm" ]; then
  pnpm install --frozen-lockfile || pnpm install
  pnpm dev --host 0.0.0.0 &
else
  npm install
  npm run dev -- --host 0.0.0.0 &
fi
FRONT_PID=$!
popd >/dev/null

echo "Frontend started (PID: $FRONT_PID) at http://localhost:5173"

declare -a CHILD_PIDS=("$BACK_PID" "$FRONT_PID")

cleanup() {
  trap - INT TERM EXIT
  echo "\nShutting down..."
  for pid in "${CHILD_PIDS[@]}"; do
    if [ -n "$pid" ] && kill -0 "$pid" >/dev/null 2>&1; then
      kill "$pid" >/dev/null 2>&1 || true
    fi
  done
  for pid in "${CHILD_PIDS[@]}"; do
    wait "$pid" 2>/dev/null || true
  done
}

trap cleanup INT TERM EXIT

echo "Press Ctrl+C to stop both services."

wait "$BACK_PID" || true
wait "$FRONT_PID" || true
