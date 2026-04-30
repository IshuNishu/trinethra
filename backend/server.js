// server.js — Trinethra Backend API
// Express + Node.js, no external DB needed (stateless per-request)

const express = require('express');
const cors = require('cors');
const { buildAnalysisPrompt } = require('./prompt');
const { analyzeTranscript, checkOllamaHealth } = require('./ollama');
const sampleTranscripts = require('./sample-transcripts.json');
const rubric = require('./rubric.json');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json({ limit: '50kb' }));

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', async (req, res) => {
  const ollamaStatus = await checkOllamaHealth();
  res.json({
    server: 'ok',
    ollama: ollamaStatus
  });
});

// ─── Get Sample Transcripts ───────────────────────────────────────────────────
app.get('/api/transcripts', (req, res) => {
  res.json(sampleTranscripts.transcripts.map(t => ({
    id: t.id,
    label: t.label,
    supervisor: t.supervisor,
    fellow: t.fellow,
    duration_weeks: t.duration_weeks,
    text: t.text
  })));
});

// ─── Get Rubric ───────────────────────────────────────────────────────────────
app.get('/api/rubric', (req, res) => {
  res.json(rubric.rubric);
});

// ─── Main Analysis Endpoint ───────────────────────────────────────────────────
app.post('/api/analyze', async (req, res) => {
  const { transcript } = req.body;

  if (!transcript || typeof transcript !== 'string') {
    return res.status(400).json({ error: 'transcript field is required and must be a string' });
  }

  if (transcript.trim().length < 50) {
    return res.status(400).json({ error: 'Transcript is too short to analyze meaningfully' });
  }

  if (transcript.length > 20000) {
    return res.status(400).json({ error: 'Transcript exceeds maximum length of 20,000 characters' });
  }

  try {
    const prompt = buildAnalysisPrompt(transcript);
    const result = await analyzeTranscript(prompt);

    res.json({
      success: true,
      analysis: result.data,
      meta: {
        transcriptLength: transcript.length,
        analyzedAt: new Date().toISOString()
      }
    });

  } catch (err) {
    console.error('[Analysis Error]', err.message);

    if (err.message.includes('Cannot reach Ollama') || err.message.includes('Ollama API error')) {
      return res.status(503).json({
        error: 'Ollama is not available. Please make sure Ollama is running and the model is pulled.',
        details: err.message
      });
    }

    if (err.message.includes('JSON') || err.message.includes('parse')) {
      return res.status(422).json({
        error: 'The LLM returned unstructured output after retries. Try again or use a different model.',
        details: err.message
      });
    }

    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

app.listen(PORT, () => {
  console.log(`\n🔬 Trinethra Backend running on http://localhost:${PORT}`);
  console.log(`   POST /api/analyze      — run transcript analysis`);
  console.log(`   GET  /api/health       — check Ollama status`);
  console.log(`   GET  /api/transcripts  — load sample transcripts`);
  console.log(`   GET  /api/rubric       — get rubric data\n`);
});
