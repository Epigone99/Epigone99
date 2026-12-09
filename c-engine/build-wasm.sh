#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT_DIR="$SCRIPT_DIR/../public"
mkdir -p "$OUT_DIR"

if command -v emcc >/dev/null 2>&1; then
  echo "[EP-01] Compiling ia_wasm.c with emcc..."
  emcc "$SCRIPT_DIR/ia_wasm.c" \
    -O3 \
    --no-entry \
    -s STANDALONE_WASM=1 \
    -s EXPORTED_FUNCTIONS='["_nn_seed","_nn_create","_nn_forward","_nn_train","_nn_get_w1","_nn_get_w2","_nn_get_a1"]' \
    -o "$OUT_DIR/ia_engine.wasm"
  echo "[EP-01] Built $OUT_DIR/ia_engine.wasm successfully!"
elif command -v clang >/dev/null 2>&1 && command -v wasm-ld >/dev/null 2>&1; then
  echo "[EP-01] Compiling ia_wasm.c with clang + wasm-ld..."
  clang --target=wasm32 -O3 -nostdlib \
    -Wl,--no-entry \
    -Wl,--export=nn_seed \
    -Wl,--export=nn_create \
    -Wl,--export=nn_forward \
    -Wl,--export=nn_train \
    -Wl,--export=nn_get_w1 \
    -Wl,--export=nn_get_w2 \
    -Wl,--export=nn_get_a1 \
    "$SCRIPT_DIR/ia_wasm.c" -o "$OUT_DIR/ia_engine.wasm"
  echo "[EP-01] Built $OUT_DIR/ia_engine.wasm successfully!"
else
  echo "[EP-01] Neither 'emcc' nor 'clang + wasm-ld' found."
  echo "Install lld (e.g. sudo apt install lld) or Emscripten, then re-run: npm run build:wasm"
  exit 1
fi
