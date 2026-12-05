# ResumeAI — AI-Powered Resume Analyzer

An AI-powered resume analyzer that gives instant ATS scoring, formatting feedback, keyword suggestions, and missing skills — all from a single PDF upload.

Built with React, Express.js, and the Gemini API.

---

## Features

- **ATS Score** — Realistic 0–100 score based on ATS compatibility, clarity, and structure
- **Formatting Suggestions** — Actionable tips on layout, sections, and readability
- **Keyword Improvements** — Role-relevant keywords you should add
- **Missing Skills** — Skills commonly expected for your field that aren't in your resume
- **Overall Feedback** — 2–4 sentence honest summary from the AI
- **Drag & Drop Upload** — PDF upload with client + server-side validation
- **Rate Limited** — Protected against API abuse (10 analyses / 15 min per IP)
- **Demo Mode** — Works without a Gemini key using `MOCK_AI=true`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Tailwind CSS 4, Vite 8 |
| Backend | Node.js, Express 5 |
| AI | Google Gemini API (`gemini-3.8-flash` by default) |
| PDF Parsing | `pdf-parse` v2 |
| File Upload | Multer (memory storage) |
| Rate Limiting | `express-rate-limit` |

---

## Project Structure

```
.
├── README.md
├── .gitignore
└── AI-Resume-Analyzer/
    ├── backend/
    │   ├── config/
    │   │   └── env.js              # Startup env variable validation
    │   ├── controllers/
    │   │   └── analyze.controller.js
    │   ├── middleware/
    │   │   ├── error.middleware.js
    │   │   ├── rateLimit.middleware.js
    │   │   └── upload.middleware.js
    │   ├── routes/
    │   │   ├── analyze.routes.js
    │   │   └── health.routes.js
    │   ├── services/
    │   │   ├── ai.service.js
    │   │   └── pdf.service.js
    │   ├── utils/prompt.js
    │   ├── .env.example
    │   └── server.js
    └── frontend/
        ├── public/
        ├── src/
        │   ├── components/
        │   ├── config/api.js       # Backend URL config
        │   ├── utils/mapAnalysis.js
        │   ├── App.jsx
        │   └── main.jsx
        ├── .env.example
        └── vite.config.js
```

---

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- A [Google Gemini API key](https://aistudio.google.com/apikey) (free tier works)

### 1. Clone the repo

```bash
git clone https://github.com/VenomousVoid/ResumeAI.git
```

### 2. Set up the backend

```bash
cd AI-Resume-Analyzer/backend
npm install
cp .env.example .env
```

Open `backend/.env` and fill in your Gemini API key:

```env
GEMINI_API_KEY=your_key_here
```

Start the backend:

```bash
npm run dev
# Server running at http://localhost:5000
```

### 3. Set up the frontend in a second terminal

```bash
cd AI-Resume-Analyzer/frontend
npm install
cp .env.example .env
npm run dev
# App running at http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173), upload a PDF resume, and click **Analyze resume**.
`VITE_API_URL` defaults to `http://localhost:5000`, so no frontend `.env` edit is needed for local use.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `GEMINI_API_KEY` | Yes* | — | Google AI Studio API key |
| `NODE_ENV` | No | `development` | Set to `production` on the server |
| `PORT` | No | `5000` | Port the server listens on |
| `FRONTEND_URL` | No | `http://localhost:5173` | Allowed CORS origin(s) — comma-separated for multiple |
| `GEMINI_MODEL` | No | `gemini-3.8-flash` | Override the default Gemini model |
| `MOCK_AI` | No | — | Set to `true` to skip Gemini and return sample data |

*Required unless `MOCK_AI=true`.

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | No | `http://localhost:5000` | Full URL of the backend API |

---

## API Reference

### `GET /api/health`

Returns server status. Use this to verify the backend is running.

```json
{
  "success": true,
  "message": "Backend is running",
  "version": "full-pipeline-v1",
  "timestamp": "2026-05-26T10:00:00.000Z"
}
```

### `POST /api/analyze`

Analyzes a resume PDF.

**Request:** `multipart/form-data`
| Field | Type | Description |
|---|---|---|
| `resume` | File (PDF) | The resume to analyze. Max 5MB. |

**Success response (`200`):**
```json
{
  "success": true,
  "message": "Resume analyzed successfully",
  "data": {
    "fileName": "my-resume.pdf",
    "atsScore": 78,
    "formattingSuggestions": ["Use consistent section headings.", "..."],
    "keywordImprovements": ["Add role-specific keywords.", "..."],
    "missingSkills": ["AWS/GCP", "CI/CD tooling", "..."],
    "feedback": "Strong foundation. Add metrics to quantify your impact."
  }
}
```

**Error responses:**
| Status | Cause |
|---|---|
| `400` | Invalid request, unsupported file, file too large, or unreadable PDF |
| `422` | PDF contains fewer than 50 characters of readable text (for example, a scanned image PDF) |
| `429` | Rate limit exceeded (10 analyses / 15 min per IP) or Gemini quota exhausted |
| `401` / `403` | Gemini authentication or permission failure |
| `404` | Configured Gemini model is not found or available |
| `500` / `502` / `503` | Gemini upstream service failure or malformed response |
| `504` | Gemini request timed out (60s limit) |

---

## Security

- **CORS** — Only the configured `FRONTEND_URL` origin is allowed. Wildcard `*` is never used.
- **Rate limiting** — 200 req/15 min globally; 10 analyses/15 min on the analyze endpoint.
- **File validation** — Three layers: browser `accept` attribute → Multer MIME filter → PDF magic byte check (`%PDF` header). A renamed `.exe` or `.jpg` is rejected.
- **File size** — Hard 5MB limit enforced by Multer before the buffer is read.
- **Memory storage** — Files are held in RAM only, never written to disk. No cleanup needed.
- **Env validation** — Server refuses to start if `GEMINI_API_KEY` is missing.
- **Error sanitization** — In production, 500 errors return a generic message. Internal details stay in server logs only.

---

## Deployment

The frontend is a static Vite site; the backend is a separate Node.js service. For a Render/Railway backend, set the service root to `AI-Resume-Analyzer/backend`, install with `npm install`, and start with `npm start`. Configure `GEMINI_API_KEY`, `NODE_ENV=production`, and `FRONTEND_URL` in the hosting dashboard; the platform provides `PORT`. Production does not require a local `.env` file.

For Vercel, set the project root to `AI-Resume-Analyzer/frontend`, build with `npm run build`, and publish `dist`. Set `VITE_API_URL` to the backend's full origin (no trailing slash). Vite embeds this value at build time, so rebuild after changing it. Set `FRONTEND_URL` on the backend to the deployed frontend origin so CORS allows the browser request.

## Demo Mode

If your Gemini quota is exceeded or you want to demo offline, add this to `backend/.env`:

```env
MOCK_AI=true
```

The backend will return a realistic sample analysis without calling Gemini at all.

---

## How It Works

```
1. User uploads PDF
        │
2. Multer parses multipart body
   → validates MIME type + magic bytes
   → stores buffer in memory (no disk write)
        │
3. pdf-parse extracts plain text from the buffer
        │
4. Text is injected into a structured Gemini prompt
   requesting strict JSON output
        │
5. Gemini returns JSON analysis
   → parsed, normalized, validated
        │
6. Backend returns flat JSON response
        │
7. Frontend maps response → renders
   ATS score ring + 3 suggestion cards
```
