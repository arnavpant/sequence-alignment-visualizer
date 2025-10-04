import React from 'react';

export default function TreeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label style={{ fontWeight: 600 }}>Aligned FASTA input</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={8} style={{ width: '100%', fontFamily: 'monospace' }} />
    </div>
  );
}
