import io

import numpy as np

TARGET_SAMPLE_RATE = 16000
MAX_AUDIO_SECONDS = 120


def _decode_with_soundfile(audio_bytes: bytes):
    import soundfile as sf

    waveform, sample_rate = sf.read(io.BytesIO(audio_bytes), dtype="float32")
    if sample_rate != TARGET_SAMPLE_RATE:
        from scipy.signal import resample_poly

        divisor = np.gcd(sample_rate, TARGET_SAMPLE_RATE)
        waveform = resample_poly(
            waveform,
            TARGET_SAMPLE_RATE // divisor,
            sample_rate // divisor,
            axis=0,
        ).astype(np.float32)
    return waveform


def decode_audio_bytes(audio_bytes: bytes):
    if not audio_bytes:
        raise ValueError("Uploaded audio file is empty.")

    try:
        import av
    except ImportError:
        waveform = _decode_with_soundfile(audio_bytes)
    else:
        try:
            with av.open(io.BytesIO(audio_bytes)) as container:
                if not container.streams.audio:
                    raise ValueError("The uploaded file does not contain an audio stream.")
                stream = container.streams.audio[0]
                resampler = av.AudioResampler(
                    format="flt",
                    layout="mono",
                    rate=TARGET_SAMPLE_RATE,
                )
                chunks = []
                for frame in container.decode(stream):
                    for converted in resampler.resample(frame):
                        chunks.append(converted.to_ndarray().reshape(-1))
                for converted in resampler.resample(None):
                    chunks.append(converted.to_ndarray().reshape(-1))
                if not chunks:
                    raise ValueError("No audio samples were found.")
                waveform = np.concatenate(chunks).astype(np.float32)
        except ValueError:
            raise
        except Exception:
            try:
                waveform = _decode_with_soundfile(audio_bytes)
            except Exception as exc:
                raise ValueError("Unsupported or corrupt audio file.") from exc

    waveform = np.asarray(waveform, dtype=np.float32)
    if waveform.ndim > 1:
        waveform = waveform.mean(axis=-1)
    waveform = waveform.reshape(-1)

    if waveform.size < TARGET_SAMPLE_RATE // 10:
        raise ValueError("The recording is too short. Please record at least one second.")
    if waveform.size > TARGET_SAMPLE_RATE * MAX_AUDIO_SECONDS:
        raise ValueError("The recording is too long. Please keep it under two minutes.")
    if not np.isfinite(waveform).all():
        raise ValueError("The audio contains invalid samples.")

    peak = float(np.max(np.abs(waveform))) if waveform.size else 0.0
    if peak > 1.0:
        waveform = waveform / peak
    return waveform, TARGET_SAMPLE_RATE
