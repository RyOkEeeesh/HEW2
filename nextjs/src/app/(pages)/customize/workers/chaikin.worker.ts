/// <reference lib='webworker' />

import { ChaikinMsg } from '../constants';

function chaikin({ points, iterations = 2 }: ChaikinMsg) {
  let len = points.length;
  if (len < 4) return points; // 点が2つ未満なら何もしない

  // 1. 最大必要サイズを事前に見積もる
  // 1回ごとに頂点数 N -> 2N-2 になる。
  // iterations回後の頂点数 = (N - 2) * 2^iterations + 2
  let maxPoints = (len / 2 - 2) * Math.pow(2, iterations) + 2;
  let bufA = new Float32Array(maxPoints * 2);
  let bufB = new Float32Array(maxPoints * 2);

  // 初回データをコピー
  bufA.set(points);
  let currentBuf = bufA;
  let nextBuf = bufB;
  let currentLen = len;

  for (let i = 0; i < iterations; i++) {
    const numPoints = currentLen / 2;
    let nextIdx = 0;

    // 始点固定
    nextBuf[nextIdx++] = currentBuf[0];
    nextBuf[nextIdx++] = currentBuf[1];

    // 中間点の補間（ループ内の計算を極限までシンプルに）
    for (let j = 0; j < numPoints - 1; j++) {
      const i0 = j << 1;
      const i1 = i0 + 2;
      
      const p0x = currentBuf[i0];
      const p0y = currentBuf[i0 + 1];
      const p1x = currentBuf[i1];
      const p1y = currentBuf[i1 + 1];

      // Q = 0.75*P0 + 0.25*P1
      // R = 0.25*P0 + 0.75*P1
      if (j > 0) {
        nextBuf[nextIdx++] = p0x * 0.75 + p1x * 0.25;
        nextBuf[nextIdx++] = p0y * 0.75 + p1y * 0.25;
      }
      if (j < numPoints - 2) {
        nextBuf[nextIdx++] = p0x * 0.25 + p1x * 0.75;
        nextBuf[nextIdx++] = p0y * 0.25 + p1y * 0.75;
      }
    }

    // 終点固定
    nextBuf[nextIdx++] = currentBuf[currentLen - 2];
    nextBuf[nextIdx++] = currentBuf[currentLen - 1];

    // バッファを入れ替え
    let temp = currentBuf;
    currentBuf = nextBuf;
    nextBuf = temp;
    currentLen = nextIdx;
  }

  // 最後に実際に使った分だけを切り出す（新たなメモリ確保ではなくViewを返す）
  // ただし転送(Transfer)を確実にするため、sliceではなく正確なサイズのコピーを作成
  return currentBuf.slice(0, currentLen);
}

self.onmessage = (e: MessageEvent<ChaikinMsg>) => {
  const result = chaikin(e.data);
  // result.bufferを渡すことでゼロコピー転送
  self.postMessage({ success: true, result }, [result.buffer]);
};