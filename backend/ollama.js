// ollama.js — Ollama API integration with structured output reliability
// Design decision: retry-on-parse-failure + regex fallback for JSON extraction
// This addresses Challenge 2 (Structured Output Reliability)

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const MODEL = process.env.OLLAMA_MODEL || 'llama3.2';
const MAX_RETRIES = 2;

async function queryOllama(prompt, attempt = 1) {
  console.log(`[Ollama] Attempt ${attempt}/${MAX_RETRIES + 1} — model: ${MODEL}`);

  const response = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      stream: false,
      options: {
        temperature: 0.2,      // Low temp = more consistent structured output
        top_p: 0.9,
        num_predict: 2048
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ollama API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return data.response;
}

function extractJSON(rawText) {
  // Strategy 1: Direct parse
  try {
    return JSON.parse(rawText.trim());
  } catch (_) {}

  // Strategy 2: Strip markdown code fences
  const stripped = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  try {
    return JSON.parse(stripped);
  } catch (_) {}

  // Strategy 3: Regex — find first { ... } block
  const match = rawText.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      return JSON.parse(match[0]);
    } catch (_) {}
  }

  // Strategy 4: Try to fix common LLM JSON mistakes
  if (match) {
    const fixed = match[0]
      .replace(/,\s*([}\]])/g, '$1')       // trailing commas
      .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // unquoted keys
      .replace(/:\s*'([^']*)'/g, ': "$1"');   // single-quoted values
    try {
      return JSON.parse(fixed);
    } catch (_) {}
  }

  return null;
}

function validateAnalysis(parsed) {
  // Verify required fields exist and have expected types
  const required = ['evidence', 'rubric_score', 'kpi_mapping', 'gap_analysis', 'followup_questions'];
  for (const field of required) {
    if (!parsed[field]) return { valid: false, missing: field };
  }
  if (typeof parsed.rubric_score.score !== 'number') {
    parsed.rubric_score.score = parseInt(parsed.rubric_score.score, 10) || 5;
  }
  // Clamp score to 1-10
  parsed.rubric_score.score = Math.max(1, Math.min(10, parsed.rubric_score.score));
  return { valid: true };
}

async function analyzeTranscript(prompt) {
  let lastRawOutput = '';

  for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
    // On retry, append a stricter instruction
    const finalPrompt = attempt === 1
      ? prompt
      : prompt + '\n\nIMPORTANT: Your previous response was not valid JSON. Return ONLY the JSON object. No other text.';

    try {
      const rawOutput = await queryOllama(finalPrompt, attempt);
      lastRawOutput = rawOutput;

      const parsed = extractJSON(rawOutput);

      if (!parsed) {
        console.warn(`[Ollama] Attempt ${attempt}: Could not extract JSON from response`);
        if (attempt <= MAX_RETRIES) continue;
        throw new Error('Failed to extract valid JSON after all retries');
      }

      const validation = validateAnalysis(parsed);
      if (!validation.valid) {
        console.warn(`[Ollama] Attempt ${attempt}: Missing field: ${validation.missing}`);
        if (attempt <= MAX_RETRIES) continue;
        throw new Error(`Analysis missing required field: ${validation.missing}`);
      }

      console.log(`[Ollama] Success on attempt ${attempt}`);
      return { success: true, data: parsed, rawOutput };

    } catch (err) {
      if (attempt > MAX_RETRIES) {
        throw err;
      }
      console.warn(`[Ollama] Attempt ${attempt} failed: ${err.message}`);
    }
  }
}

async function checkOllamaHealth() {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`);
    if (!res.ok) return { ok: false, error: 'Ollama not responding' };
    const data = await res.json();
    const models = data.models?.map(m => m.name) || [];
    const modelAvailable = models.some(m => m.startsWith(MODEL));
    return { ok: true, models, modelAvailable, activeModel: MODEL };
  } catch (err) {
    return { ok: false, error: `Cannot reach Ollama at ${OLLAMA_URL}: ${err.message}` };
  }
}

module.exports = { analyzeTranscript, checkOllamaHealth };
