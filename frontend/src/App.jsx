// App.jsx — Trinethra: Supervisor Feedback Analyzer
// DeepThought — Software Developer Internship Assignment
import { useState } from 'react';
import './index.css';

import OllamaStatus from './components/OllamaStatus';
import TranscriptInput from './components/TranscriptInput';
import ScoreGauge from './components/ScoreGauge';
import EvidencePanel from './components/EvidencePanel';
import { KpiMapping, GapAnalysis, FollowupQuestions } from './components/AnalysisPanels';
import { runAnalysis } from './utils/api';

export default function App() {
  const [transcript, setTranscript] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [scoreReviewed, setScoreReviewed] = useState(false);
  const [meta, setMeta] = useState(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setAnalysis(null);
    setScoreReviewed(false);
    setMeta(null);

    try {
      const result = await runAnalysis(transcript);
      setAnalysis(result.analysis);
      setMeta(result.meta);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* ── Header ── */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '16px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(13,17,23,0.9)',
        backdropFilter: 'blur(8px)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>👁</span>
              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontWeight: '800',
                fontSize: '20px',
                color: 'var(--text-primary)',
                letterSpacing: '-0.01em',
              }}>
                Trinethra
              </h1>
              <span style={{
                fontSize: '10px',
                padding: '2px 8px',
                background: 'var(--amber-glow)',
                color: 'var(--amber)',
                border: '1px solid rgba(245,158,11,0.2)',
                borderRadius: '4px',
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.08em'
              }}>
                PDGMS · INTERNAL
              </span>
            </div>
            <p style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginTop: '2px' }}>
              Supervisor Feedback Analyzer — DeepThought
            </p>
          </div>
        </div>
        <OllamaStatus />
      </header>

      {/* ── Main Content ── */}
      <main style={{ flex: 1, maxWidth: '900px', margin: '0 auto', width: '100%', padding: '32px 24px' }}>

        {/* ── Intern context banner ── */}
        <div style={{
          padding: '12px 16px',
          background: 'var(--ink-2)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          marginBottom: '28px',
          fontSize: '12px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)',
          lineHeight: '1.5',
          animation: 'fadeUp 0.3s ease both',
        }}>
          <span style={{ color: 'var(--amber)' }}>ℹ AI DRAFT MODE:</span> All outputs below are AI-generated suggestions. As the intern, you review and finalize each section. The AI suggests; you decide.
        </div>

        {/* ── Input section ── */}
        <section style={{ marginBottom: '32px' }}>
          <SectionHeading number="01" title="Supervisor Transcript" />
          <TranscriptInput
            transcript={transcript}
            setTranscript={setTranscript}
            onAnalyze={handleAnalyze}
            loading={loading}
          />
        </section>

        {/* ── Error ── */}
        {error && (
          <div style={{
            padding: '14px 16px',
            background: 'var(--negative-bg)',
            border: '1px solid rgba(248,113,113,0.2)',
            borderRadius: 'var(--radius)',
            marginBottom: '24px',
            animation: 'fadeUp 0.3s ease both',
          }}>
            <p style={{ fontSize: '13px', color: 'var(--negative)', fontFamily: 'var(--font-mono)' }}>
              ✕ {error}
            </p>
            {error.includes('Ollama') && (
              <div style={{ marginTop: '10px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.8' }}>
                <p style={{ marginBottom: '4px' }}>Troubleshooting steps:</p>
                <p>1. Download Ollama from <code style={{ color: 'var(--amber)' }}>ollama.com</code> and install it</p>
                <p>2. Run: <code style={{ color: 'var(--amber)' }}>ollama pull llama3.2</code></p>
                <p>3. Ollama should start automatically — or run: <code style={{ color: 'var(--amber)' }}>ollama serve</code></p>
                <p>4. Try the analysis again</p>
              </div>
            )}
          </div>
        )}

        {/* ── Analysis Output ── */}
        {analysis && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <SectionHeading number="02" title="Analysis Output" />
              {meta && (
                <p style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                  Analyzed {new Date(meta.analyzedAt).toLocaleTimeString()} · {meta.transcriptLength.toLocaleString()} chars
                </p>
              )}
            </div>

            <ScoreGauge
              score={analysis.rubric_score.score}
              label={analysis.rubric_score.label}
              justification={analysis.rubric_score.justification}
              reviewed={scoreReviewed}
              onEdit={(action) => {
                if (action === 'accept') setScoreReviewed(true);
                else if (action === 'reject') {
                  setAnalysis(prev => ({
                    ...prev,
                    rubric_score: { ...prev.rubric_score, score: 0, label: 'Rejected by Intern', justification: 'Score rejected. Please reassess manually.' }
                  }));
                }
              }}
            />

            <EvidencePanel evidence={analysis.evidence} />
            <KpiMapping kpis={analysis.kpi_mapping} />
            <GapAnalysis gaps={analysis.gap_analysis} />
            <FollowupQuestions questions={analysis.followup_questions} />

            {/* Export note */}
            <div style={{
              padding: '12px 16px',
              background: 'var(--ink-2)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
              animation: 'fadeUp 0.4s ease both',
              animationDelay: '0.3s'
            }}>
              ✓ After reviewing all sections above, finalize your assessment in the PDGMS system. This draft is not saved automatically.
            </div>
          </section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '14px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        color: 'var(--text-muted)'
      }}>
        <span>Trinethra · DeepThought PDGMS · Internal Tool</span>
        <span>Powered by Ollama (local LLM) — no data leaves your machine</span>
      </footer>

    </div>
  );
}

function SectionHeading({ number, title }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--amber)',
        letterSpacing: '0.1em'
      }}>
        {number}
      </span>
      <h2 style={{
        fontFamily: 'var(--font-display)',
        fontWeight: '700',
        fontSize: '18px',
        color: 'var(--text-primary)',
        letterSpacing: '-0.01em'
      }}>
        {title}
      </h2>
      <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
    </div>
  );
}
