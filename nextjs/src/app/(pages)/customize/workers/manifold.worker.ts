/// <reference lib='webworker' />

import setupManifold, { type Manifold } from 'manifold-3d';
import type { CSGMsg, CSGResult } from '../constants';

// Manifoldの初期化Promise
const manifoldPromise = setupManifold();

/**
 * 転送されてきた型付き配列からManifoldオブジェクトを作成する
 */
async function createManifold(manifoldModule: any, pos: Float32Array, index?: Uint32Array) {
  const { Manifold } = manifoldModule;

  // indexがない場合は 0, 1, 2... のシーケンシャルなインデックスを作成
  const triVerts = index || new Uint32Array(pos.length / 3).map((_, i) => i);

  const meshGL = {
    numProp: 3,
    triVerts: triVerts,
    vertProperties: pos,
  };

  return new Manifold(meshGL);
}

self.onmessage = async (e: MessageEvent<CSGMsg>) => {
  try {
    const { type, obj } = e.data;
    const manifoldModule = await manifoldPromise;

    // 1. ターゲットとブラシをManifold化
    // 転送されてきたデータは TypedArray なのでそのまま流用
    const targetM = await createManifold(
      manifoldModule,
      obj.positionA as Float32Array,
      obj.indexA as Uint32Array,
    );
    const brushM = await createManifold(
      manifoldModule,
      obj.positionB as Float32Array,
      obj.indexB as Uint32Array,
    );

    // 2. CSG操作の実行
    let resultM;
    if (type === 'sub') {
      resultM = targetM.subtract(brushM);
    } else if (type === 'union') {
      resultM = targetM.add(brushM);
    } else {
      resultM = targetM.intersect(brushM);
    }

    // 3. 島分け (Decompose)
    // これにより、離れたメッシュが個別のManifoldオブジェクトの配列になる
    const islands = resultM.decompose() as Manifold[];

    // 4. 各島をThree.jsで扱える形式に変換
    const resultIslands = islands.map(island => {
      const outMeshGL = island.getMesh();
      // Manifoldから取り出した直後のデータ
      return {
        position: outMeshGL.vertProperties as Float32Array,
        index: outMeshGL.triVerts as Uint32Array,
        // Manifoldは法線を保持しないため、フロント側で computeVertexNormals() する
        normal: new Float32Array(0),
      };
    });

    // 5. 転送設定 (ゼロコピーで高速にメインスレッドへ返す)
    const transfer: ArrayBufferLike[] = [];
    resultIslands.forEach(isl => {
      transfer.push(isl.position.buffer);
      if (isl.index) transfer.push(isl.index.buffer);
    });

    self.postMessage(
      {
        success: true,
        islands: resultIslands, // 複数の島を配列で返す
      },
      transfer,
    );

    // メモリ解放 (WASM側のメモリリーク防止)
    targetM.delete();
    brushM.delete();
    resultM.delete();
    islands.forEach(i => i.delete());
  } catch (err: any) {
    console.error('Manifold Worker Error:', err);
    self.postMessage({
      success: false,
      error: err?.message ?? 'Unknown error',
    });
  }
};
