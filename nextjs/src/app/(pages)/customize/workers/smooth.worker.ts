/// <reference lib='webworker' />

import { SmoothMsg } from '../constants';

const CHUNK_SIZE = 300;

/**
 * イベントループに制御を戻すためのユーティリティ
 */
const yieldControl = () => new Promise(resolve => setTimeout(resolve, 0));

async function smooth(
  { points, segments = 5, range }: SmoothMsg,
  taskId: number, // 今実行中のタスクID
  taskRef: { id: number }, // 常に最新のタスクIDを参照するためのオブジェクト
) {
const len = points.length / 2;
  if (len < 2) return points;

// ⭕️ 正しい判定（false || true を避ける）
  const cutStart = range ? range.cutStart : 0;
  const count = range ? range.count : len - 1;
  const isLast = range ? range.isLast : true;

  // 結果のサイズを計算
  const resultLen = count * segments + (isLast ? 1 : 0);
  const result = new Float32Array(resultLen * 2);
  let writeIdx = 0;

  for (let i = 0; i < len - 1; i++) {
    if (taskId !== taskRef.id) return points; // 中断
    if (i > 0 && i % CHUNK_SIZE === 0) await yieldControl();
    // 採用範囲内かどうか判定
    const shouldExport = (i >= cutStart && i < cutStart + count);

    // スプライン計算自体は「のりしろ」を含めて全区間で行う（接線を正しく出すため）
    const i0 = (i === 0 ? i : i - 1) * 2;
    const i1 = i * 2;
    const i2 = (i + 1) * 2;
    const i3 = (i + 2 >= len ? i + 1 : i + 2) * 2;

    const p1x = points[i1], p1y = points[i1 + 1];
    const p0x = points[i0], p0y = points[i0 + 1];
    const p2x = points[i2], p2y = points[i2 + 1];
    const p3x = points[i3], p3y = points[i3 + 1];

    if (shouldExport) {
      for (let j = 0; j < segments; j++) {
        const t = j / segments;
        const t2 = t * t; const t3 = t2 * t;
        result[writeIdx++] = 0.5 * ((2 * p1x) + (-p0x + p2x) * t + (2 * p0x - 5 * p1x + 4 * p2x - p3x) * t2 + (-p0x + 3 * p1x - 3 * p2x + p3x) * t3);
        result[writeIdx++] = 0.5 * ((2 * p1y) + (-p0y + p2y) * t + (2 * p0y - 5 * p1y + 4 * p2y - p3y) * t2 + (-p0y + 3 * p1y - 3 * p2y + p3y) * t3);
      }
    }
  }

  // 最後のWorker、または単体実行の場合のみ、最終地点を追加
  if (isLast) {
    result[writeIdx++] = points[(len - 1) * 2];
    result[writeIdx++] = points[(len - 1) * 2 + 1];
  }

  return result;
}

const taskTracker = { id: 0 };

self.onmessage = async (e: MessageEvent<SmoothMsg>) => {
  const taskId = ++taskTracker.id;
  const result = await smooth(e.data, taskId, taskTracker);
  self.postMessage({ success: true, result }, [result.buffer]);
};
