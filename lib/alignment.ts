export type Algorithm = 'needleman-wunsch' | 'smith-waterman';

export type Cell = {
  score: number;
  i: number;
  j: number;
};

export type AlignmentResult = {
  matrix: number[][];
  path: Array<[number, number]>; // coordinates i,j in matrix
  alignedA: string;
  alignedB: string;
  score: number;
  identity: number; // percent identity
};

function max3(a: number, b: number, c: number) {
  return Math.max(a, b, c);
}

export function align(
  a: string,
  b: string,
  match = 1,
  mismatch = -1,
  gap = -1,
  algorithm: Algorithm = 'needleman-wunsch'
): AlignmentResult {
  const A = a.split('');
  const B = b.split('');
  const n = A.length;
  const m = B.length;

  const matrix: number[][] = Array.from({ length: n + 1 }, () =>
    new Array(m + 1).fill(0)
  );

  // traceback pointers: 'diag','up','left'
  const ptr: Array<Array<string | null>> = Array.from({ length: n + 1 }, () =>
    new Array(m + 1).fill(null)
  );

  const isLocal = algorithm === 'smith-waterman';

  // init
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (i === 0 && j === 0) {
        matrix[i][j] = 0;
      } else if (i === 0) {
        matrix[i][j] = isLocal ? 0 : matrix[i][j - 1] + gap;
        ptr[i][j] = isLocal ? null : 'left';
      } else if (j === 0) {
        matrix[i][j] = isLocal ? 0 : matrix[i - 1][j] + gap;
        ptr[i][j] = isLocal ? null : 'up';
      }
    }
  }

  let maxScore = -Infinity;
  let maxPos: [number, number] = [0, 0];

  // fill
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const s = A[i - 1] === B[j - 1] ? match : mismatch;
      const diag = matrix[i - 1][j - 1] + s;
      const up = matrix[i - 1][j] + gap;
      const left = matrix[i][j - 1] + gap;
  const cellScore = max3(diag, up, left);
  let choice: string | null = null;
      if (cellScore === diag) choice = 'diag';
      else if (cellScore === up) choice = 'up';
      else choice = 'left';

      if (isLocal && cellScore < 0) {
        matrix[i][j] = 0;
        ptr[i][j] = null;
      } else {
        matrix[i][j] = cellScore;
        ptr[i][j] = choice;
      }

      if (isLocal) {
        if (matrix[i][j] > maxScore) {
          maxScore = matrix[i][j];
          maxPos = [i, j];
        }
      }
    }
  }

  if (!isLocal) {
    maxScore = matrix[n][m];
    maxPos = [n, m];
  }

  // traceback
  const path: Array<[number, number]> = [];
  let [ci, cj] = maxPos;
  while (ci > 0 || cj > 0) {
    if (isLocal && matrix[ci][cj] === 0) break;
    path.push([ci, cj]);
    const p = ptr[ci][cj];
    if (!p) break;
    if (p === 'diag') {
      ci -= 1;
      cj -= 1;
    } else if (p === 'up') {
      ci -= 1;
    } else {
      cj -= 1;
    }
  }

  // Build aligned sequences
  const alignedA: string[] = [];
  const alignedB: string[] = [];
  // reverse path to reconstruct; but simpler: perform standard traceback building
  let i = maxPos[0];
  let j = maxPos[1];
  while (i > 0 || j > 0) {
    if (isLocal && matrix[i][j] === 0) break;
    const p = ptr[i][j];
    if (!p) break;
    if (p === 'diag') {
      alignedA.push(A[i - 1]);
      alignedB.push(B[j - 1]);
      i -= 1;
      j -= 1;
    } else if (p === 'up') {
      alignedA.push(A[i - 1]);
      alignedB.push('-');
      i -= 1;
    } else {
      alignedA.push('-');
      alignedB.push(B[j - 1]);
      j -= 1;
    }
  }

  alignedA.reverse();
  alignedB.reverse();

  const alignedAStr = alignedA.join('');
  const alignedBStr = alignedB.join('');

  // identity
  let matches = 0;
  let total = 0;
  for (let k = 0; k < alignedAStr.length; k++) {
    const ca = alignedAStr[k];
    const cb = alignedBStr[k];
    if (ca === '-' || cb === '-') continue;
    total++;
    if (ca === cb) matches++;
  }
  const identity = total === 0 ? 0 : Math.round((matches / total) * 100);

  return {
    matrix,
    path,
    alignedA: alignedAStr,
    alignedB: alignedBStr,
    score: maxScore,
    identity,
  };
}
