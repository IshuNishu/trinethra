// components/AnalysisPanels.jsx — KPI mapping, gap analysis, follow-up questions
import { useState } from 'react';
import { Section } from './EvidencePanel';

// ── KPI Mapping ──────────────────────────────────────────────────────────────
export function KpiMapping({ kpis }) {
  return (
    <Section title="KPI Mapping" subtitle="Business impact areas connected to this Fellow's work" delay="0.15s">
      {kpis.length === 0 ? (
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          No KPI connections identified in this transcript.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {kpis.map((k, i) => (
            <div key={i} style={{
              padding: '12px 14px',
              background: 'var(--ink-3)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              animation: 'slideIn 0.3s ease both',
              animationDelay: `${i * 0.06}s`
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <span style={{
                  minWidth: '24px', height: '24px',
                  background: 'var(--amber-glow)',
                  border: '1px solid rgba(245,158,11,0.2)',
                  borderRadius: '4px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '10px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--amber)',
                  fontWeight: '600'
                }}>
                  K{i + 1}
                </span>
                <div>
                  <p style={{ fontSize: '13px', fontWeight: '600', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '4px' }}>
                    {k.kpi}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.55' }}>
                    {k.relevance}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

// ── Gap Analysis ─────────────────────────────────────────────────────────────
export function GapAnalysis({ gaps }) {
  return (
    <Section title="Gap Analysis" subtitle="Assessment dimensions not covered in this transcript" delay="0.2s">
      <div style={{
        padding: '10px 14px',
        background: 'var(--amber-glow)',
        border: '1px solid rgba(245,158,11,0.15)',
        borderRadius: 'var(--radius)',
        marginBottom: '14px',
        fontSize: '12px',
        fontFamily: 'var(--font-mono)',
        color: 'var(--amber)',
        lineHeight: '1.5'
      }}>
        ⚠ These gaps do not mean the Fellow performed poorly — they mean the supervisor's transcript lacked information. Use follow-up questions to fill these.
      </div>

      {gaps.length === 0 ? (
        <p style={{ fontSize: '13px', color: 'var(--positive)', fontFamily: 'var(--font-mono)' }}>
          ✓ Transcript covers all major assessment dimensions.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {gaps.map((g, i) => (
            <div key={i} style={{
              padding: '10px 14px',
              background: 'var(--ink-3)',
              border: '1px solid rgba(245,158,11,0.1)',
              borderLeft: '3px solid var(--amber)',
              borderRadius: 'var(--radius)',
              animation: 'slideIn 0.3s ease both',
              animationDelay: `${i * 0.05}s`
            }}>
              <p style={{ fontSize: '13px', fontFamily: 'var(--font-display)', fontWeight: '600', color: 'var(--amber)', marginBottom: '4px' }}>
                {g.dimension}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                {g.reason}
              </p>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

// ── Follow-up Questions ───────────────────────────────────────────────────────
export function FollowupQuestions({ questions }) {
  const [copied, setCopied] = useState(null);

  const copyAll = () => {
    const text = questions.map((q, i) => `${i + 1}. ${q.question}\n   (Targets: ${q.targets_gap})`).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied('all');
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Section title="Suggested Follow-up Questions" subtitle="For the intern to ask in the next supervisor call" delay="0.25s">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
        <button onClick={copyAll} style={{
          padding: '5px 12px',
          background: 'var(--ink-3)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          color: copied === 'all' ? 'var(--positive)' : 'var(--text-secondary)',
          fontSize: '12px',
          fontFamily: 'var(--font-mono)',
          cursor: 'pointer',
          transition: 'color 0.2s',
        }}>
          {copied === 'all' ? '✓ Copied!' : 'Copy all'}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {questions.map((q, i) => (
          <div key={i} style={{
            padding: '12px 14px',
            background: 'var(--ink-3)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            animation: 'slideIn 0.3s ease both',
            animationDelay: `${i * 0.06}s`,
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
          }}>
            <span style={{
              minWidth: '22px', height: '22px',
              background: 'var(--ink-4)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
              flexShrink: 0,
              marginTop: '1px'
            }}>
              {i + 1}
            </span>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: '1.6', marginBottom: '6px' }}>
                {q.question}
              </p>
              <p style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                Targets: <span style={{ color: 'var(--amber)' }}>{q.targets_gap}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
