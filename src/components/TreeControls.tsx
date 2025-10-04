import React from 'react';

export default function TreeControls({
  method,
  setMethod,
  model,
  setModel,
  onBuild,
}: {
  method: string;
  setMethod: (m: string) => void;
  model: string;
  setModel: (s: string) => void;
  onBuild: () => void;
}) {
  return (
    <div style={{ marginTop: 8 }}>
      <label style={{ display: 'block', fontWeight: 600 }}>Method</label>
      <select value={method} onChange={(e) => setMethod(e.target.value)}>
        <option value="upgma">UPGMA</option>
        <option value="nj">Neighbor-Joining</option>
      </select>

      <label style={{ display: 'block', fontWeight: 600, marginTop: 8 }}>Distance model</label>
      <select value={model} onChange={(e) => setModel(e.target.value)}>
        <option value="p">p-distance</option>
        <option value="jc">Jukes-Cantor</option>
      </select>

      <div style={{ marginTop: 8 }}>
        <button onClick={onBuild}>Build tree</button>
      </div>
    </div>
  );
}
