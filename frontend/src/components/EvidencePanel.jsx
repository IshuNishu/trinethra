// components/EvidencePanel.jsx — Evidence quotes with sentiment tags
import { useState } from 'react';

const SENTIMENT_STYLES = {
  positive: { color: 'var(--positive)', bg: 'var(--positive-bg)', border: 'rgba(52,211,153,0.2)', icon: '↑' },
  negative: { color: 'var(--negative)', bg: 'var(--negative-bg)', border: 'rgba(248,113,113,0.2)', icon: '↓' },
  neutral:  { color: 'var(--neutral)',  bg: 'var(--neutral-bg)',  border: 'rgba(148,163,184,0.2)', icon: '→' },
};

export default function EvidencePanel({ evidence }) {
  const [dismissed, setDismissed] = useState(new Set());
  const [filter, setFilter] = useState('all');

  const visible = evidence.filter(e =>
    !dismissed.has(e.quote) &&
    (filter === 'all' || e.sentiment === filter)
  );

  const counts = {
    positive: evidence.filter(e => e.sentiment === 'positive').length,
    negative: evidence.filter(e => e.sentiment === 'negative').length,
    neutral:  evidence.filter(e => e.sentiment === 'neutral').length,
  };

  return (
    <Section title="Extracted Evidence" subtitle={`${evidence.length} quotes identified · ${dismissed.size} dismissed by intern`} delay="0.1s">

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {['all', 'positive', 'negative', 'neutral'].map(f => {
          const active = filter === f;
          const style = f !== 'all' ? SENTIMENT_STYLES[f] : null;
          return (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '4px 12px',
              background: active ? (style?.bg || 'var(--amber-glow)') : 'var(--ink-3)',
              color: active ? (style?.color || 'var(--amber)') : 'var(--text-muted)',
              border: `1px solid ${active ? (style?.border || 'rgba(245,158,11,0.3)') : 'var(--border)'}`,
              borderRadius: 'var(--radius)',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}>
              {f === 'all' ? `All (${evidence.length})` :
               f === 'positive' ? `↑ Positive (${counts.positive})` :
               f === 'negative' ? `↓ Negative (${counts.negative})` :
               `→ Neutral (${counts.neutral})`}
            </button>
          );
        })}
      </div>

      {/* Evidence cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {visible.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', fontFamily: 'var(--font-mono)', padding: '12px' }}>
            No evidence in this category.
          </p>
        )}
        {visible.map((e, i) => {
          const s = SENTIMENT_STYLES[e.sentiment] || SENTIMENT_STYLES.neutral;
          return (
            <div key={i} style={{
              padding: '14px 16px',
              background: 'var(--ink-3)',
              border: `1px solid ${s.border}`,
              borderLeft: `3px solid ${s.color}`,
              borderRadius: 'var(--radius)',
              animation: 'slideIn 0.3s ease both',
              animationDelay: `${i * 0.04}s`,
              position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <span style={{
                  fontSize: '10px', padding: '2px 8px',
                  background: s.bg, color: s.color,
                  border: `1px solid ${s.border}`,
                  borderRadius: '4px',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase'
                }}>
                  {s.icon} {e.sentiment}
                </span>
                <button
                  onClick={() => setDismissed(prev => new Set([...prev, e.quote]))}
                  title="Dismiss this evidence"
                  style={{
                    background: 'none', border: 'none',
                    color: 'var(--text-muted)', cursor: 'pointer',
                    fontSize: '14px', padding: '0 4px',
                    lineHeight: 1
                  }}
                >×</button>
              </div>

              {/* Quote */}
              <blockquote style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                color: 'var(--text-primary)',
                lineHeight: '1.65',
                fontStyle: 'italic',
                margin: '0 0 10px 0',
                paddingLeft: '12px',
                borderLeft: 'none',
              }}>
                "{e.quote}"
              </blockquote>

              {/* Dimension + insight */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <p style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                  <span style={{ color: s.color }}>Dimension:</span> {e.dimension}
                </p>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {e.insight}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {dismissed.size > 0 && (
        <button
          onClick={() => setDismissed(new Set())}
          style={{
            marginTop: '10px',
            background: 'none', border: 'none',
            color: 'var(--text-muted)', cursor: 'pointer',
            fontSize: '12px', fontFamily: 'var(--font-mono)',
            textDecoration: 'underline'
          }}
        >
          Restore {dismissed.size} dismissed item{dismissed.size > 1 ? 's' : ''}
        </button>
      )}
    </Section>
  );
}

export function Section({ title, subtitle, delay = '0s', children }) {
  return (
    <div style={{
      background: 'var(--ink-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '20px 24px',
      animation: 'fadeUp 0.4s ease both',
      animationDelay: delay,
    }}>
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontWeight: '700',
          fontSize: '15px',
          color: 'var(--text-primary)',
          letterSpacing: '0.02em',
        }}>
          {title}
        </h3>
        {subtitle && (
          <p style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginTop: '2px' }}>
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}
