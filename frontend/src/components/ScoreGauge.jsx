// components/ScoreGauge.jsx — Visual rubric score display
export default function ScoreGauge({ score, label, justification, reviewed, onEdit }) {
  const pct = (score / 10) * 100;
  const color = score >= 7 ? 'var(--positive)' : score >= 5 ? 'var(--amber)' : 'var(--negative)';

  return (
    <div style={{
      background: 'var(--ink-2)',
      border: `1px solid ${reviewed ? 'var(--positive)' : 'var(--border)'}`,
      borderRadius: 'var(--radius-lg)',
      padding: '20px 24px',
      animation: 'fadeUp 0.4s ease both',
      animationDelay: '0.05s',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <p style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>
            Suggested Score
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '48px', fontFamily: 'var(--font-display)', fontWeight: '800', color, lineHeight: 1 }}>
              {score}
            </span>
            <span style={{ fontSize: '20px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>/10</span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-display)', fontWeight: '600', marginTop: '4px' }}>
            {label}
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
          {!reviewed ? (
            <DraftBadge />
          ) : (
            <span style={{ fontSize: '11px', padding: '3px 8px', background: 'var(--positive-bg)', color: 'var(--positive)', border: '1px solid var(--positive)', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>
              ✓ Reviewed
            </span>
          )}
        </div>
      </div>

      {/* Score bar */}
      <div style={{
        height: '6px',
        background: 'var(--ink-4)',
        borderRadius: '3px',
        overflow: 'hidden',
        marginBottom: '16px'
      }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: color,
          borderRadius: '3px',
          transition: 'width 0.8s ease',
          boxShadow: `0 0 8px ${color}40`
        }} />
      </div>

      {/* Scale reference */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        {['Not Functional', 'Below Exp.', 'Meets Basic', 'Strong', 'Exceptional'].map((l, i) => (
          <span key={i} style={{
            fontSize: '10px', fontFamily: 'var(--font-mono)',
            color: Math.round(score / 2) - 1 === i ? 'var(--amber)' : 'var(--text-muted)'
          }}>
            {l}
          </span>
        ))}
      </div>

      {/* Justification */}
      <div style={{
        padding: '12px 14px',
        background: 'var(--ink-3)',
        borderRadius: 'var(--radius)',
        borderLeft: `3px solid ${color}`,
      }}>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.65' }}>
          {justification}
        </p>
      </div>

      {/* Intern action */}
      {!reviewed && (
        <div style={{ marginTop: '14px', display: 'flex', gap: '8px' }}>
          <ActionButton label="Accept Score" variant="accept" onClick={() => onEdit('accept')} />
          <ActionButton label="Edit Score" variant="neutral" onClick={() => onEdit('edit')} />
          <ActionButton label="Reject" variant="reject" onClick={() => onEdit('reject')} />
        </div>
      )}
    </div>
  );
}

function DraftBadge() {
  return (
    <span style={{
      fontSize: '10px', padding: '3px 8px',
      background: 'var(--amber-glow)',
      color: 'var(--amber)',
      border: '1px solid rgba(245,158,11,0.3)',
      borderRadius: '4px',
      fontFamily: 'var(--font-mono)',
      letterSpacing: '0.06em'
    }}>
      AI DRAFT
    </span>
  );
}

function ActionButton({ label, variant, onClick }) {
  const colors = {
    accept: { bg: 'var(--positive-bg)', color: 'var(--positive)', border: 'rgba(52,211,153,0.2)' },
    neutral: { bg: 'var(--ink-3)', color: 'var(--text-secondary)', border: 'var(--border)' },
    reject: { bg: 'var(--negative-bg)', color: 'var(--negative)', border: 'rgba(248,113,113,0.2)' },
  };
  const c = colors[variant];
  return (
    <button onClick={onClick} style={{
      padding: '6px 14px',
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      borderRadius: 'var(--radius)',
      fontSize: '12px',
      fontFamily: 'var(--font-mono)',
      cursor: 'pointer',
    }}>
      {label}
    </button>
  );
}
