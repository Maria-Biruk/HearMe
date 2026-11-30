import argparse
from pathlib import Path

from model_code.hearme_asr import transcribe_audio


def main():
    parser = argparse.ArgumentParser(description="Transcribe an Amharic audio file with HearMe ASR.")
    parser.add_argument("audio", type=Path, help="Path to a WAV, MP3, M4A, or WebM audio file")
    args = parser.parse_args()

    transcript = transcribe_audio(args.audio.read_bytes(), language="am")
    print(transcript)


if __name__ == "__main__":
    main()
