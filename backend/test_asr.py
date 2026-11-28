import soundfile as sf

from model_code.hearme_asr import transcribe_audio

# Put a short Amharic audio file named test.wav
# inside the backend folder.

with open("test.wav", "rb") as audio_file:
    audio_bytes = audio_file.read()

transcript = transcribe_audio(
    audio_bytes=audio_bytes,
    language="am"
)

print("\nHearMe transcription:")
print(transcript)