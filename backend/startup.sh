#!/bin/bash
# HearMe backend startup — downloads model if missing, then starts API

set -e

MODEL_DIR="/app/models/amharic/best"
MODEL_ID="agkphysics/wav2vec2-large-xlsr-53-amharic"

echo "=== HearMe Backend Startup ==="

# Download model if not already present
if [ ! -f "$MODEL_DIR/config.json" ]; then
    echo "Model not found — downloading $MODEL_ID ..."
    mkdir -p "$MODEL_DIR"
    python -c "
from transformers import AutoProcessor, AutoModelForCTC
import os
model_id = '$MODEL_ID'
save_path = '$MODEL_DIR'
print('Downloading processor...')
processor = AutoProcessor.from_pretrained(model_id)
processor.save_pretrained(save_path)
print('Downloading model weights (~1.2 GB)...')
model = AutoModelForCTC.from_pretrained(model_id)
model.save_pretrained(save_path)
print('Model ready.')
"
else
    echo "Model already cached at $MODEL_DIR"
fi

echo "Starting uvicorn..."
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
