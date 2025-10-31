import { CSG } from 'three-csg-ts';
import * as THREE from 'three';

// --- 型定義 ---
export type CSGType = 'union' | 'sub' | 'intersect';

export type msgData = {
  type: CSGType;
  obj: {
    geoA: THREE.BufferGeometryJSON;
    geoB: THREE.BufferGeometryJSON;
  };
};

self.onmessage = (e: MessageEvent<msgData>) => {
  try {
    const { type, obj } = e.data;

    const loader = new THREE.BufferGeometryLoader();
    const geoA = loader.parse(obj.geoA);
    const geoB = loader.parse(obj.geoB);

    const meshA = new THREE.Mesh(geoA);
    const meshB = new THREE.Mesh(geoB);

    meshA.updateMatrixWorld();
    meshB.updateMatrixWorld();
    geoA.applyMatrix4(meshA.matrixWorld);
    geoB.applyMatrix4(meshB.matrixWorld);

    const result = type === 'union'
    ? CSG.union(meshA, meshB)
    : type === 'sub'
      ? CSG.subtract(meshA, meshB)
      : CSG.intersect(meshA, meshB);

    const resultGeo = result.geometry.toNonIndexed();
    const json = resultGeo.toJSON();

    const positionAttr = resultGeo.getAttribute('position');
    const normalAttr = resultGeo.getAttribute('normal');

    const transfer: ArrayBufferLike[] = [];
    if (positionAttr && positionAttr.array?.buffer) transfer.push(positionAttr.array.buffer);
    if (normalAttr && normalAttr.array?.buffer) transfer.push(normalAttr.array.buffer);

    self.postMessage({ success: true, result: json }, {transfer});
  } catch (err: any) {
    console.error('CSG worker error:', err);
    self.postMessage({
      success: false,
      error: err?.message ?? 'Unknown error',
    });
  }
};
