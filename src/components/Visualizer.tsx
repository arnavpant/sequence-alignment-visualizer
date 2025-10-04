"use client";
import React, { useMemo, useState } from 'react';
import SequenceInput from './SequenceInput';
import AlgorithmSelector from './AlgorithmSelector';
import ParameterControls from './ParameterControls';
import MatrixVisualization from './MatrixVisualization';
import AlignmentResults from './AlignmentResults';
import { align } from '../../lib/alignment';

export default function Visualizer() {
  const [a, setA] = useState('GATTACA');
  const [b, setB] = useState('GCATGCU');
  const [algorithm, setAlgorithm] = useState<'needleman-wunsch' | 'smith-waterman'>('needleman-wunsch');
  const [params, setParams] = useState({ match: 1, mismatch: -1, gap: -1 });

  const result = useMemo(() => {
    return align(a.trim().toUpperCase(), b.trim().toUpperCase(), params.match, params.mismatch, params.gap, algorithm);
  }, [a, b, params.match, params.mismatch, params.gap, algorithm]);

  // animation removed: matrix will always show all cells and update live

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
      <div>
        <SequenceInput label="Sequence A" value={a} onChange={setA} />
        <SequenceInput label="Sequence B" value={b} onChange={setB} />
  <AlgorithmSelector value={algorithm} onChange={(v: string) => setAlgorithm(v as 'needleman-wunsch' | 'smith-waterman')} />
        <ParameterControls match={params.match} mismatch={params.mismatch} gap={params.gap} onChange={setParams} />
        <AlignmentResults alignedA={result.alignedA} alignedB={result.alignedB} score={result.score} identity={result.identity} />
      </div>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Scoring Matrix</h3>
        </div>
        <MatrixVisualization matrix={result.matrix} highlight={result.path} seqA={a.trim().toUpperCase()} seqB={b.trim().toUpperCase()} params={params} />
      </div>
    </div>
  );
}
