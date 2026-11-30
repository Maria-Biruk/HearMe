# ── HearMe Backend — Production Dockerfile ──────────────────────
# Python 3.11-slim + CPU-only PyTorch (no GPU needed on Railway/Render)
# Model is downloaded at first startup via startup.sh

FROM python:3.11-slim

# System packages needed by av (PyAV) and soundfile
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Install base API dependencies
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# 2. Install CPU-only PyTorch + ML packages (saves ~3 GB vs CUDA build)
RUN pip install --no-cache-dir \
    --extra-index-url https://download.pytorch.org/whl/cpu \
    torch==2.1.2+cpu \
    torchaudio==2.1.2+cpu \
    "transformers>=4.48,<5.0" \
    safetensors \
    accelerate

# 3. Copy application source
COPY backend/app ./app
COPY backend/model_code ./model_code
COPY backend/models ./models

# 4. Copy and permission the startup script
COPY backend/startup.sh ./startup.sh
RUN chmod +x ./startup.sh

EXPOSE 8000

# startup.sh downloads model on first boot then launches uvicorn
CMD ["./startup.sh"]
