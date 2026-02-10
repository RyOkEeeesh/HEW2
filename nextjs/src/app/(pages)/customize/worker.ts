import * as THREE from 'three';
import { useRef, useEffect } from 'react';
import { CSGMsg, CSGResult, CSGType, IslMsg, IslResult, LineResult } from './constants';

export default function useWebWorker() {
  const csgWorkerRef = useRef<Worker | null>(null);
  const islWorkerRef = useRef<Worker | null>(null);
  const lineWorkerRef = useRef<Worker | null>(null);

  useEffect(() => {
    const csg = new Worker(new URL('./workers/csg.worker.ts', import.meta.url), { type: 'module' });
    const isl = new Worker(new URL('./workers/isl.worker.ts', import.meta.url), { type: 'module' });
    const line = new Worker(new URL('./workers/line.worker.ts', import.meta.url), { type: 'module' });
    csgWorkerRef.current = csg;
    islWorkerRef.current = isl;
    lineWorkerRef.current = line;
    return () => {
      csg.terminate();
      isl.terminate();
      line.terminate();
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

      islWorker?.postMessage(msg, transfer);
    });
  }

  function postLineWorker(points: THREE.Vector2Like): Promise<LineResult> {
    return new Promise((resolve, reject) => {
      const lineWorker = lineWorkerRef.current;
      if (!lineWorker) return reject(new Error('LineWorker not initialized'));
      
    })
  }

  return { postCsgWorker, postIslWorker };
}
