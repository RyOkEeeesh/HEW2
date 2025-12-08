"use client";
import {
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

const EXTERNAL_SHAPE = 6.5;
const THICKNESS = 0.5;
const DENT = 0.06;
const DIFFERENCE = 0.4;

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
  // THREE.BufferGeometryLoaderでgeometryをロード
  // const geometry = useLoader(
  //   THREE.BufferGeometryLoader,
  //   "./Manhole_Template.json"
  // );

  const points = [
    new THREE.Vector2(),
    new THREE.Vector2(EXTERNAL_SHAPE, 0),
    new THREE.Vector2(EXTERNAL_SHAPE, THICKNESS),
    new THREE.Vector2(EXTERNAL_SHAPE - DIFFERENCE, THICKNESS),
    new THREE.Vector2(EXTERNAL_SHAPE - DIFFERENCE, THICKNESS - DENT)
  ];

  return (
    <mesh ref={ref} position={[0, -THICKNESS / 2, 0]}>
      {/* <bufferGeometry attach="geometry" {...geometry} /> */}
      <latheGeometry args={[points, 128]}/>
      <meshStandardMaterial {...materialOfColor[props.mat]}  side={THREE.DoubleSide} />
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
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "Manhole_Template.json";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error(
          "ジオメトリーのエクスポート中にエラーが発生しました:",
          error
        );
      }
    } else {
      console.warn("メッシュの参照が見つかりません。");
    }
  };
  return (
    <button
      onClick={exportGeometry}
      style={{
        position: "absolute",
        top: 10,
        left: 10,
        color: "black",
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

  const material = 'metal';

  return (
    <>
      <Canvas
        className="customize__canvas"
        style={{ background: "aliceblue", height: "100vh" }}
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
        <ManholeMesh ref={manholeRef} mat={material} />
        <mesh
          ref={meshRef}
          position={[0, THICKNESS / 2 - DENT, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[EXTERNAL_SHAPE - DIFFERENCE, 128]} />
          <meshStandardMaterial color='yellow' opacity={0.5} side={THREE.DoubleSide} />
        </mesh>
      </Canvas>
      <ExportGeometryButton meshRef={meshRef} />
    </>
  );
}
