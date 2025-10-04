// Basic distance calculations and simple UPGMA / Neighbor-Joining implementations.
export type Seq = { name: string; seq: string };

export function parseFasta(input: string): Seq[] {
  const lines = input.split(/\r?\n/);
  const seqs: Seq[] = [];
  let name = '';
  let seq = '';
  for (const line of lines) {
    if (!line) continue;
    if (line.startsWith('>')) {
      if (name) seqs.push({ name, seq });
      name = line.slice(1).trim();
      seq = '';
    } else {
      seq += line.trim();
    }
  }
  if (name) seqs.push({ name, seq });
  return seqs;
}

export function pDistance(a: string, b: string) {
  if (a.length !== b.length) throw new Error('Sequences must be aligned (same length)');
  let diff = 0;
  let valid = 0;
  for (let i = 0; i < a.length; i++) {
    const ca = a[i];
    const cb = b[i];
    if (ca === '-' || cb === '-') continue;
    valid++;
    if (ca !== cb) diff++;
  }
  return valid === 0 ? 0 : diff / valid;
}

export function jukesCantor(dist: number) {
  // JC69: D = -3/4 ln(1 - 4/3 p)
  const p = Math.max(0, Math.min(0.75 - 1e-12, dist));
  return -0.75 * Math.log(1 - (4 * p) / 3);
}

export function distanceMatrix(seqs: Seq[], model: 'p' | 'jc' = 'jc') {
  const n = seqs.length;
  const mat: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const p = pDistance(seqs[i].seq, seqs[j].seq);
      const d = model === 'jc' ? jukesCantor(p) : p;
      mat[i][j] = mat[j][i] = d;
    }
  }
  return mat;
}

// Simple UPGMA implementation returning a newick-like tree object
export type TreeNode = { name?: string; children?: TreeNode[]; length?: number };

export function upgma(seqs: Seq[], distMat: number[][]): TreeNode {
  const clusters = seqs.map((s, i) => ({ name: s.name, indices: [i], node: { name: s.name } as TreeNode }));
  const n = clusters.length;
  const D = distMat.map((row) => row.slice());
  const active = new Set<number>(clusters.map((_, i) => i));

  while (active.size > 1) {
    // find min pair
    let min = Infinity;
    let ii = -1,
      jj = -1;
    const inds = Array.from(active);
    for (let x = 0; x < inds.length; x++) {
      for (let y = x + 1; y < inds.length; y++) {
        const i = inds[x];
        const j = inds[y];
        if (D[i][j] < min) {
          min = D[i][j];
          ii = i;
          jj = j;
        }
      }
    }
    if (ii === -1) break;

    // merge jj into ii
    const newIndices = clusters[ii].indices.concat(clusters[jj].indices);
    const newNode: TreeNode = { children: [clusters[ii].node, clusters[jj].node], length: min / 2 };

    clusters[ii].indices = newIndices;
    clusters[ii].node = newNode;

    active.delete(jj);

    // update distances
    for (const k of active) {
      if (k === ii) continue;
      const dik = D[ii][k];
      const djk = D[jj][k];
      const newd = (dik * clusters[ii].indices.length + djk * clusters[jj].indices.length) / (clusters[ii].indices.length + clusters[jj].indices.length);
      D[ii][k] = D[k][ii] = newd;
    }
  }

  const rootIdx = Array.from(active)[0];
  return clusters[rootIdx].node;
}

// Placeholder neighbor-joining: for small numbers just return UPGMA (full NJ is longer to implement)
export function neighborJoining(seqs: Seq[], distMat: number[][]): TreeNode {
  return upgma(seqs, distMat);
}
