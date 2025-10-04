import React from 'react';

export default function AlgorithmSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: 'block', fontWeight: 600 }}>Algorithm</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="needleman-wunsch">Needleman-Wunsch (global)</option>
        <option value="smith-waterman">Smith-Waterman (local)</option>
      </select>
    </div>
  );
}
