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
import { ConvexGeometry } from 'three-stdlib'
import { Canvas, ThreeEvent } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, GizmoHelper, GizmoViewport, GizmoViewcube, Line } from "@react-three/drei";
import { Move, PaintBucket, Pen, Ruler, Shapes } from "lucide-react";
import { v4 as uuid } from 'uuid';
import { material } from '@/app/lib/_sql/_schema';

const EXTERNAL_SHAPE = 6.5;
const THICKNESS = 0.5;
const DENT = 0.07;
const DIFFERENCE = 0.4;

const box1 = new THREE.Box3()
const box2 = new THREE.Box3()
function checkCollision(mesh1: THREE.Mesh, mesh2: THREE.Mesh): boolean {
  if (!mesh1 || !mesh2) return false
  box1.setFromObject(mesh1)
  box2.setFromObject(mesh2)
  return box1.intersectsBox(box2)
}

function getWebWorker() {
  const CSGWorker = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      return new Worker(new URL('./CSGWorker.ts', import.meta.url), { type: 'module' });
    } catch (error) {
      console.error('Failed to load CSG worker:', error);
      return null;
    }
  }, []);

  const islandWorker = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      return new Worker(new URL('./islandWorker.ts', import.meta.url), { type: 'module' });
    } catch (error) {
      console.error('Failed to load island worker:', error);
      return null;
    }
  }, []);

  return { CSGWorker, islandWorker };
}

type EditType = 'pen' | 'line' | 'bucket' | 'shapes' | 'move';

const editorOptions: Record<EditType, {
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
    // if (editor !== type) setEditor(type);
  }
  return (
    <nav className="flex gap-4">
      {/* {Object.entries(editorOptions).map(([k, v]) => (<ToolBarBtn key={k} onClick={() => handleBtnClick(k as EditType)}>{v.jsx}</ToolBarBtn>))} */}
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

type MeshProps = {
  mat: Material;
  onPointerDown: (e: ThreeEvent<PointerEvent>) => void;
  onPointerMove: (e: ThreeEvent<PointerEvent>) => void;
  onPointerUp: (e: ThreeEvent<PointerEvent>) => void;
};

const ManholeMesh = forwardRef<THREE.Mesh, MeshProps>(({ mat, onPointerDown, onPointerMove, onPointerUp }, ref) => {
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
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <circleGeometry args={[EXTERNAL_SHAPE - DIFFERENCE, 128]} />
      </mesh>
    </>
  );
});

type HistoryObj = {
  id: string;
  json: THREE.MeshJSON;
  isConvex: boolean;
}

const loader = new THREE.ObjectLoader();

function Scene() {
  const editMap = new Map<string, string[]>();
  const [history, setHistory] = useState<HistoryObj[][]>([]);
  const [current, setCurrent] = useState<number>(null!);
  const groupRef = useRef<THREE.Group>(null!);
  const camera = useRef<THREE.PerspectiveCamera>(null!);
  const material = 'metal';
  const editMeshRef = useRef<THREE.Mesh>(null!);
  const lineRef = useRef(null!);
  const [linePoints, setLinePoints] = useState<THREE.Vector3[]>([new THREE.Vector3()]);

  useEffect(() => {
    if (!editMeshRef.current || !lineRef.current) return;
    const tempGeo = editMeshRef.current.geometry.clone();
    const tempMat = new THREE.MeshStandardMaterial(materialOfColor[material]);
    const tempMesh = new THREE.Mesh(tempGeo, tempMat);
    tempMesh.position.copy(editMeshRef.current.position);
    tempMesh.rotation.copy(editMeshRef.current.rotation);
    tempMesh.updateMatrix();
    tempMesh.updateMatrixWorld();
    const json = tempMesh.toJSON();
    setHistory([[{ id: uuid(), json, isConvex: false }]]);
    setCurrent(0);
    tempGeo.dispose();
    tempMat.dispose();
  }, []);

  useEffect(() => {
    if (!history.length) return;
    history.forEach(objs =>
      objs.forEach(obj =>
        !editMap.has(obj.id) && editMap.set(obj.id, [])
      )
    );
  }, [history]);

  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const pointsRef = useRef<THREE.Vector3[]>([]);

  const displayMeshes = useMemo(() => {
    if (current === null || !history[current]) return [];
    return history[current].map((obj) => loader.parse(obj.json));
  }, [current, history]);

  function generateStrokePoints(points: THREE.Vector3[], radius: number) {
    const vertices: THREE.Vector3[] = [];

    for (let i = 0; i < points.length; i++) {
      const current = points[i];
      let dir = new THREE.Vector3();

      // 1. 進行方向の割り出し
      if (i < points.length - 1) {
        // 次の点がある場合
        dir.subVectors(points[i + 1], current).normalize();
      } else {
        // 終端の場合、一つ前の点からの方向を引き継ぐ
        dir.subVectors(current, points[i - 1]).normalize();
      }

      // ローカル座標で Z=0 前提なら、(x, y, 0) を (-y, x, 0) にすれば垂直になる
      const normal = new THREE.Vector3(-dir.y, dir.x, 0).multiplyScalar(radius);

      // 3. 左右にオフセットした点を追加
      const leftSide = current.clone().add(normal);
      const rightSide = current.clone().sub(normal);

      vertices.push(leftSide, rightSide);
    }

    return vertices;
  }

  function onPointerDown(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    if (e.button !== 0) return;
    if (!isDrawing) setIsDrawing(true);
    pointsRef.current = [editMeshRef.current.worldToLocal(e.point.clone())];
  }

  function onPointerMove(e: ThreeEvent<PointerEvent>) {
    if (!isDrawing) return;
    e.stopPropagation();
    const localPoint = editMeshRef.current.worldToLocal(e.point.clone());
    const lastPoint = pointsRef.current[pointsRef.current.length - 1];
    if (!lastPoint || lastPoint.distanceTo(localPoint) > 0.1) pointsRef.current.push(localPoint);
  }

  function onPointerUp(e: ThreeEvent<PointerEvent>) {
    if (isDrawing /* && pointsRef.current.length > 3 */) {
      // console.log(pointsRef.current);
      // setLinePoints(generateStrokePoints(pointsRef.current, 0.2));
      const points = generateStrokePoints(pointsRef.current, 0.2);
      const geometry = new ConvexGeometry([
        ...points,
        ...points.map(p => new THREE.Vector3(p.x, p.y, p.z + DENT))
      ]);
      const mat = new THREE.MeshStandardMaterial({color: 'orange'});
      const mesh = new THREE.Mesh(geometry, mat);
      const json = mesh.toJSON();
      const newHis = [...history[current], {id: uuid (), json, isConvex: true}];
      setHistory([...history, newHis]);
      setCurrent(c => c + 1);
      geometry.dispose();
      mat.dispose();
    }
    setIsDrawing(false);
    pointsRef.current = [];
  }

  return (
    <>
      <PerspectiveCamera makeDefault ref={camera} position={[0, 20, 0]} fov={45} />
      <OrbitControls enableRotate={false} enablePan={true} />


      <ambientLight color={0xffffff} intensity={1} />
      <directionalLight position={[0, 30, 0]} intensity={0.7} />

      <group ref={groupRef} rotation={[Math.PI / 4, 0, 0]}>
        <ManholeMesh
          ref={editMeshRef}
          mat={material}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        />

        {displayMeshes.map((mesh, i) => (
          <primitive
            key={`history-mesh-${mesh.uuid}-${i}`}
            object={mesh}
          />
        ))}

        <Line ref={lineRef} points={linePoints} color="white"/>
      </group>

      <GizmoHelper
        alignment="bottom-right"
        margin={[80, 80]}
      >
        <GizmoViewport axisColors={['red', 'green', 'blue']} labelColor="black" />
        <GizmoViewcube />
      </GizmoHelper>
    </>
  );
}

export default function App() {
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
