from pathlib import Path

import numpy as np
import torch
import torchaudio.functional as AF
from transformers import AutoModelForCTC, AutoProcessor


def _resolve_model_dir(model_path=None) -> Path:
    if model_path is not None:
        candidate = Path(model_path).expanduser().resolve()
        if candidate.is_dir():
            return candidate
        raise FileNotFoundError(f"Model directory not found: {candidate}")

    backend_dir = Path(__file__).resolve().parents[1]
    models_root = backend_dir / "models"
    preferred_paths = [
        models_root / "amharic" / "best",
        models_root / "amharic",
        models_root / "best",
    ]
    for path in preferred_paths:
        if path.is_dir() and (path / "config.json").exists():
            return path

    if models_root.exists():
        for config in models_root.rglob("config.json"):
            folder = config.parent
            if (folder / "model.safetensors").exists() or (folder / "pytorch_model.bin").exists():
                return folder

    raise FileNotFoundError(
        f"Could not find a valid model checkpoint under {models_root.resolve()}. "
        "Expected config.json and model.safetensors inside backend/models/amharic/best."
    )


class HearMeASR:
    def __init__(self, model_path=None):
        self.model_path = _resolve_model_dir(model_path)
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.sample_rate = 16000

        print(f"Loading HearMe ASR on {self.device} from {self.model_path}...")
        self.processor = AutoProcessor.from_pretrained(
            self.model_path,
            local_files_only=True,
        )
        self.model = AutoModelForCTC.from_pretrained(
            self.model_path,
            local_files_only=True,
        )
        self.model.to(self.device)
        self.model.eval()
        print("HearMe ASR model loaded successfully!")

    def transcribe(self, audio, sample_rate=16000):
        waveform = torch.from_numpy(np.asarray(audio, dtype=np.float32))
        if waveform.ndim > 1:
            waveform = waveform.mean(dim=-1)
        if sample_rate != self.sample_rate:
            waveform = AF.resample(
                waveform,
                orig_freq=sample_rate,
                new_freq=self.sample_rate,
            )

        inputs = self.processor(
            waveform.numpy(),
            sampling_rate=self.sample_rate,
            return_tensors="pt",
            padding=True,
        )
        input_values = getattr(inputs, "input_values", None)
        if input_values is None:
            input_values = inputs.input_features
        input_values = input_values.to(self.device)

        with torch.inference_mode():
            logits = self.model(input_values).logits
            predicted_ids = torch.argmax(logits, dim=-1)

        return self.processor.batch_decode(predicted_ids)[0].strip()


_asr_instance = None


def transcribe_audio(audio_bytes: bytes, language: str = "am") -> str:
    global _asr_instance
    if language.lower() not in ("am", "amh", "amharic"):
        raise ValueError("HearMe currently supports Amharic only.")

    from app.services.audio_processor import decode_audio_bytes

    waveform, sample_rate = decode_audio_bytes(audio_bytes)
    if _asr_instance is None:
        _asr_instance = HearMeASR()
    return _asr_instance.transcribe(waveform, sample_rate=sample_rate)
