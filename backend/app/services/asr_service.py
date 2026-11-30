import importlib
import threading
from pathlib import Path

from fastapi import HTTPException

from app.services.audio_processor import decode_audio_bytes

SUPPORTED_LANGUAGES = {"am", "sid"}
_MODEL_LOCK = threading.Lock()


def _normalize_language(language: str) -> str:
    lang = (language or "").strip().lower()
    if lang in ("am", "amh", "amharic"):
        return "am"
    if lang in ("sid", "sidama"):
        return "sid"
    raise HTTPException(
        status_code=400,
        detail=f"Unsupported language '{language}'. Supported languages: 'am', 'sid'.",
    )


def _load_hearme_inference():
    try:
        module = importlib.import_module("model_code.hearme_asr")
        for name in ("transcribe_audio", "transcribe", "predict"):
            inference = getattr(module, name, None)
            if callable(inference):
                return inference
    except Exception:
        return None
    return None


def model_is_configured() -> bool:
    models_root = Path(__file__).resolve().parents[2] / "models"
    if not models_root.exists():
        return False
    for config in models_root.rglob("config.json"):
        folder = config.parent
        if (folder / "model.safetensors").exists() or (folder / "pytorch_model.bin").exists():
            return True
    return False


def _mock_response(lang: str) -> dict:
    sample_text = (
        "ሰላም፣ የሂርሚ ሙከራ ጽሑፍ ነው።"
        if lang == "am"
        else "Keere, HearMe keeshsha borro ikkino."
    )
    return {
        "status": "success",
        "mode": "mock_fallback",
        "language": lang,
        "text": sample_text,
    }


def run_transcription(audio_bytes: bytes, language: str, filename: str = "audio") -> dict:
    lang = _normalize_language(language)
    try:
        decode_audio_bytes(audio_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if lang == "sid":
        return _mock_response(lang)

    inference = _load_hearme_inference()
    if inference is None:
        return _mock_response(lang)

    try:
        with _MODEL_LOCK:
            transcript = inference(audio_bytes, lang)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except (FileNotFoundError, ImportError):
        return _mock_response(lang)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="The transcription model is temporarily unavailable.",
        ) from exc

    if isinstance(transcript, dict):
        text = str(transcript.get("text") or transcript.get("transcript") or "").strip()
    else:
        text = str(transcript or "").strip()

    return {
        "status": "success",
        "mode": "model",
        "language": lang,
        "text": text,
        "no_speech": not bool(text),
    }
