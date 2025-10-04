import React from 'react';

export default function ParameterControls({
  match,
  mismatch,
  gap,
  onChange,
}: {
  match: number;
  mismatch: number;
  gap: number;
  onChange: (p: { match: number; mismatch: number; gap: number }) => void;
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: 'block', fontWeight: 600 }}>Scoring</label>
      <div style={{ display: 'flex', gap: 8 }}>
        <div>
          <div>Match</div>
          <input
            type="number"
            value={match}
            onChange={(e) => onChange({ match: Number(e.target.value), mismatch, gap })}
          />
        </div>
        <div>
          <div>Mismatch</div>
          <input
            type="number"
            value={mismatch}
            onChange={(e) => onChange({ match, mismatch: Number(e.target.value), gap })}
          />
        </div>
        <div>
          <div>Gap</div>
          <input
            type="number"
            value={gap}
            onChange={(e) => onChange({ match, mismatch, gap: Number(e.target.value) })}
          />
        </div>
      </div>
    </div>
  );
}
