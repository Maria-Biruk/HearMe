from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.config import MAX_AUDIO_BYTES, SUPPORTED_LANGUAGES
from app.services.asr_service import run_transcription

router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/transcribe")
async def transcribe(
    audio: UploadFile = File(...),
    language: str = Form(...),
):
    lang = language.strip().lower()
    if lang not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported language '{language}'. Supported languages: am, sid.",
        )

    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Uploaded audio file is empty.")

    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Audio file exceeds the 15 MB maximum size limit.",
        )

    return run_transcription(
        audio_bytes=audio_bytes,
        language=lang,
        filename=audio.filename or "upload",
    )
