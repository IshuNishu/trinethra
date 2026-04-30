// utils/api.js — API helpers for Trinethra frontend

const BASE = '';  // proxied to localhost:3001 via package.json proxy

export async function runAnalysis(transcript) {
  const res = await fetch(`${BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Analysis failed');
  return data;
}

export async function fetchSampleTranscripts() {
  const res = await fetch(`${BASE}/api/transcripts`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load transcripts');
  return data;
}

export async function checkHealth() {
  const res = await fetch(`${BASE}/api/health`);
  return res.json();
}
