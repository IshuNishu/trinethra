// components/TranscriptInput.jsx
import { useEffect, useState } from 'react';
import { fetchSampleTranscripts } from '../utils/api';

export default function TranscriptInput({ transcript, setTranscript, onAnalyze, loading }) {
  const [samples, setSamples] = useState([]);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    fetchSampleTranscripts().then(setSamples).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setTranscript(e.target.value);
    setCharCount(e.target.value.length);
  };

  const loadSample = (sample) => {
    setTranscript(sample.text);
    setCharCount(sample.text.length);
  };

  const canAnalyze = transcript.trim().length >= 50 && !loading;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Sample loader */}
      {samples.length > 0 && (
        <div>
          <p style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Load sample transcript
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {samples.map(s => (
              <button
                key={s.id}
                onClick={() => loadSample(s)}
                style={{
                  padding: '5px 12px',
                  background: 'var(--ink-3)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  color: 'var(--text-secondary)',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => {
                  e.target.style.borderColor = 'var(--amber)';
                  e.target.style.color = 'var(--amber)';
                }}
                onMouseLeave={e => {
                  e.target.style.borderColor = 'var(--border)';
                  e.target.style.color = 'var(--text-secondary)';
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Textarea */}
      <div style={{ position: 'relative' }}>
        <textarea
          value={transcript}
          onChange={handleChange}
          placeholder="Paste the supervisor transcript here...&#10;&#10;The supervisor should speak for 10-15 minutes about the Fellow's performance. Include direct quotes, specific incidents, and behavioral observations."
          style={{
            width: '100%',
            minHeight: '260px',
            padding: '16px',
            background: 'var(--ink-2)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            lineHeight: '1.7',
            resize: 'vertical',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--amber)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
          disabled={loading}
        />
        <span style={{
          position: 'absolute', bottom: '12px', right: '14px',
          fontSize: '11px', fontFamily: 'var(--font-mono)',
          color: charCount > 15000 ? 'var(--negative)' : 'var(--text-muted)'
        }}>
          {charCount.toLocaleString()} chars
        </span>
      </div>

      {/* Run button */}
      <button
        onClick={onAnalyze}
        disabled={!canAnalyze}
        style={{
          alignSelf: 'flex-start',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 28px',
          background: canAnalyze ? 'var(--amber)' : 'var(--ink-3)',
          color: canAnalyze ? 'var(--ink)' : 'var(--text-muted)',
          border: 'none',
          borderRadius: 'var(--radius)',
          fontFamily: 'var(--font-display)',
          fontWeight: '700',
          fontSize: '14px',
          letterSpacing: '0.04em',
          cursor: canAnalyze ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s',
          transform: 'none',
        }}
        onMouseEnter={e => { if (canAnalyze) e.currentTarget.style.transform = 'translateY(-1px)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
      >
        {loading ? (
          <>
            <span style={{
              width: '14px', height: '14px',
              border: '2px solid var(--ink)',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              display: 'inline-block',
              animation: 'spin 0.7s linear infinite'
            }} />
            Analyzing...
          </>
        ) : (
          <>
            ▶ Run Analysis
          </>
        )}
      </button>

      {loading && (
        <p style={{
          fontSize: '13px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)',
          animation: 'pulse 2s ease infinite'
        }}>
          Running transcript through local LLM — this may take 30-60 seconds depending on your hardware...
        </p>
      )}
    </div>
  );
}
