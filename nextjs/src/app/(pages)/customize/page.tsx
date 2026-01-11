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
import { v4 as uuid } from 'uuid';

function getCSGWorker() {
  const CSGWorker = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      return new Worker(new URL('./CSGWorker.ts', import.meta.url), { type: 'module' });
    } catch (error) {
      console.error('Failed to load CSG worker:', error);
      return null;
    }
  }, []);
  return { CSGWorker };
}

function getIslandWorker() {
  const islandWorker = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      return new Worker(new URL('./islandWorker.ts', import.meta.url), { type: 'module' });
    } catch (error) {
      console.error('Failed to load island worker:', error);
      return null;
    }
  }, []);
  return { islandWorker };
}

type HistoryObj = {
  id: string;
  json: THREE.MeshJSON;
  isConvex: boolean;
}

type EditType = 'pen' | 'line' | 'bucket' | 'shapes' | 'move';

const editerOptions: Record<EditType, {
  jsx: React.JSX.Element;
  option: Record<string, string | number>;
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


function ToolBar() {
  function handleBtnClick(type: EditType) {
    // if (editer !== type) setEditer(type);
  }
  return (
    <nav className="flex gap-4">
      {Object.entries(editerOptions).map(([k, v]) => (<ToolBarBtn key={k} onClick={() => handleBtnClick(k as EditType)}>{v.jsx}</ToolBarBtn>))}
    </nav>
  )
}

function ToolOption() {
  const [cookies, setCookie, removeCookie] = useCookies(['customize-options']);
  console.log(cookies)
  return null;
}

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
  const EXTERNAL_SHAPE = 6.5;
  const THICKNESS = 0.5;
  const DENT = 0.07;
  const DIFFERENCE = 0.4;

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

function Scene() {
  const [history, setHistory] = useState<HistoryObj[]>([]);
  const [current, setCurrent] = useState<number>(null!);
  const groupRef = useRef<THREE.Group>(null!);
  const camera = useRef<THREE.PerspectiveCamera>(null!);
  const material = 'metal';
  const editMeshRef = useRef<THREE.Mesh>(null!);

  useEffect(() => {
    if (!editMeshRef.current) return;
    console.log(editMeshRef.current);
    console.log('aaa');
  }, []);

  return (
    <>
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
    </>
  )
}

export default function App() {
  const { islandWorker } = getIslandWorker();

  useEffect(() => {
    if (!islandWorker) return;

    const positions = new Float32Array([
      // 面1: (0, 0, 0), (1, 0, 0), (0, 1, 0)
      0, 0, 0,
      1, 0, 0,
      0, 1, 0,

      // 面2: (1, 0, 0), (1, 1, 0), (0, 1, 0)
      1, 0, 0,
      1, 1, 0,
      0, 1, 0,

      // 面3: (2, 0, 0), (3, 0, 0), (2, 1, 0)
      2, 0, 0,
      3, 0, 0,
      2, 1, 0,

      // 面4: (3, 0, 0), (3, 1, 0), (2, 1, 0)
      3, 0, 0,
      3, 1, 0,
      2, 1, 0
    ]);

    const normals = new Float32Array([
      // 面1: (0, 0, -1), (0, 0, -1), (0, 0, -1)
      0, 0, -1,
      0, 0, -1,
      0, 0, -1,

      // 面2: (0, 0, -1), (0, 0, -1), (0, 0, -1)
      0, 0, -1,
      0, 0, -1,
      0, 0, -1,

      // 面3: (0, 0, -1), (0, 0, -1), (0, 0, -1)
      0, 0, -1,
      0, 0, -1,
      0, 0, -1,

      // 面4: (0, 0, -1), (0, 0, -1), (0, 0, -1)
      0, 0, -1,
      0, 0, -1,
      0, 0, -1
    ]);

    islandWorker.onmessage = function (event) {
      if (!event.data.success) {
        console.error('Failed to separate islands:', event.data.error);
        return;
      }

      const { islands } = event.data;

      // 各島についてポジションとノーマルデータを表示する
      islands.forEach((island: any, index: number) => {
        console.log(`Island ${index + 1} Positions:`, island.position);
        console.log(`Island ${index + 1} Normals:`, island.normal);
      });

    };

    islandWorker.postMessage({ positions, normals });

    return () => {
      if (islandWorker) {
        islandWorker.terminate();
      }
    };
  }, [islandWorker]);


  return (
    <>
      <CookiesProvider>
        <header className="h-header-h w-screen bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
          <ToolBar />
          <ToolOption />
        </header>
        <Canvas
          className="block"
          style={{ background: "#d4d4d4", height: "calc(100vh - var(--header-h))" }}
        >
          <Scene />
        </Canvas>
      </CookiesProvider>
    </>
  );
}
