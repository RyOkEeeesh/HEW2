/// <reference lib='webworker' />

import { LineMsg } from '../constants';

function smooth({ points, segments = 5 }: LineMsg) {
  const len = points.length / 2;
  if (len < 2) return new Float32Array(points);

  const resultLen = (len - 1) * segments + 1;
  const result = new Float32Array(resultLen * 2);
  let count = 0;

  for (let i = 0; i < len - 1; i++) {
    const i0 = (i === 0 ? i : i - 1) * 2;
    const i1 = i * 2;
    const i2 = (i + 1) * 2;
    const i3 = (i + 2 >= len ? i + 1 : i + 2) * 2;

    const p0x = points[i0], p0y = points[i0 + 1];
    const p1x = points[i1], p1y = points[i1 + 1];
    const p2x = points[i2], p2y = points[i2 + 1];
    const p3x = points[i3], p3y = points[i3 + 1];

    for (let j = 0; j < segments; j++) {
      const t = j / segments;
      const t2 = t * t;
      const t3 = t2 * t;

      result[count++] = 0.5 * (
        (2 * p1x) +
        (-p0x + p2x) * t +
        (2 * p0x - 5 * p1x + 4 * p2x - p3x) * t2 +
        (-p0x + 3 * p1x - 3 * p2x + p3x) * t3
      );
      result[count++] = 0.5 * (
        (2 * p1y) +
        (-p0y + p2y) * t +
        (2 * p0y - 5 * p1y + 4 * p2y - p3y) * t2 +
        (-p0y + 3 * p1y - 3 * p2y + p3y) * t3
      );
    }
  }

  result[count++] = points[(len - 1) * 2];
  result[count++] = points[(len - 1) * 2 + 1];
  return result;
}

function chaikin({ points, iterations = 2 }: LineMsg) {
  let current = points;

  for (let i = 0; i < iterations; i++) {
    const len = current.length / 2;
    if (len < 2) break;

    const next = new Float32Array(len * 4);
    let count = 0;

    next[count++] = current[0];
    next[count++] = current[1];

    for (let j = 0; j < len - 1; j++) {
      const p0x = current[j * 2];
      const p0y = current[j * 2 + 1];
      const p1x = current[(j + 1) * 2];
      const p1y = current[(j + 1) * 2 + 1];

      next[count++] = 0.75 * p0x + 0.25 * p1x;
      next[count++] = 0.75 * p0y + 0.25 * p1y;

      next[count++] = 0.25 * p0x + 0.75 * p1x;
      next[count++] = 0.25 * p0y + 0.75 * p1y;
    }

    next[count++] = current[(len - 1) * 2];
    next[count++] = current[(len - 1) * 2 + 1];

    current = next;
  }
  return current;
}

self.onmessage = (e: MessageEvent<LineMsg>) => {
  const { type } = e.data;
  const result = type === 'chaikin' ? chaikin(e.data) : smooth(e.data);
  self.postMessage({ success: true, result }, [result.buffer]);
}