<<<<<<< HEAD
'use client';
=======
"use client";
>>>>>>> origin/development_branch
import {
  forwardRef,
  RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
<<<<<<< HEAD
} from 'react';
import * as THREE from 'three';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
=======
} from "react";
import * as THREE from "three";
import { Canvas, useLoader } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
>>>>>>> origin/development_branch

const EXTERNAL_SHAPE = 6.5;
const THICKNESS = 0.5;
const DENT = 0.05;
const DIFFERENCE = 0.4;

<<<<<<< HEAD
type Material = 'metal' | 'plastic';
=======
type Material = "metal" | "plastic";
>>>>>>> origin/development_branch

const materialOfColor: Record<
  Material,
  ConstructorParameters<typeof THREE.MeshStandardMaterial>[0]
> = {
<<<<<<< HEAD
  metal: { color: '#666666', metalness: 0.2, roughness: 0.8 },
  plastic: { color: '#eeeeee', metalness: 0.1, roughness: 0.8 },
=======
  metal: { color: "#666666", metalness: 0.2, roughness: 0.8 },
  plastic: { color: "#eeeeee", metalness: 0.1, roughness: 0.8 },
>>>>>>> origin/development_branch
};

type MeshProps = { mat: Material };

const ManholeMesh = forwardRef<THREE.Mesh, MeshProps>((props, ref) => {
  // THREE.BufferGeometryLoaderでgeometryをロード
  const geometry = useLoader(
    THREE.BufferGeometryLoader,
<<<<<<< HEAD
    './Manhole_Template.json'
=======
    "./Manhole_Template.json"
>>>>>>> origin/development_branch
  );

  return (
    <mesh ref={ref}>
      <bufferGeometry attach="geometry" {...geometry} />
      <meshStandardMaterial {...materialOfColor[props.mat]} />
    </mesh>
  );
});

function ExportGeometryButton({
  meshRef,
}: {
  meshRef: RefObject<
    THREE.Mesh<
      THREE.BufferGeometry<
        THREE.NormalBufferAttributes,
        THREE.BufferGeometryEventMap
      >,
      THREE.Material | THREE.Material[],
      THREE.Object3DEventMap
    >
  >;
}) {
  const exportGeometry = () => {
    if (meshRef.current) {
      const geometry = meshRef.current.geometry;
      try {
        const jsonObject = geometry.toJSON();
        const jsonString = JSON.stringify(jsonObject, null, 2);
<<<<<<< HEAD
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Manhole_Template.json';
=======
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "Manhole_Template.json";
>>>>>>> origin/development_branch
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error(
<<<<<<< HEAD
          'ジオメトリーのエクスポート中にエラーが発生しました:',
=======
          "ジオメトリーのエクスポート中にエラーが発生しました:",
>>>>>>> origin/development_branch
          error
        );
      }
    } else {
<<<<<<< HEAD
      console.warn('メッシュの参照が見つかりません。');
=======
      console.warn("メッシュの参照が見つかりません。");
>>>>>>> origin/development_branch
    }
  };
  return (
    <button
      onClick={exportGeometry}
      style={{
<<<<<<< HEAD
        position: 'absolute',
        top: 10,
        left: 10,
        color: 'black',
=======
        position: "absolute",
        top: 10,
        left: 10,
        color: "black",
>>>>>>> origin/development_branch
        zIndex: 100,
      }}
    >
      JSONエクスポート
    </button>
  );
}

export default function App() {
  const manholeRef = useRef<THREE.Mesh>(null!);
  const camera = useRef<THREE.PerspectiveCamera>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);

  return (
    <>
      <Canvas
        className="customize__canvas"
<<<<<<< HEAD
        style={{ background: 'aliceblue', height: '100vh' }}
=======
        style={{ background: "aliceblue", height: "100vh" }}
>>>>>>> origin/development_branch
      >
        <PerspectiveCamera
          makeDefault
          ref={camera}
          position={[0, 20, 0]}
          fov={45}
        />
        <OrbitControls
          camera={camera.current}
          enableRotate={true}
          enablePan={true}
        />
        <ambientLight color={0xffffff} intensity={1} />
        <directionalLight position={[0, 30, 0]} intensity={0.1} />
        <ManholeMesh ref={manholeRef} mat="metal" />
<<<<<<< HEAD
        <mesh ref={meshRef} position={[0, THICKNESS / 2 - DENT + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
=======
        <mesh
          ref={meshRef}
          position={[0, THICKNESS / 2 - DENT + 0.01, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
>>>>>>> origin/development_branch
          <circleGeometry args={[EXTERNAL_SHAPE - DIFFERENCE, 128]} />
          <meshBasicMaterial
            color="yellow"
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Canvas>
      <ExportGeometryButton meshRef={meshRef} />
    </>
  );
}
