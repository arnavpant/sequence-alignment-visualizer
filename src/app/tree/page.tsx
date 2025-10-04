"use client";
import React, { useState } from 'react';
import TreeInput from '../../components/TreeInput';
import TreeControls from '../../components/TreeControls';
import TreeVisualizer from '../../components/TreeVisualizer';
import { parseFasta, distanceMatrix, upgma, neighborJoining } from '../../../lib/tree';

export default function TreePage() {
  const [input, setInput] = useState('>seq1\nGATTACA\n>seq2\nGAT-ACA\n>seq3\nGCTTACA');
  const [method, setMethod] = useState('upgma');
  const [model, setModel] = useState('jc');
  const [tree, setTree] = useState<any>(null);

  function build() {
    try {
      const seqs = parseFasta(input);
      const mat = distanceMatrix(seqs, model as any);
      const t = method === 'upgma' ? upgma(seqs, mat) : neighborJoining(seqs, mat);
      setTree(t);
    } catch (e: any) {
      alert(e.message || String(e));
    }
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>Phylogenetic Tree Builder</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <TreeInput value={input} onChange={setInput} />
          <TreeControls method={method} setMethod={setMethod} model={model} setModel={setModel} onBuild={build} />
        </div>
        <div>
          <TreeVisualizer tree={tree} />
        </div>
      </div>
    </main>
  );
}
