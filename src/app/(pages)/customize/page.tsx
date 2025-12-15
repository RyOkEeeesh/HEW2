"use client";
import { CookiesProvider, useCookies } from 'react-cookie';
import React, {
  forwardRef,
  RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Move, PaintBucket, Pen, Ruler, Shapes } from "lucide-react";

type EditerType = 'pen' | 'line' | 'bucket' | 'shapes' | 'move';

const editerOptions: Record<EditerType, {
  jsx: React.JSX.Element;
  option: {};
}> = {
  pen: {
    jsx: <Pen />,
    option: {}
  }, line: {
    jsx: <Ruler />,
    option: {}
  }, bucket: {
    jsx: <PaintBucket />,
    option: {}
  }, shapes: {
    jsx: <Shapes />,
    option: {}
  }, move: {
    jsx: <Move />,
    option: {}
  }
}

type ToolBarBtnProps = {
  onClick: () => void;
  children: React.ReactNode;
}

function ToolBarBtn({ onClick, children }: ToolBarBtnProps) {
  return <button className="h-10 w-10 flex items-center justify-center" onClick={onClick}>{children}</button>
}

type ToolBarProps = {
  editer: EditerType | null;
  setEditer: React.Dispatch<React.SetStateAction<EditerType | null>>;
}

function ToolBar({ editer, setEditer }: ToolBarProps) {
  function handleBtnClick(type: EditerType) {
    if (editer !== type) setEditer(type);
  }
  return (
    <nav className="flex gap-4">
      {Object.entries(editerOptions).map(([k, v]) => (<ToolBarBtn key={k} onClick={() => handleBtnClick(k as EditerType)}>{v.jsx}</ToolBarBtn>))}
    </nav>
  )
}

function ToolOption() {
  const [cookies, setCookie, removeCookie] = useCookies(['customise-options']);
  console.log(cookies)
  return null;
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

const ManholeMesh = forwardRef<THREE.Mesh, MeshProps>(({ mat }, ref) => {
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
        <meshStandardMaterial {...materialOfColor[mat]} side={THREE.DoubleSide} />
      </mesh>
      <mesh
        ref={ref}
        position={[0, THICKNESS / 2 - DENT, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[EXTERNAL_SHAPE - DIFFERENCE, 128]} />
        <meshStandardMaterial {...materialOfColor[mat]} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
});

export default function App() {
  const [editer, setEditer] = useState<EditerType | null>(null);
  const groupRef = useRef<THREE.Group>(null!);
  const editMeshRef = useRef<THREE.Mesh>(null!);
  const camera = useRef<THREE.PerspectiveCamera>(null!);

  const material = 'metal';


  return (
    <>
      <CookiesProvider>
        <header className="h-header-h w-screen bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
          <ToolBar editer={editer} setEditer={setEditer} />
          <ToolOption />
        </header>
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
          <directionalLight position={[0, 30, 0]} intensity={0.7} />
          <group ref={groupRef}>
            <ManholeMesh ref={editMeshRef} mat={material} />
          </group>
        </Canvas>
      </CookiesProvider>
    </>
  );
}
