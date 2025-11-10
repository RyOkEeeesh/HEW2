'use client';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';

const EXTERNAL_SHAPE = 6.5;
const THICKNESS = 0.5;
const DENT= 0.05;
const DIFFRTRNCE = 0.4;

type Material = 'metal' | 'plastic';

const materialOfColor: Record<
  Material,
  ConstructorParameters<typeof THREE.MeshStandardMaterial>[0]
> = {
  metal: { color: '#666666', metalness: 0.2, roughness: 0.8 },
  plastic: { color: '#eeeeee', metalness: 0.1, roughness: 0.8 },
};

type MeshProps = { mat: Material };

const ManholeMesh = forwardRef<THREE.Mesh, MeshProps>((props, ref) => {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);

  // 🧠 Worker はクライアント側で一度だけ生成
  const worker = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  }, []);

  useEffect(() => {
    if (!worker) return;

    const A = new THREE.Mesh(new THREE.CylinderGeometry(EXTERNAL_SHAPE, EXTERNAL_SHAPE, THICKNESS, 128));
    const B = new THREE.Mesh(new THREE.CylinderGeometry(EXTERNAL_SHAPE - DIFFRTRNCE, EXTERNAL_SHAPE - DIFFRTRNCE, THICKNESS, 128));
    B.position.y = THICKNESS - DENT;

    A.updateMatrixWorld(true);
    B.updateMatrixWorld(true);

    A.geometry.applyMatrix4(A.matrixWorld);
    B.geometry.applyMatrix4(B.matrixWorld);

    worker.postMessage({
      type: 'sub',
      obj: {
        positionA: A.geometry.attributes.position.array,
        normalA: A.geometry.attributes.normal.array,
        indexA: A.geometry.index?.array,
        positionB: B.geometry.attributes.position.array,
        normalB: B.geometry.attributes.normal.array,
        indexB: B.geometry.index?.array
      },
    });

    worker.onmessage = (e) => {
      const { success, result, error } = e.data;
      if (!success) {
        console.error('CSG worker failed:', error);
        return;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(result.position), 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(result.normal), 3));
      if (result.index) geo.setIndex(new THREE.BufferAttribute(new Uint32Array(result.index), 1));

      setGeometry(geo);
    };

    return () => worker.terminate();
  }, [worker]);

  return geometry ? (
    <mesh ref={ref} geometry={geometry}>
      <meshStandardMaterial {...materialOfColor[props.mat]} />
    </mesh>
  ) : null;
});

export default function App() {
  const manholeRef = useRef<THREE.Mesh>(null!);
  const camera = useRef<THREE.PerspectiveCamera>(null!);

  return (
    <Canvas className="customize__canvas" style={{ background: 'aliceblue', height: '100vh' }}>
      <PerspectiveCamera makeDefault ref={camera} position={[0, 20, 0]} fov={45} />
      <OrbitControls
        camera={camera.current}
        // minDistance={1}
        // maxDistance={100}
        enableRotate={true} // false
        enablePan={true}
      />
      <ambientLight color={0xffffff} intensity={1} />
      <directionalLight position={[0, 30, 0]} intensity={0.1} />
      <ManholeMesh ref={manholeRef} mat="metal" />
    </Canvas>
  );
}
