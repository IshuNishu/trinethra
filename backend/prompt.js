// prompt.js — Prompt engineering for Trinethra's LLM analysis
// Design decision: ONE structured prompt with explicit JSON schema
// Rationale: Multiple prompts = slower + harder to coordinate for intern workflow.
// Instead, we use a strict schema + retry-on-parse-failure strategy.

const rubric = require('./rubric.json');

function buildAnalysisPrompt(transcript) {
  const rubricText = Object.entries(rubric.rubric.levels)
    .map(([range, data]) => `  ${range} (${data.label}): ${data.description}`)
    .join('\n');

  const dimensions = rubric.rubric.dimensions.map((d, i) => `  ${i + 1}. ${d}`).join('\n');

  const kpis = [
    'Dispatch & Delivery Efficiency',
    'Inventory Accuracy',
    'Production Throughput',
    'Quality & Defect Rate',
    'Workforce Attendance & Productivity',
    'Cost Reduction',
    'Customer Satisfaction & Retention',
    'Process Compliance & Documentation'
  ].map((k, i) => `  KPI${i + 1}: ${k}`).join('\n');

  return `You are a psychology intern assistant at DeepThought, an execution consulting firm. You help analyze supervisor feedback about Fellows (operating consultants placed inside manufacturing companies).

Your job is to analyze the following supervisor transcript and return a STRUCTURED JSON analysis. Do not include any commentary, explanation, or text outside the JSON. Return ONLY valid JSON.

RUBRIC (1-10 scale):
${rubricText}

ASSESSMENT DIMENSIONS (check each one):
${dimensions}

BUSINESS KPIs:
${kpis}

TRANSCRIPT:
"""
${transcript}
"""

Return ONLY this JSON structure (no markdown, no backticks, no commentary):
{
  "evidence": [
    {
      "quote": "exact quote from the transcript",
      "sentiment": "positive" | "negative" | "neutral",
      "dimension": "which assessment dimension this maps to",
      "insight": "one sentence explaining what this reveals about the Fellow"
    }
  ],
  "rubric_score": {
    "score": <number 1-10>,
    "label": "<rubric level label>",
    "justification": "<one paragraph citing specific evidence quotes that led to this score>"
  },
  "kpi_mapping": [
    {
      "kpi": "<KPI name>",
      "relevance": "<one sentence explaining how the Fellow's work connects to this KPI>"
    }
  ],
  "gap_analysis": [
    {
      "dimension": "<assessment dimension NOT covered>",
      "reason": "<why this dimension appears absent from the transcript>"
    }
  ],
  "followup_questions": [
    {
      "question": "<specific question the intern should ask in the next call>",
      "targets_gap": "<which gap or dimension this question addresses>"
    }
  ]
}

Rules:
- Extract 3-6 evidence quotes. Use EXACT words from the transcript, not paraphrases.
- Score must be a number between 1 and 10.
- Map to 1-3 KPIs maximum — only those directly supported by evidence.
- List ONLY dimensions that are genuinely absent or unaddressed in the transcript.
- Generate exactly 3-5 follow-up questions, each targeting a specific gap.
- Return valid JSON only. No trailing commas. No comments inside JSON.`;
}

module.exports = { buildAnalysisPrompt };
