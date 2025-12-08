"use client";
import React, {
  forwardRef,
  RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { Canvas, useLoader } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";

type ToolBarBtn = {
  onClick: () => void;
  children: React.ReactNode;
}

function ToolBarBtn({onClick, children}: ToolBarBtn) {
  return <button className="h-10 w-10 flex items-center justify-center" onClick={onClick}>{children}</button>
}

function ToolBar() {

}

function ToolOption() { // サイド

}

function Header() {
  return (
    <header className="h-header-h w-screen bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">

    </header>
  );
}
const EXTERNAL_SHAPE = 6.5;
const THICKNESS = 0.5;
const DENT = 0.07;
const DIFFERENCE = 0.4;
const HOVER_CLR = '#ffb9f0';

type Material = "metal" | "plastic";

const materialOfColor: Record<
  Material,
  ConstructorParameters<typeof THREE.MeshStandardMaterial>[0]
> = {
  metal: { color: "#666666", metalness: 0.2, roughness: 0.8 },
  plastic: { color: "#eeeeee", metalness: 0.1, roughness: 0.8 },
};

type MeshProps = { mat: Material };

const ManholeMesh = forwardRef<THREE.Mesh, MeshProps>((props, ref) => {
  const points = [
    new THREE.Vector2(),
    new THREE.Vector2(EXTERNAL_SHAPE, 0),
    new THREE.Vector2(EXTERNAL_SHAPE, THICKNESS),
    new THREE.Vector2(EXTERNAL_SHAPE - DIFFERENCE, THICKNESS),
    new THREE.Vector2(EXTERNAL_SHAPE - DIFFERENCE, THICKNESS - DENT)
  ];

  return (
    <>
      <mesh position={[0, -THICKNESS / 2, 0]}>
        <latheGeometry args={[points, 128]} />
        <meshStandardMaterial {...materialOfColor[props.mat]} side={THREE.DoubleSide} />
      </mesh>
      <mesh
        ref={ref}
        position={[0, THICKNESS / 2 - DENT, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[EXTERNAL_SHAPE - DIFFERENCE, 128]} />
        <meshStandardMaterial {...materialOfColor[props.mat]} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
});

type Editer = null | 'pen' | 'bucket' | 'shapes' | 'move';

export default function App() {
  const groupRef = useRef<THREE.Group>(null!);
  const editMeshRef = useRef<THREE.Mesh>(null!);
  const camera = useRef<THREE.PerspectiveCamera>(null!);

  const material = 'metal';

  return (
    <>
      <Header />
      <Canvas
        className="block"
        style={{ background: "#d4d4d4", height: "calc(100vh - var(--header-h))" }}
      >
        <PerspectiveCamera
          makeDefault
          ref={camera}
          position={[0, 20, 0]}
          fov={45}
        />
        <OrbitControls
          camera={camera.current}
          enableRotate={false}
          enablePan={true}
        />
        <ambientLight color={0xffffff} intensity={1} />
        <directionalLight position={[0, 30, 0]} intensity={0.1} />
        <group ref={groupRef}>
          <ManholeMesh ref={editMeshRef} mat={material} />
        </group>
      </Canvas>
    </>
  );
}
