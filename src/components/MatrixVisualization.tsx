import React from 'react';

export default function MatrixVisualization({
  matrix,
  highlight,
  seqA,
  seqB,
  params,
  orderMap,
  step = Infinity,
}: {
  matrix: number[][];
  highlight?: Array<[number, number]>;
  seqA?: string;
  seqB?: string;
  params?: { match: number; mismatch: number; gap: number };
  orderMap?: Record<string, number>;
  step?: number;
}) {
  const highlightSet = new Set((highlight || []).map(([i, j]) => `${i},${j}`));

  const n = matrix.length - 1;
  const m = matrix[0]?.length - 1 || 0;

  // seqA corresponds to rows 1..n, seqB to cols 1..m
  const aChars = seqA ? seqA.split('') : [];
  const bChars = seqB ? seqB.split('') : [];

  // flatten matrix to find range for color scaling
  const flat = matrix.flat();
  const min = Math.min(...flat);
  const max = Math.max(...flat);

  function scoreToColor(val: number) {
    // Symmetric mapping around zero so negatives -> green->yellow, positives -> yellow->red
    const maxAbs = Math.max(Math.abs(min), Math.abs(max));
    if (maxAbs === 0) {
      return 'rgb(255,200,0)'; // neutral yellow
    }
    const t = Math.max(-1, Math.min(1, val / maxAbs)); // -1..1

    // negative t: -1 -> green (0,160,0), 0 -> yellow (255,200,0)
    if (t <= 0) {
      const u = (t + 1) / 1; // map -1..0 -> 0..1
      const r = Math.round((1 - u) * 0 + u * 255);
      const g = Math.round((1 - u) * 160 + u * 200);
      const b = Math.round((1 - u) * 0 + u * 0);
      return `rgb(${r},${g},${b})`;
    }

    // positive t: 0 -> yellow (255,200,0), 1 -> red (255,60,60)
    const u = t; // 0..1
    const r = Math.round(255);
    const g = Math.round((1 - u) * 200 + u * 60);
    const b = Math.round((1 - u) * 0 + u * 60);
    return `rgb(${r},${g},${b})`;
  }

  return (
    <div style={{ overflow: 'auto', maxHeight: 520 }}>
      <table style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th
              style={{
                border: '1px solid #ddd',
                padding: 6,
                background: '#f3f4f6',
                position: 'sticky',
                top: 0,
                zIndex: 3,
              }}
            />
            {Array.from({ length: m + 1 }).map((_, j) => (
              <th
                key={j}
                style={{
                  border: '1px solid #ddd',
                  padding: 6,
                  background: '#f3f4f6',
                  minWidth: 36,
                  textAlign: 'center',
                  position: 'sticky',
                  top: 0,
                  zIndex: 2,
                }}
              >
                {j === 0 ? '-' : bChars[j - 1]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              <th
                style={{
                  border: '1px solid #ddd',
                  padding: 6,
                  background: '#f3f4f6',
                  textAlign: 'center',
                  position: 'sticky',
                  left: 0,
                  zIndex: 2,
                }}
              >
                {i === 0 ? '-' : aChars[i - 1]}
              </th>
              {row.map((cell, j) => {
                const show = true; // always show full matrix
                // compute contributions for tooltip
                let diag = Number.NEGATIVE_INFINITY;
                let up = Number.NEGATIVE_INFINITY;
                let left = Number.NEGATIVE_INFINITY;
                if (i > 0 && j > 0) {
                  const s = aChars[i - 1] === bChars[j - 1] ? (params?.match ?? 1) : (params?.mismatch ?? -1);
                  diag = matrix[i - 1][j - 1] + s;
                } else if (i === 0 && j > 0) {
                  // first row: left only
                  left = matrix[i][j - 1] + (params?.gap ?? -1);
                } else if (j === 0 && i > 0) {
                  up = matrix[i - 1][j] + (params?.gap ?? -1);
                }
                if (i > 0) up = Math.max(up, matrix[i - 1][j] + (params?.gap ?? -1));
                if (j > 0) left = Math.max(left, matrix[i][j - 1] + (params?.gap ?? -1));

                const tooltip = `cell(${i},${j}) value=${cell}\ndiag=${isFinite(diag) ? diag : 'NA'} up=${isFinite(up) ? up : 'NA'} left=${isFinite(left) ? left : 'NA'}`;

                return (
                  <td
                    key={j}
                    title={tooltip}
                    style={{
                      border: '1px solid #ddd',
                      padding: 6,
                      background: highlightSet.has(`${i},${j}`) ? '#fffae6' : (show ? scoreToColor(cell) : '#f8f9fb'),
                      minWidth: 36,
                      textAlign: 'center',
                      color: show ? '#000' : '#999',
                    }}
                  >
                    {show ? cell : ''}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
