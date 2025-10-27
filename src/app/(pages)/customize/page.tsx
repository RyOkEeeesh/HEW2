'use client'
import { forwardRef, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';

type Material = 'metal' | 'plastic';

const materialOfColor: Record<
  Material,
  ConstructorParameters<typeof THREE.MeshStandardMaterial>[0]
> = {
  metal: { color: '#666666', metalness: 0.2, roughness: 0.8, },
  plastic: { color: '#eeeeee', metalness: 0.1, roughness: 0.8 },
}

type MeshProps = {
  mat: Material;
};

const ManholeMesh = forwardRef<THREE.Mesh, MeshProps>((props, ref) => (
  <mesh ref={ref}>
    <cylinderGeometry args={[2, 2, 0.2, 64]} />
    <meshStandardMaterial {...materialOfColor[props.mat]} />
  </mesh>
));

export default function App() {
  const manholeRef = useRef<THREE.Mesh>(null!);
  const camera = useRef<THREE.PerspectiveCamera>(null!);
  return (
    <>
      <Canvas className='customize__canvas' style={{ background: 'aliceblue', height: '100vh' }}>
        <PerspectiveCamera makeDefault ref={camera} position={[0, 6, 0]} fov={45}/>
        <OrbitControls
          camera={camera.current}
          minDistance={1}
          maxDistance={6}
          enableRotate={false}
          enablePan={true}
        />
        <ambientLight color={0xffffff} intensity={1} />
        <directionalLight position={[0, 30, 0]} intensity={0.1} />
        <ManholeMesh ref={manholeRef} mat='metal'/>
        <TransformControls object={manholeRef} />
      </Canvas>
    </>
  )
}