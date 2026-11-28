import importlib

from fastapi import HTTPException

SUPPORTED_LANGUAGES = {"am", "amh", "amharic", "sid", "sidama"}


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
        mod = importlib.import_module("model_code.hearme_asr")
        for fn_name in ("transcribe_audio", "transcribe", "predict"):
            fn = getattr(mod, fn_name, None)
            if callable(fn):
                return fn
    except Exception:
        pass
    return None


def _mock_response(audio_bytes: bytes, lang: str, filename: str) -> dict:
    sample_text = (
        "ሰላም፣ የሂርሚ ሙከራ ጽሑፍ ነው።"
        if lang == "am"
        else "Keere, HearMe keeshsha borro ikkino."
    )
    return {
        "status": "mock",
        "mode": "mock_fallback",
        "language": lang,
        "filename": filename,
        "size_bytes": len(audio_bytes),
        "transcript": sample_text,
    }


def run_transcription(audio_bytes: bytes, language: str, filename: str = "audio") -> dict:
    lang = _normalize_language(language)
    inference_fn = _load_hearme_inference()

    # Sidama currently uses the fallback response until a Sidama model is added
    if lang == "sid":
        return _mock_response(audio_bytes, lang, filename)

    if inference_fn is not None:
        try:
            transcript = inference_fn(audio_bytes, lang)
            return {
                "status": "ok",
                "mode": "model",
                "language": lang,
                "transcript": transcript,
            }
        except NotImplementedError:
            pass
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    return _mock_response(audio_bytes, lang, filename)