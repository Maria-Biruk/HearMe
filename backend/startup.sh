#!/bin/bash
# HearMe backend startup script
# Downloads the Amharic ASR model from HuggingFace on first boot,
# then starts the FastAPI/uvicorn server.

set -e

MODEL_DIR="/app/models/amharic/best"
MODEL_ID="agkphysics/wav2vec2-large-xlsr-53-amharic"

echo "============================================"
echo "  HearMe Backend Startup"
echo "============================================"

if [ ! -f "$MODEL_DIR/config.json" ]; then
    echo "[startup] Model not found — downloading from HuggingFace..."
    echo "[startup] Model: $MODEL_ID"
    echo "[startup] Destination: $MODEL_DIR"
    mkdir -p "$MODEL_DIR"

    python - <<'PYEOF'
import os, sys
from transformers import AutoProcessor, AutoModelForCTC

model_id = os.environ.get("MODEL_ID", "agkphysics/wav2vec2-large-xlsr-53-amharic")
save_path = os.environ.get("MODEL_DIR", "/app/models/amharic/best")

print(f"[startup] Downloading processor from {model_id}...")
processor = AutoProcessor.from_pretrained(model_id)
processor.save_pretrained(save_path)
print("[startup] Processor saved.")

print("[startup] Downloading model weights (~1.2 GB) ...")
model = AutoModelForCTC.from_pretrained(model_id)
model.save_pretrained(save_path)
print(f"[startup] Model saved to {save_path}")
PYEOF

    echo "[startup] Model download complete!"
else
    echo "[startup] Model already cached at $MODEL_DIR — skipping download."
fi

echo "[startup] Starting uvicorn on port ${PORT:-8000}..."
exec uvicorn app.main:app \
    --host 0.0.0.0 \
    --port "${PORT:-8000}" \
    --workers 1 \
    --log-level info
