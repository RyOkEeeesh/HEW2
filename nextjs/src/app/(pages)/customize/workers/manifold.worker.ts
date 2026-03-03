/// <reference lib='webworker' />

import type { ManifoldAtrr, ManifoldMsg } from '../constants';

// 1. import の前に Module を定義して、WASMの場所を強制的に教える
(self as any).Module = {
  locateFile: (path: string) => {
    if (path.endsWith('.wasm')) {
      // 相対パス '/' ではなく、完全な URL を返す
      return `${self.location.origin}/manifold.wasm`;
    }
    return path;
  }
};

// 2. その後に import する (これにより Module 設定が読み込まれる)
import ManholeModule, { type Manifold } from 'manifold-3d';

const setupManifold = async () => {
  // すでに Module に設定を入れているので、ここでは引数なしで呼ぶか、同じ設定を渡す
  const module = await ManholeModule((self as any).Module);
  module.setup();
  return module;
};

// --- 以下、既存のロジック ---
const manifoldPromise = setupManifold();

async function createManifold(vertProperties: Float32Array, index: Uint32Array) {
  const manifoldModule = await manifoldPromise;
  const triVerts = index || new Uint32Array(vertProperties.length / 3).map((_, i) => i);
  console.log(vertProperties, index);
  const meshOptions = {
    numProp: 3,
    vertProperties,
    triVerts,
  };
  const mesh = new manifoldModule.Mesh(meshOptions);
  return new manifoldModule.Manifold(mesh);
}

self.onmessage = async (e: MessageEvent<ManifoldMsg>) => {
  try {
    const { type, obj } = e.data;
    const targetM = await createManifold(obj.positionA as Float32Array, obj.indexA as Uint32Array);
    const brushM = await createManifold(obj.positionB as Float32Array, obj.indexB as Uint32Array);

    const resultM = type === 'sub' ? targetM.subtract(brushM) : type === 'union' ? targetM.add(brushM) : targetM.intersect(brushM);
    const islands = resultM.decompose() as Manifold[];

    const { result, transfer } = islands.reduce<{
      result: ManifoldAtrr[];
      transfer: ArrayBufferLike[];
    }>(
      (acc, cur) => {
        const outMeshGL = cur.getMesh();
        const position = outMeshGL.vertProperties;
        const index = outMeshGL.triVerts;
        if (position && index) {
          acc.result.push({ position, index });
          acc.transfer.push(position.buffer, index.buffer);
        }
        return acc;
      },
      { result: [], transfer: [] },
    );

    self.postMessage({ success: true, result }, transfer);

    targetM.delete();
    brushM.delete();
    resultM.delete();
    islands.forEach(i => i.delete());
  } catch (err: any) {
    console.error('Manifold Worker Error:', err);
    self.postMessage({ success: false, error: err?.message ?? 'Unknown error' });
  }
};