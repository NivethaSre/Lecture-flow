# LectureFlow 🎙️
<img width="1600" height="732" alt="WhatsApp Image 2026-06-16 at 9 40 01 PM" src="https://github.com/user-attachments/assets/e5de3729-62fe-4722-b888-7eb24b4e00f0" />


**Drop a lecture. Get clarity.**

LectureFlow is a full-stack web app that transcribes regional Indian language audio lectures (Tamil, Telugu, Hindi, Malayalam), translates them to English, and generates a structured summary with chapter markers and a key terms glossary — all in one click.

---

## Why this project

Most lecture content in Tier-2 and Tier-3 Indian colleges is delivered in regional languages, but study material, exam prep, and reference notes are almost always in English. LectureFlow bridges that gap automatically — no manual transcription, no manual translation, no manual note-taking.

---

## Features

- 🎤 Upload any `.mp3`, `.wav`, or `.m4a` lecture recording
- 🌐 Supports Tamil, Telugu, Hindi, and Malayalam
- 📝 Automatic speech-to-text transcription with confidence score
- 🔁 Regional language → English translation
- 📋 Auto-generated 5–6 bullet summary
- ⏱️ Chapter markers with timestamps
- 📚 Key terms glossary with definitions
- 📋 One-click copy on every output card
- 🎨 Clean dark-themed UI with smooth staggered animations

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React + Tailwind CSS (Vite) | Fast, component-based UI with utility-first styling |
| Backend | FastAPI (Python) | Lightweight async API, easy file upload handling |
| Speech-to-Text | OpenAI Whisper | Best open-source multilingual STT, supports Indian languages |
| Translation | IndicTrans2 (AI4Bharat) / Helsinki-NLP fallback | Built specifically for Indian languages; lightweight fallback for CPU-only systems |
| Audio Processing | pydub + ffmpeg | Splits long audio into 30s chunks to avoid memory overload |
| Summarisation | LangChain + GPT-4o-mini / Claude Sonnet 4.6 | Handles long transcripts via map-reduce summarisation, returns structured JSON |
| Deployment | Docker + HuggingFace Spaces | Free hosting, single-container deployment for both frontend and backend |

---

## Architecture / Pipeline

```mermaid
graph TD
    User([User Client]) -->|1. Uploads Audio & Selects Language| API[FastAPI Server]
    API -->|2. Chunk Audio 30s| Pydub[Pydub Audio Splitter]
    Pydub -->|3. Transcribe chunks| Whisper[Whisper Model]
    Whisper -->|4. Detect Language & Confidence| API
    API -->|5. Translate to English| Translator[IndicTrans2 / Fallback]
    Translator -->|6. Split English text into chunks| TextSplitter[RecursiveCharacterTextSplitter]
    TextSplitter -->|7. Map summaries & combine as JSON| LangChain[MapReduceDocumentsChain]
    LangChain -->|8. Structured JSON| API
    API -->|9. JSON Response| User
```

---

## Project Structure

```
lectureflow/
├── backend/
│   ├── main.py              # FastAPI app, /summarise endpoint
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # API keys (not committed)
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main UI layout
│   │   └── index.css         # Tailwind + custom animations
│   ├── tailwind.config.js
│   ├── package.json
│   └── index.html
├── Dockerfile                # Multi-stage build for deployment
├── .gitignore
└── README.md
```

---

## Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- ffmpeg installed and available in system PATH
- An Anthropic or OpenAI API key

### Backend

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:

```
ANTHROPIC_API_KEY=your_key_here
# or
OPENAI_API_KEY=your_key_here
```

Run the server:

```bash
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`, talking to the backend at `http://localhost:8000`.

---

## How It Works

1. User uploads a lecture audio file and selects the spoken language
2. Backend splits the audio into 30-second chunks using `pydub`
3. Whisper transcribes each chunk and detects language confidence
4. The full transcript is translated to English using IndicTrans2 (or a lightweight fallback model on CPU-only machines)
5. The English text is split into chunks and summarised using a map-reduce chain
6. The LLM returns a structured JSON with bullet summary, chapter markers, and glossary terms
7. Frontend renders all four cards with staggered fade-in animations

---

## Roadmap / Future Improvements

- [ ] Support for more regional languages (Kannada, Bengali, Marathi)
- [ ] Real-time transcription while recording
- [ ] User accounts to save past lecture summaries
- [ ] Export summary as PDF / Notion page
- [ ] Quiz generation from lecture content

---

## License

This project is open for educational and personal use.

---

## Author

Built as a student project exploring multilingual NLP, speech processing, and full-stack ML deployment.
