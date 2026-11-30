# ── HearMe Backend — Production Dockerfile ──────────────────────
# Uses Python 3.11 slim to keep image size reasonable.
# Model is downloaded from HuggingFace at first startup and cached
# in /app/models so Railway's persistent volume keeps it across deploys.

FROM python:3.11-slim

# System deps needed by soundfile / av / scipy
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python dependencies in two layers for better Docker caching
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Install ML packages (torch CPU-only — smaller image, no GPU needed on Railway)
RUN pip install --no-cache-dir \
    torch==2.1.2+cpu \
    torchaudio==2.1.2+cpu \
    transformers>=4.48,\<5.0 \
    --extra-index-url https://download.pytorch.org/whl/cpu

# Copy application code
COPY backend/app ./app
COPY backend/model_code ./model_code
COPY backend/models ./models

# Copy startup script that downloads the model if not already cached
COPY backend/startup.sh ./startup.sh
RUN chmod +x ./startup.sh

# Expose port
EXPOSE 8000

# Run startup script (downloads model if missing) then start uvicorn
CMD ["./startup.sh"]
