'use client';

import { useRef, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { PresentationControls } from '@react-three/drei';
import { DENT, DIFFERENCE, EXTERNAL_SHAPE, MeshType, THICKNESS } from './constants';
import { CamCtrl } from './camCtrl';
import { History, useHistory, useOther, useTools } from './store';
import { useShallow } from 'zustand/react/shallow';
import useExporter from './export';
import { type ActionState, useBucket, usePen } from './tools';
import { createMesh, getCenter, getMat } from './threeUnits';
import { v4 as uuid } from 'uuid';

type Material = 'metal' | 'plastic';

const materialOfColor: Record<Material, THREE.MeshStandardMaterialParameters> = {
  metal: { color: '#666666', metalness: 0.6, roughness: 0.4 },
  plastic: { color: '#eeeeee', metalness: 0.1, roughness: 0.8 },
};

const lathePoints = [
  new THREE.Vector2(0, 0),
  new THREE.Vector2(EXTERNAL_SHAPE, 0),
  new THREE.Vector2(EXTERNAL_SHAPE, THICKNESS),
  new THREE.Vector2(EXTERNAL_SHAPE - DIFFERENCE, THICKNESS),
  new THREE.Vector2(EXTERNAL_SHAPE - DIFFERENCE, THICKNESS - DENT - 0.1),
  new THREE.Vector2(0, THICKNESS - DENT - 0.1),
];

type BaseConvexType = {
  id: string;
  matrix: Float32Array;
};

interface StrokeType extends BaseConvexType {
  type: MeshType.Stroke;
  points: [number, number][];
  radius: number;
}

type ConvexType = StrokeType;

type ColorMap = {
  center: THREE.Vector2Like;
  color: THREE.Color;
};

function Manhole({ baseMat }: { baseMat: THREE.MeshStandardMaterial }) {
  const exportGroupRef = useRef<THREE.Group>(null!);
  const editMeshRef = useRef<THREE.Mesh>(null!);
  const editGroupRef = useRef<THREE.Group>(null!);
  const preMeshRef = useRef<THREE.Mesh>(null!);
  const baseConcaveRef = useRef<THREE.Mesh>(null!);

  const { pushHistory } = useHistory.getState();
  const convexListRef = useRef<ConvexType[]>([]);
  const colorMapRef = useRef<ColorMap[]>([]);

  const setColorMap = () => {
    if (!editGroupRef.current) return;
    colorMapRef.current = editGroupRef.current.children.reduce<ColorMap[]>((acc, cur) => {
      if (cur instanceof THREE.Mesh && cur.userData.meshType === MeshType.Concave) {
        acc.push({
          center: getCenter(cur),
          color: getMat(cur).color.clone(),
        });
      }
      return acc;
    }, []);
  };

  const tmpCenterVec2Ref = useRef<THREE.Vector2>(new THREE.Vector2());

  const RePaintConcave = () => {
    if (!editGroupRef.current) return;

    const findColor = (mesh: THREE.Mesh) => {
      if (colorMapRef.current.length === 0) return baseMat.color.clone();
      tmpCenterVec2Ref.current.copy(getCenter(mesh));
      return colorMapRef.current.reduce((prev, curr) =>
        tmpCenterVec2Ref.current.distanceTo(curr.center) < tmpCenterVec2Ref.current.distanceTo(prev.center)
          ? curr : prev
      ).color;
    };

    const setColor = (mesh: THREE.Object3D) => {
      if (!(mesh instanceof THREE.Mesh) || mesh.userData.meshType !== MeshType.Concave) return;
      const color = findColor(mesh);
      getMat(mesh).color.set(color);
    };

    editGroupRef.current.children.forEach(setColor);
  };

  useEffect(() => {
    if (!editMeshRef.current) return;
    baseConcaveRef.current = createMesh(editMeshRef.current.geometry.clone(), [baseMat.clone()]);
    baseConcaveRef.current.userData.id = uuid();
    baseConcaveRef.current.userData.meshType = MeshType.Concave;
    baseConcaveRef.current.position.copy(editMeshRef.current.position);
    baseConcaveRef.current.rotation.copy(editMeshRef.current.rotation);
    baseConcaveRef.current.updateMatrix();
    baseConcaveRef.current.updateMatrixWorld();
    editGroupRef.current.add(baseConcaveRef.current);
    setColorMap();
  }, [editMeshRef]);

  const [action, setAction] = useState<ActionState | null>(null);

  useEffect(() => {
    if (!action) return;
    const command = (async (): Promise<History | null> => {
      if (action.type === 'pen') {

      }
      if (action.type === 'bucket') {
        const mesh = editGroupRef.current.children.find(obj => obj instanceof THREE.Mesh && obj.userData.id === action.id);
        if (!mesh) return null;
        if (mesh.userData.meshType === MeshType.Concave) {

        }
      }
      return null;
    })();

    if (!command) {
      setAction(null);
      return;
    }

    pushHistory(command);

    setAction(null);
  }, [action]);

  const { tool } = useTools(useShallow(s => ({ ...s })));

  const pen = usePen(setAction, baseMat, baseConcaveRef, preMeshRef, editGroupRef);
  const bucket = useBucket(setAction);
  const EMPTY = { editMeshHandlers: {}, editGroupHandlers: {} };

  const { editMeshHandlers, editGroupHandlers } = (() => {
    if (tool === 'pen') return pen;
    if (tool === 'bucket') return bucket;
    return EMPTY;
  })();

  const { trigger, setTrigger } = useOther(useShallow(s => ({ ...s })));
  const { exporter } = useExporter(exportGroupRef.current);

  useEffect(() => {
    if (!editMeshRef.current) return;
    baseConcaveRef.current = new THREE.Mesh(editMeshRef.current.geometry.clone(), baseMat.clone());
    baseConcaveRef.current.userData.meshType = MeshType.Concave;
    baseConcaveRef.current.position.copy(editMeshRef.current.position);
    baseConcaveRef.current.rotation.copy(editMeshRef.current.rotation);
    baseConcaveRef.current.updateMatrix();
    baseConcaveRef.current.updateMatrixWorld();
    editGroupRef.current.add(baseConcaveRef.current);
  }, [editMeshRef]);

  useEffect(() => {
    if (!trigger) return;
    exporter(editMeshRef.current, preMeshRef.current).finally(() => setTrigger(false));
  }, [trigger]);

  return (
    <>
      <CamCtrl targetRef={exportGroupRef} />
      <PresentationControls
        enabled={tool === 'preview'}
        global
        snap
        rotation={[0, 0, 0]}
        polar={[-Math.PI / 3, Math.PI / 3]}
        azimuth={[-Math.PI / 2, Math.PI / 2]}
      >
        <group ref={exportGroupRef}>
          <mesh position={[0, -THICKNESS / 2, 0]} material={baseMat}>
            <latheGeometry args={[lathePoints, 128]} />
          </mesh>
          <mesh
            ref={editMeshRef}
            position={[0, THICKNESS / 2 - DENT, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            {...editMeshHandlers}
          >
            <circleGeometry args={[EXTERNAL_SHAPE - DIFFERENCE, 128]} />
            <meshStandardMaterial transparent opacity={0} />
          </mesh>
          <group ref={editGroupRef} {...editGroupHandlers} />
          <mesh
            ref={preMeshRef}
            visible={false}
            position={[0, THICKNESS / 2 - DENT, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={[baseMat.clone(), baseMat]}
          >
            <bufferGeometry />
          </mesh>
        </group>
      </PresentationControls>
    </>
  );
}

type SceneProps = {
  material?: Material;
};

export function Scene({ material = 'metal' }: SceneProps) {
  const baseMat = useMemo<THREE.MeshStandardMaterial>(
    () => new THREE.MeshStandardMaterial({ ...materialOfColor[material] }),
    [material],
  );
  const { setColor, setBaseColor } = useTools.getState();

  useEffect(() => {
    const hex = `#${baseMat.color.getHexString()}`;
    setColor(hex);
    setBaseColor(hex);
  }, []);

  return (
    <>
      <ambientLight color={0xffffff} intensity={1} />
      <directionalLight position={[0, 5, 0]} intensity={1} />
      <color attach="background" args={['#f0f0f0']} />
      <fog attach="fog" args={['#f0f0f0', 20, 50]} />
      <Manhole baseMat={baseMat} />
    </>
  );
}
