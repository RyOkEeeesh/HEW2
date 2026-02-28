/// <reference lib='webworker' />

import type { IslMsg } from '../constants';

function separateIslands({ positions, normals }: IslMsg) {
  const numFaces = positions.length / 9;
  const faceVisited = new Uint8Array(numFaces);
  const islands: { position: Float32Array; normal: Float32Array }[] = [];

  const vertexToFaces = new Map<bigint, number[]>();
  const precision = 10000;

  for (let i = 0; i < numFaces; i++) {
    for (let v = 0; v < 3; v++) {
      const x = BigInt(Math.round(positions[i * 9 + v * 3] * precision)) & 0xFFFFFFFFn;
      const y = BigInt(Math.round(positions[i * 9 + v * 3 + 1] * precision)) & 0xFFFFFFFFn;
      const z = BigInt(Math.round(positions[i * 9 + v * 3 + 2] * precision)) & 0xFFFFFFFFn;
      const key = (x << 64n) | (y << 32n) | z;
      
      let faces = vertexToFaces.get(key);
      if (!faces) {
        faces = [];
        vertexToFaces.set(key, faces);
      }
      faces.push(i);
    }
  }

  for (let i = 0; i < numFaces; i++) {
    if (faceVisited[i]) continue;

    const currentIslandFaces: number[] = [];
    const queue = [i];
    let head = 0;
    faceVisited[i] = 1;

    while (head < queue.length) {
      const faceIdx = queue[head++];
      currentIslandFaces.push(faceIdx);

      for (let v = 0; v < 3; v++) {
        const x = BigInt(Math.round(positions[faceIdx * 9 + v * 3] * precision)) & 0xFFFFFFFFn;
        const y = BigInt(Math.round(positions[faceIdx * 9 + v * 3 + 1] * precision)) & 0xFFFFFFFFn;
        const z = BigInt(Math.round(positions[faceIdx * 9 + v * 3 + 2] * precision)) & 0xFFFFFFFFn;
        const key = (x << 64n) | (y << 32n) | z;

        const neighborFaces = vertexToFaces.get(key);
        if (neighborFaces) {
          for (let k = 0; k < neighborFaces.length; k++) {
            const nFace = neighborFaces[k];
            if (faceVisited[nFace] === 0) {
              faceVisited[nFace] = 1;
              queue.push(nFace);
            }
          }
        }
      }
    }

    const pos = new Float32Array(currentIslandFaces.length * 9);
    const norm = new Float32Array(currentIslandFaces.length * 9);
    for (let j = 0; j < currentIslandFaces.length; j++) {
      const fIdx = currentIslandFaces[j];
      const offset = fIdx * 9;
      const targetOffset = j * 9;
      pos.set(positions.subarray(offset, offset + 9), targetOffset);
      norm.set(normals.subarray(offset, offset + 9), targetOffset);
    }
    islands.push({ position: pos, normal: norm });
  }
  return islands;
}

self.onmessage = (e: MessageEvent<IslMsg>) => {
  const result = separateIslands(e.data);
  const transfer = result.flatMap(isl => [isl.position.buffer, isl.normal.buffer]);
  self.postMessage({ success: true, result }, transfer);
};