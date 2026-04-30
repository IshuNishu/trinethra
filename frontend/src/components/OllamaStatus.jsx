// components/OllamaStatus.jsx
import { useEffect, useState } from 'react';
import { checkHealth } from '../utils/api';

export default function OllamaStatus() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    checkHealth().then(setStatus).catch(() =>
      setStatus({ server: 'error', ollama: { ok: false, error: 'Backend not running' } })
    );
  }, []);

  if (!status) return null;

  const ollamaOk = status.ollama?.ok;
  const modelOk = status.ollama?.modelAvailable;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      padding: '8px 14px',
      background: 'var(--ink-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      fontSize: '12px',
      fontFamily: 'var(--font-mono)',
    }}>
      <StatusDot ok={ollamaOk} label={ollamaOk ? 'Ollama running' : 'Ollama offline'} />
      {ollamaOk && (
        <StatusDot ok={modelOk} label={modelOk
          ? `Model: ${status.ollama.activeModel}`
          : `Model not found — run: ollama pull ${status.ollama.activeModel}`}
        />
      )}
      {!ollamaOk && (
        <span style={{ color: 'var(--negative)', fontSize: '11px' }}>
          {status.ollama.error}
        </span>
      )}
    </div>
  );
}

function StatusDot({ ok, label }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: ok ? 'var(--positive)' : 'var(--negative)' }}>
      <span style={{
        width: 7, height: 7,
        borderRadius: '50%',
        background: ok ? 'var(--positive)' : 'var(--negative)',
        display: 'inline-block',
        animation: ok ? 'none' : 'pulse 1.5s ease infinite'
      }} />
      {label}
    </span>
  );
}
