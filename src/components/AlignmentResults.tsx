import React from 'react';

export default function AlignmentResults({
  alignedA,
  alignedB,
  score,
  identity,
}: {
  alignedA: string;
  alignedB: string;
  score: number;
  identity: number;
}) {
  return (
    <div style={{ marginTop: 12 }}>
      <h3>Results</h3>
      <div>
        <strong>Score:</strong> {score}
      </div>
      <div>
        <strong>Identity:</strong> {identity}%
      </div>
      <pre style={{ background: '#f6f8fa', padding: 8 }}>{alignedA}</pre>
      <pre style={{ background: '#f6f8fa', padding: 8 }}>{alignedB}</pre>
    </div>
  );
}
