import * as THREE from 'three';
import { useRef, useEffect } from 'react';
import {
  CSGMsg,
  CSGResult,
  CSGType,
  IslMsg,
  IslResult,
  LineHelperResult,
  SmoothRange,
} from './constants';

const CORES = 8;
// const CORES = navigator.hardwareConcurrency || 4;

export function Vec2ToArray32(vec2: THREE.Vector2Like[]) {
  const arr = new Float32Array(vec2.length * 2);
  for (let i = 0; i < vec2.length; i++) {
    arr[i * 2] = vec2[i].x;
    arr[i * 2 + 1] = vec2[i].y;
  }
  return arr;
}

export function array32ToVec2(arr: Float32Array) {
  const vec2arr: THREE.Vector2Like[] = [];
  for (let i = 0; i < arr.length; i += 2) {
    vec2arr.push({
      x: arr[i],
      y: arr[i + 1],
    });
  }
  return vec2arr;
}

export default function useWebWorker() {
  const csgWorkerRef = useRef<Worker>(null!);
  const islWorkerRef = useRef<Worker>(null!);
  const smoothWorkersRef = useRef<Worker[]>(null!);
  const chaikinWorkerRef = useRef<Worker>(null!);

  useEffect(() => {
    const csg = new Worker(
      new URL('./workers/csg.worker.ts', import.meta.url),
      { type: 'module' },
    );
    const isl = new Worker(
      new URL('./workers/isl.worker.ts', import.meta.url),
      { type: 'module' },
    );
    const smooth = Array.from(
      { length: CORES },
      () =>
        new Worker(new URL('./workers/smooth.worker.ts', import.meta.url), {
          type: 'module',
        }),
    );
    const chaikin = new Worker(
      new URL('./workers/chaikin.worker.ts', import.meta.url),
      { type: 'module' },
    );
    csgWorkerRef.current = csg;
    islWorkerRef.current = isl;
    smoothWorkersRef.current = smooth;
    chaikinWorkerRef.current = chaikin;
    return () => {
      csg.terminate();
      isl.terminate();
      smooth.forEach(w => w.terminate());
      chaikin.terminate();
    };
  }, []);

  function postCsgWorker(
    geoA: THREE.BufferGeometry,
    geoB: THREE.BufferGeometry,
    type: CSGType,
  ): Promise<CSGResult> {
    return new Promise((resolve, reject) => {
      const CSGWorker = csgWorkerRef.current;
      if (!CSGWorker) return reject(new Error('CSGWorker not initialized'));

      const handleMessage = (e: MessageEvent<CSGResult>) => {
        CSGWorker.removeEventListener('message', handleMessage);
        CSGWorker.removeEventListener('error', handleError);
        if (e.data.success) resolve(e.data);
        else reject(new Error(e.data.error || 'CSG calculation failed'));
      };

      const handleError = (err: ErrorEvent) => {
        CSGWorker.removeEventListener('message', handleMessage);
        CSGWorker.removeEventListener('error', handleError);
        reject(err);
      };

      CSGWorker.addEventListener('message', handleMessage);
      CSGWorker.addEventListener('error', handleError);

      const indexA = geoA.index ? geoA.index.array.slice() : undefined;
      const indexB = geoB.index ? geoB.index.array.slice() : undefined;

      const msg: CSGMsg = {
        type,
        obj: {
          positionA: geoA.attributes.position.array.slice(),
          normalA: geoA.attributes.normal.array.slice(),
          indexA: indexA,
          positionB: geoB.attributes.position.array.slice(),
          normalB: geoB.attributes.normal.array.slice(),
          indexB: indexB,
        },
      };

      const transfer: ArrayBufferLike[] = [
        msg.obj.positionA.buffer,
        msg.obj.normalA.buffer,
        msg.obj.positionB.buffer,
        msg.obj.normalB.buffer,
      ];
      if (msg.obj.indexA) transfer.push(msg.obj.indexA.buffer);
      if (msg.obj.indexB) transfer.push(msg.obj.indexB.buffer);

      CSGWorker.postMessage(msg, transfer);
    });
  }

  function postIslWorker(mesh: THREE.Mesh): Promise<IslResult> {
    return new Promise((resolve, reject) => {
      const islWorker = islWorkerRef.current;
      if (!islWorker) return reject(new Error('IslWorker not initialized'));

      const handleMessage = (e: MessageEvent<IslResult>) => {
        islWorker.removeEventListener('message', handleMessage);
        islWorker.removeEventListener('error', handleError);
        if (e.data.success) resolve(e.data);
        else reject(new Error('IslWorker calculation failed'));
      };

      const handleError = (err: ErrorEvent) => {
        islWorker.removeEventListener('message', handleMessage);
        islWorker.removeEventListener('error', handleError);
        reject(err);
      };

      islWorker.addEventListener('message', handleMessage);
      islWorker.addEventListener('error', handleError);

      const geo = mesh.geometry.clone();

      const msg: IslMsg = {
        positions: geo.attributes.position.array.slice(),
        normals: geo.attributes.normal.array.slice(),
      };
      const transfer: ArrayBufferLike[] = [
        msg.positions.buffer,
        msg.normals.buffer,
      ];

      islWorker.postMessage(msg, transfer);
    });
  }

  function useSmoothWorker(
    worker: Worker,
    points: Float32Array,
    range?: SmoothRange,
  ): Promise<Float32Array> {
    return new Promise(resolve => {
      const handleMessage = (e: MessageEvent<LineHelperResult>) => {
        worker.removeEventListener('message', handleMessage);
        resolve(e.data.result);
      };
      worker.addEventListener('message', handleMessage);
      worker.postMessage({ points, range }, [points.buffer]);
    });
  }

  async function singleSmooth(arr: Float32Array) {
    const worker = smoothWorkersRef.current[0];
    if (!worker) return arr;
    return await useSmoothWorker(worker, arr);
  }

  async function postSmoothWorker(points: THREE.Vector2Like[]): Promise<THREE.Vector2Like[]> {
    const arr = Vec2ToArray32(points);
    const totalPoints = arr.length / 2;
    if (totalPoints < 100) {
      const result = await singleSmooth(arr);
      return array32ToVec2(result);
    }

    const workers = smoothWorkersRef.current;
    if (workers.find(w => w === null)) return points;
    const pointsPerWorker = Math.ceil(totalPoints / CORES);
    const promises = [];

    for (let i = 0; i < CORES; i++) {
      // 【のりしろを前後2点に】
      const startIdx = Math.max(0, i * pointsPerWorker - 2);
      const endIdx = Math.min(totalPoints - 1, (i + 1) * pointsPerWorker + 1);
      const subPoints = arr.slice(startIdx * 2, (endIdx + 1) * 2);

      // 【採用範囲の計算】
      // 最初の点から数えて、自分の担当が何セグメント目から始まるか
      const cutStart = i === 0 ? 0 : i * pointsPerWorker - startIdx;
      // 自分の担当分が何セグメントあるか
      const count =
        i === CORES - 1
          ? totalPoints - 1 - i * pointsPerWorker
          : pointsPerWorker;

      const range: SmoothRange = {
        cutStart,
        count,
        isLast: i === CORES - 1,
      };

      promises.push(useSmoothWorker(workers[i], subPoints, range));
    }

    const results = await Promise.all(promises);
    const totalLen = results.reduce((acc, r) => acc + r.length, 0);
    const combined = new Float32Array(totalLen);
    let offset = 0;
    for (const res of results) {
      combined.set(res, offset);
      offset += res.length;
    }

    return array32ToVec2(combined);
  }

  function postChaikin(points: THREE.Vector2Like[]): Promise<THREE.Vector2Like[]> {
    return new Promise(resolve => {
      const chaikinWorker = chaikinWorkerRef.current;
      if (!chaikinWorker) resolve(points);
      const arr = Vec2ToArray32(points);
      const handleMessage = (e: MessageEvent<LineHelperResult>) => {
        chaikinWorker.removeEventListener('message', handleMessage);
        resolve(array32ToVec2(e.data.result));
      };
      chaikinWorker.addEventListener('message', handleMessage);
      chaikinWorker.postMessage({ points: arr }, [arr.buffer]);
    })
  }

  return { postCsgWorker, postIslWorker, postSmoothWorker, postChaikin };
}
