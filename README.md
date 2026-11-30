
# HearMe — Breaking Communication Barriers Through AI

**Every voice deserves to be understood.**

HearMe is an AI-powered communication application designed to support communication between hearing people and people with hearing impairments. It uses Amharic Automatic Speech Recognition (ASR) to convert spoken Amharic into readable text, making face-to-face conversations more accessible.

Our mission is to reduce communication barriers through locally adapted AI technology and make everyday interactions more inclusive.

---

## 1. The Problem

Communication is an essential part of everyday life, but people with hearing impairments can face difficulties understanding spoken conversations.

In Ethiopia, this challenge can be greater when accessible communication tools do not adequately support Amharic.

There is a need for accessible technology that can recognize Amharic speech and turn it into clear, readable text.

## 2. Our Solution

HearMe bridges this communication gap by converting spoken Amharic into on-screen captions.

A speaker records a short voice message, and HearMe processes the audio using a fine-tuned Amharic speech recognition model. The resulting transcription is displayed clearly, allowing the other participant to read and respond through text.

### Key Features

- **Amharic Speech-to-Text:** Converts spoken Amharic into readable text.
- **Large, Readable Captions:** Makes recognized speech easier to read.
- **Text Replies:** Allows users to respond through written messages.
- **Quick Replies:** Provides predefined responses for faster communication.
- **Simple Interface:** Designed for straightforward, accessible interactions.

## 3. How HearMe Works

1. A speaker records a short Amharic voice message.
2. The frontend sends the audio to the backend.
3. The backend processes the audio using our fine-tuned Amharic ASR model.
4. The model generates an Amharic transcription.
5. The transcription is returned to the frontend.
6. HearMe displays the recognized speech as readable captions.
7. The other participant responds using text or quick replies.

## 4. AI Model and Fine-Tuning

HearMe uses a fine-tuned version of **Ethio-ASR MMS-300M**, adapted specifically for Amharic speech recognition.

We fine-tuned the model using the Leyu Amharic Speech Dataset, which includes speech samples representing different Amharic dialects.

### Training Dataset

| Dataset Split | Audio Clips |
|---|---:|
| Training | 1,400 |
| Validation | 100 |
| Testing | 397 |
| **Total** | **1,897** |

The training data contains approximately 15.3 hours of audio, while the held-out test data contains approximately 4.2 hours.

### Model Evaluation

We compared the original model with our fine-tuned model using two standard speech recognition evaluation metrics:

- **Word Error Rate (WER):** Measures word-level transcription errors.
- **Character Error Rate (CER):** Measures character-level transcription errors.

| Evaluation Metric | Original Model | Fine-Tuned Model |
|---|---:|---:|
| Word Error Rate (WER) | 49.63% | **40.69%** |
| Character Error Rate (CER) | 20.06% | **14.51%** |

### Fine-Tuning Results

Our fine-tuning produced measurable improvements:

- WER decreased from 49.63% to 40.69%, an approximately **18% relative reduction**.
- CER decreased from 20.06% to 14.51%, an approximately **27.7% relative reduction**.

Lower WER and CER indicate better transcription performance.

### Fine-Tuning Visualizations

The following graphs illustrate the comparison between the original and fine-tuned models.

**1. Word Error Rate (WER) Comparison**

![WER Comparison](docs/images/wer_comparison.png)

**2. Character Error Rate (CER) Comparison**

![CER Comparison](docs/images/cer_comparison.png)

**3. Fine-Tuning Training and Validation Performance**

![Training Performance](docs/images/training_performance.png)

*Note: Replace these image paths with the actual graphs generated during model evaluation. Include the training-performance graph only if the corresponding training data was recorded.*

### Evaluation Notes

The evaluation was conducted on a held-out test set of 397 audio clips. These results represent experimental performance on our dataset and do not guarantee identical accuracy in every real-world environment.

## 5. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Backend | Python, FastAPI |
| AI Model | Fine-tuned Ethio-ASR MMS-300M |
| Deep Learning | PyTorch |
| Model Framework | Hugging Face Transformers |
| Dataset | Leyu Amharic Speech Dataset |
| Version Control | Git and GitHub |

## 6. System Architecture

```text
HearMe
│
├── Frontend (React)
│   ├── Microphone Recording
│   ├── Caption Display
│   ├── Text Replies
│   └── Quick Replies
│
├── Backend (FastAPI)
│   ├── Audio Processing
│   ├── Transcription API
│   └── ASR Service
│
└── AI Model
    └── Fine-Tuned Amharic ASR
```

## 7. Social Impact

HearMe aims to make everyday communication more accessible by:

- Supporting conversations between hearing people and people with hearing impairments.
- Improving access to Amharic speech recognition technology.
- Providing an alternative way to understand spoken conversations.
- Promoting inclusive and locally relevant AI innovation.

HearMe is designed as a communication support tool, not a replacement for sign language, interpreters, or other accessibility services.

## 8. Current Scope and Future Improvements

**Current scope: Amharic speech recognition only.**

Future improvements include:

- Improving recognition across Amharic dialects.
- Evaluating performance in noisy environments.
- Testing with different speakers and microphones.
- Improving inference speed and deployment efficiency.
- Exploring continuous real-time Amharic transcription.
- Conducting usability testing with people with hearing impairments.

## 9. Project Status

HearMe is being developed as a hackathon prototype.

The project combines locally adapted speech recognition technology with an accessible communication interface to address a real communication challenge.

## 10. Our Vision

We believe technology should make communication easier for everyone.

HearMe takes a step toward a more inclusive future by using AI to help people understand one another.

**HearMe — Every voice deserves to be understood.**

---

**GitHub Repository:** https://github.com/Maria-Biruk/HearMe

---

## 11. Deployment

### Frontend — Vercel

The frontend deploys automatically from GitHub via `vercel.json`.

```bash
# vercel.json handles everything — just connect repo in Vercel dashboard
# Build command:  cd frontend && npm install && npm run build
# Output dir:     frontend/dist
```

Set environment variable in Vercel dashboard:
```
VITE_API_URL = https://your-backend.up.railway.app
```

### Backend — Railway (or Render)

```bash
# 1. Connect this repo in Railway dashboard
# 2. Railway detects Dockerfile automatically
# 3. Add environment variables:
PORT=8000
CORS_ORIGINS=https://your-app.vercel.app

# On first boot, startup.sh downloads the Amharic ASR model (~1.2 GB)
# Subsequent boots use the cached model
```

### Local Development

**Backend:**
```bash
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
pip install torch torchaudio "transformers>=4.48,<5.0" --extra-index-url https://download.pytorch.org/whl/cpu
.venv\Scripts\uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```
