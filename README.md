# Trinethra — Supervisor Feedback Analyzer
**DeepThought PDGMS · Software Developer Internship Assignment**

A web application that takes a supervisor transcript, runs it through a local LLM (Ollama), and produces a structured analysis draft that a psychology intern can review, edit, and finalize.

> **The AI suggests. The intern decides.**

---

## Quick Start

### Prerequisites

- Node.js 18+ installed
- Ollama installed and running ([ollama.com](https://ollama.com))

### 1. Install Ollama & Pull Model

```bash
# Install from https://ollama.com (download for your OS)
# Then pull the model:
ollama pull llama3.2

# Verify Ollama is running:
curl http://localhost:11434/api/tags
```

### 2. Start the Backend

```bash
cd backend
npm install
npm start
# Server runs on http://localhost:3001
```

### 3. Start the Frontend

```bash
cd frontend
npm install
npm start
# App opens at http://localhost:3000
```

### 4. Use the App

1. Open `http://localhost:3000`
2. Check the **Ollama status indicator** (top right) — it should show green
3. Paste a transcript or click a **sample transcript** button to load one
4. Click **Run Analysis**
5. Review each section — accept, edit, or dismiss individual findings

---

## Model Choice: `llama3.2` (3B)

I chose `llama3.2` (Llama 3.2 3B) for the following reasons:

- **Fits on most laptops** — 3B parameters runs well on 8 GB RAM
- **Good instruction following** — reliably returns structured JSON when given a clear schema
- **Fast enough for this workflow** — 30-60 seconds per transcript is acceptable for intern use
- **Alternative**: `mistral` (7B) produces slightly better output but requires 16 GB RAM

To use a different model, set the env var before starting the backend:
```bash
OLLAMA_MODEL=mistral npm start
```

---

## Architecture

```
Browser (React)
    │
    │  POST /api/analyze { transcript }
    ▼
Express Backend (Node.js, port 3001)
    │  Builds structured prompt (prompt.js)
    │
    │  POST http://localhost:11434/api/generate
    ▼
Ollama (local, llama3.2)
    │  Returns raw text (hopefully JSON)
    │
    ▼
JSON extraction + validation + retry (ollama.js)
    │
    ▼
Structured analysis → Frontend
```

**Frontend** (`/frontend`): React 18, no UI library — hand-written CSS variables for consistency. Components: `TranscriptInput`, `ScoreGauge`, `EvidencePanel`, `AnalysisPanels`, `OllamaStatus`.

**Backend** (`/backend`): Express.js, two modules — `prompt.js` (builds the LLM prompt) and `ollama.js` (sends request, parses/retries JSON extraction).

**No database** — the app is stateless. Each analysis is done in-memory per request. This is intentional for the MVP scope.

---

## Design Challenges Tackled

### Challenge 1: One Prompt or Many?

**Decision: One structured prompt with explicit JSON schema.**

I chose a single prompt approach for MVP because:
- 10-minute intern workflow doesn't tolerate 4 sequential LLM calls (each taking 30-60s)
- A well-designed schema prompt produces consistent output for transcripts of this length
- Simpler coordination — no inter-request state to manage

The prompt injects the full rubric, KPI definitions, and assessment dimensions, then specifies an exact JSON schema the model must follow. Temperature is set to `0.2` to maximize consistency.

Trade-off acknowledged: multi-prompt would give better per-section quality. This is noted in "What I'd improve."

### Challenge 2: Structured Output Reliability

**Decision: Four-layer extraction strategy with retry-on-parse-failure.**

The `extractJSON()` function tries in order:
1. Direct `JSON.parse()` on the raw response
2. Strip markdown code fences, parse again
3. Regex match the first `{...}` block
4. Apply common LLM JSON fixes (trailing commas, unquoted keys) then parse

If extraction fails, the backend retries once with a stricter instruction appended to the prompt. After 2 failed attempts it returns a 422 with a user-visible error message.

### Challenge 4: Showing Uncertainty / Preventing Automation Bias

**Decision: Persistent "AI DRAFT" badging + explicit intern action buttons.**

Every analysis section is visually marked as an AI draft. The score section has three intern actions: Accept, Edit, Reject. Evidence items have a per-item dismiss button. A top banner reminds the intern: "The AI suggests; you decide."

The UI never uses language like "the Fellow scored 7" — it says "Suggested Score: 7."

### Challenge 5: Gap Detection

**Decision: Instruct the LLM to reason about absence, with dimension checklist.**

The prompt explicitly lists all 8 assessment dimensions and instructs the model to identify which ones have **no evidence** in the transcript. This frames gap detection as a structured subtraction task rather than open-ended reasoning, which local 3B models handle better.

---

## What I'd Improve With More Time

1. **Side-by-side transcript view** — Show the original transcript alongside the analysis so the intern can verify quotes without scrolling. Clicking a quote would highlight the source text.

2. **Multi-prompt architecture** — Run separate focused prompts for evidence extraction, scoring, and gap analysis. Cache intermediate results so re-running one section is fast.

3. **Persistent analysis history** — SQLite or local JSON store so interns can compare analyses across multiple calls with the same supervisor.

4. **Confidence indicators** — Ask the LLM to rate its own confidence per finding (high/medium/low) and display this as visual weight in the UI.

5. **Export to PDF** — One-click export of the finalized analysis as a structured report for PDGMS records.

---

## Project Structure

```
trinethra/
├── backend/
│   ├── server.js           # Express API routes
│   ├── prompt.js           # LLM prompt construction
│   ├── ollama.js           # Ollama integration + JSON parsing
│   ├── rubric.json         # Fellow assessment rubric (1-10)
│   ├── sample-transcripts.json
│   └── package.json
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── App.jsx         # Root component + layout
│   │   ├── index.js
│   │   ├── index.css       # Design system (CSS variables)
│   │   ├── components/
│   │   │   ├── OllamaStatus.jsx
│   │   │   ├── TranscriptInput.jsx
│   │   │   ├── ScoreGauge.jsx
│   │   │   ├── EvidencePanel.jsx
│   │   │   └── AnalysisPanels.jsx
│   │   └── utils/
│   │       └── api.js
│   └── package.json
└── README.md
```

---

## Assumptions Made

- The intern is working on a desktop browser (no mobile optimization)
- Transcripts are pasted manually (no audio/file upload — out of scope for MVP)
- One analysis at a time (no queue or batch processing)
- Ollama runs on the same machine as the backend (localhost:11434)

---

## Internship Assignment

**Role**: Software Developer Intern — DeepThought  
**Assignment**: Trinethra Module — Supervisor Feedback Analyzer  
**Stack**: React + Node/Express + Ollama (llama3.2)
