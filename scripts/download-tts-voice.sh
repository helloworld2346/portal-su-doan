#!/usr/bin/env bash
set -euo pipefail

# Tải bộ giọng đọc AI Tiếng Việt offline (Piper TTS - vi_VN-vais1000-medium) cho máy chủ.
# Sau khi tải xong, toàn bộ máy trạm LAN chỉ cần phát âm thanh từ server, không cần cài gì thêm.

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
TTS_DIR="${1:-$ROOT_DIR/backend/tts}"
mkdir -p "$TTS_DIR"

MODEL_BASE="https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/vi/vi_VN/vais1000/medium"
MODEL_ONNX="$TTS_DIR/vi_VN-vais1000-medium.onnx"
MODEL_JSON="$TTS_DIR/vi_VN-vais1000-medium.onnx.json"

echo "[1/2] Đang tải mô hình giọng đọc Tiếng Việt (vi_VN-vais1000-medium) vào $TTS_DIR ..."
if [ ! -f "$MODEL_ONNX" ]; then
  curl -L --fail --progress-bar "$MODEL_BASE/vi_VN-vais1000-medium.onnx" -o "$MODEL_ONNX.tmp"
  mv "$MODEL_ONNX.tmp" "$MODEL_ONNX"
else
  echo "      Đã có sẵn: $MODEL_ONNX"
fi

if [ ! -f "$MODEL_JSON" ]; then
  curl -L --fail --progress-bar "$MODEL_BASE/vi_VN-vais1000-medium.onnx.json" -o "$MODEL_JSON.tmp"
  mv "$MODEL_JSON.tmp" "$MODEL_JSON"
else
  echo "      Đã có sẵn: $MODEL_JSON"
fi

echo "[2/2] Đang cài đặt engine Piper TTS vào $TTS_DIR/venv ..."
if [ ! -x "$TTS_DIR/venv/bin/piper" ]; then
  python3 -m venv "$TTS_DIR/venv"
  "$TTS_DIR/venv/bin/pip" install --upgrade pip
  "$TTS_DIR/venv/bin/pip" install piper-tts
else
  echo "      Đã có sẵn: $TTS_DIR/venv/bin/piper"
fi

echo ""
echo "Hoàn tất! Bộ giọng đọc Tiếng Việt đã sẵn sàng tại: $TTS_DIR"
echo "Khởi động lại backend Go để áp dụng ngay."
