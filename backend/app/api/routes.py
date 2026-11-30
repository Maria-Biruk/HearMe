from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from starlette.concurrency import run_in_threadpool

from app.config import MAX_AUDIO_BYTES, SUPPORTED_LANGUAGES
from app.services.asr_service import model_is_configured, run_transcription

router = APIRouter()


@router.get("/health")
def health():
    return {
        "status": "ok",
        "service": "hearme-api",
        "model_configured": model_is_configured(),
    }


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

    audio_bytes = await audio.read(MAX_AUDIO_BYTES + 1)
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Uploaded audio file is empty.")
    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Audio file exceeds the {MAX_AUDIO_BYTES // (1024 * 1024)} MB maximum size limit.",
        )

    return await run_in_threadpool(
        run_transcription,
        audio_bytes=audio_bytes,
        language=lang,
        filename=audio.filename or "upload",
    )
