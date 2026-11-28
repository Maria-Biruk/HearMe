import io
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
import torchaudio.functional as AF
from transformers import AutoModelForCTC, AutoProcessor


# --------------------------------------------------
# 1. Helper: Locate local checkpoint folder safely
# --------------------------------------------------

def _resolve_model_dir(model_path=None) -> Path:
    if model_path is not None:
        candidate = Path(model_path).expanduser().resolve()
        if candidate.is_dir():
            return candidate
        raise FileNotFoundError(f"Model directory not found: {candidate}")

    backend_dir = Path(__file__).resolve().parents[1]
    models_root = backend_dir / "models"

    # Preferred standard paths first
    preferred_paths = [
        models_root / "amharic" / "best",
        models_root / "amharic\\best",
        models_root / "amharic",
        models_root / "best",
    ]
    for p in preferred_paths:
        resolved = p.resolve()
        if resolved.is_dir() and (resolved / "config.json").exists():
            return resolved

    # Fallback: scan backend/models for any folder containing config.json & model.safetensors
    if models_root.exists():
        for cfg_file in models_root.rglob("config.json"):
            folder = cfg_file.parent.resolve()
            if (folder / "model.safetensors").exists() or (folder / "pytorch_model.bin").exists():
                return folder

    raise FileNotFoundError(
        f"Could not find a valid model checkpoint folder under {models_root.resolve()}. "
        "Expected config.json and model.safetensors inside backend/models/amharic/best."
    )


# --------------------------------------------------
# 2. HearMe ASR Model
# --------------------------------------------------

class HearMeASR:

    def __init__(self, model_path=None):
        resolved_dir = _resolve_model_dir(model_path)
        self.model_path = resolved_dir

        # Select CPU or GPU automatically
        self.device = torch.device(
            "cuda" if torch.cuda.is_available() else "cpu"
        )

        # Ethio-ASR model uses 16 kHz audio
        self.sample_rate = 16000

        print(f"Loading HearMe ASR on {self.device} from {self.model_path}...")

        # Load processor from local directory (pass Path object, not string)
        self.processor = AutoProcessor.from_pretrained(
            self.model_path,
            local_files_only=True,
        )

        # Load fine-tuned ASR model from local directory
        self.model = AutoModelForCTC.from_pretrained(
            self.model_path,
            local_files_only=True,
        )

        self.model.to(self.device)
        self.model.eval()

        print("HearMe ASR model loaded successfully!")

    # --------------------------------------------------
    # 3. Transcribe audio waveform
    # --------------------------------------------------

    def transcribe(self, audio, sample_rate=16000):
        # Convert NumPy audio to PyTorch tensor
        waveform = torch.from_numpy(
            np.asarray(audio, dtype=np.float32)
        )

        # Convert stereo audio to mono
        if waveform.ndim > 1:
            waveform = waveform.mean(dim=-1)

        # Get target sample rate safely
        target_sr = getattr(self, "sample_rate", 16000)

        # Resample if necessary
        if sample_rate != target_sr:
            waveform = AF.resample(
                waveform,
                orig_freq=sample_rate,
                new_freq=target_sr,
            )

        speech_array = waveform.numpy()

        # Prepare audio for the processor
        inputs = self.processor(
            speech_array,
            sampling_rate=target_sr,
            return_tensors="pt",
            padding=True,
        )

        input_values = inputs.input_values.to(self.device)

        # Run model inference
        with torch.inference_mode():
            logits = self.model(input_values).logits
            predicted_ids = torch.argmax(logits, dim=-1)

        # Decode predicted tokens
        transcription = self.processor.batch_decode(predicted_ids)[0]

        return transcription.strip()


# --------------------------------------------------
# 4. Global model instance
# --------------------------------------------------

_asr_instance = None


# --------------------------------------------------
# 5. Transcribe uploaded audio bytes
# --------------------------------------------------

def transcribe_audio(
    audio_bytes: bytes,
    language: str = "am",
) -> str:
    global _asr_instance

    # HearMe currently supports Amharic only
    if language.lower() not in ("am", "amh", "amharic"):
        raise ValueError("HearMe currently supports Amharic only.")

    # Load model only once in memory
    if _asr_instance is None:
        _asr_instance = HearMeASR()

    # Read uploaded audio from memory
    audio_data, sr = sf.read(
        io.BytesIO(audio_bytes),
        dtype="float32",
    )

    # Convert audio to PyTorch tensor
    waveform = torch.from_numpy(audio_data)

    # Convert stereo to mono
    if waveform.ndim > 1:
        waveform = waveform.mean(dim=-1)

    # Get target sample rate safely
    target_sr = getattr(_asr_instance, "sample_rate", 16000)

    # Resample audio if necessary
    if sr != target_sr:
        waveform = AF.resample(
            waveform,
            orig_freq=sr,
            new_freq=target_sr,
        )

    speech_array = waveform.numpy()

    # Run transcription
    transcript = _asr_instance.transcribe(
        speech_array,
        sample_rate=target_sr,
    )

    return transcript