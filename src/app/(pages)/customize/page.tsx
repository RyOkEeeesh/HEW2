'use client'
import { forwardRef, useRef } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { TransformControls } from '@react-three/drei';



type Material = 'metal' | 'plastic'

const materialOfColor: Record<
  Material,
  ConstructorParameters<typeof THREE.MeshStandardMaterial>[0]
> = {
  metal: { color: '#212121', metalness: 1, roughness: 0.3 },
  plastic: { color: '#eeeeee', metalness: 0.1, roughness: 0.8 },
}

type MeshProps = {
  mat: Material;
};

const ManholeMesh = forwardRef<THREE.Mesh, MeshProps>(function ManholeMesh(props, ref) {
  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[2, 2, 1, 64]} />
      <meshStandardMaterial {...materialOfColor[props.mat]} />
    </mesh>
  )
})

export default function App() {
  const manholeRef = useRef<THREE.Mesh>(null!);
  return (
    <>
      <Canvas style={{ background: 'aliceblue' }}>
        <ambientLight color={0xffffff} intensity={1} />
        <ManholeMesh ref={manholeRef} mat='metal'/>
        <TransformControls object={manholeRef} />
      </Canvas>
    </>
  )
}