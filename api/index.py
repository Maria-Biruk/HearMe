"""
HearMe — Vercel Serverless Backend
Calls HuggingFace Inference API for Amharic ASR.
No torch, no model files — just an HTTP call to HuggingFace.
Set HF_TOKEN in Vercel environment variables for real transcription.
"""
import os
import httpx
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="HearMe API", version="1.0.0")

# Allow requests from any origin (Vercel handles HTTPS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept", "Authorization"],
)

# HuggingFace Inference API — same Amharic Wav2Vec2 model
HF_MODEL    = "agkphysics/wav2vec2-large-xlsr-53-amharic"
HF_API_URL  = f"https://api-inference.huggingface.co/models/{HF_MODEL}"
HF_TOKEN    = os.environ.get("HF_TOKEN", "")       # Set in Vercel dashboard
MAX_BYTES   = 15 * 1024 * 1024                      # 15 MB

MOCK_AM  = "ሰላም፣ የሂርሚ ሙከራ ጽሑፍ ነው።"
MOCK_SID = "Keere, HearMe keeshsha borro ikkino."

SUPPORTED = {"am", "amh", "amharic", "sid", "sidama"}


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "hearme-api",
        "model_configured": bool(HF_TOKEN),
        "mode": "huggingface-inference-api" if HF_TOKEN else "demo",
    }


@app.post("/transcribe")
async def transcribe(
    audio: UploadFile = File(...),
    language: str = Form("am"),
):
    lang = language.strip().lower()
    if lang not in SUPPORTED:
        raise HTTPException(400, detail=f"Unsupported language '{language}'. Use: am, sid.")

    # Sidama: always mock (no model available)
    if lang in ("sid", "sidama"):
        return {"status": "success", "mode": "mock_fallback", "language": "sid", "text": MOCK_SID}

    # Read audio (capped at 15 MB)
    audio_bytes = await audio.read(MAX_BYTES + 1)
    if not audio_bytes:
        raise HTTPException(400, detail="Uploaded audio file is empty.")
    if len(audio_bytes) > MAX_BYTES:
        raise HTTPException(413, detail="Audio exceeds 15 MB limit.")

    # No HF token → return demo text so the UI still works
    if not HF_TOKEN:
        return {"status": "success", "mode": "demo", "language": "am", "text": MOCK_AM}

    # Call HuggingFace Inference API
    headers = {
        "Authorization": f"Bearer {HF_TOKEN}",
        "Content-Type": audio.content_type or "audio/webm",
    }
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(HF_API_URL, content=audio_bytes, headers=headers)

        if resp.status_code == 200:
            data = resp.json()
            text = (data.get("text") or "").strip()
            return {
                "status": "success",
                "mode": "model",
                "language": "am",
                "text": text,
                "no_speech": not bool(text),
            }

        if resp.status_code == 503:
            # Model cold-starting on HuggingFace — ask client to retry
            raise HTTPException(503, detail="Model is warming up — please try again in 20 seconds.")

        # Any other HF error → fall back to demo
        return {"status": "success", "mode": "demo", "language": "am", "text": MOCK_AM}

    except HTTPException:
        raise
    except httpx.TimeoutException:
        raise HTTPException(504, detail="Transcription timed out. Please try a shorter recording.")
    except Exception:
        return {"status": "success", "mode": "demo", "language": "am", "text": MOCK_AM}
