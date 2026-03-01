'use client';

import { useRef, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { PresentationControls } from '@react-three/drei';
import { DENT, DIFFERENCE, EXTERNAL_SHAPE, MeshType, THICKNESS } from './constants';
import { CamCtrl } from './camCtrl';
import { useOther, useTools } from './store';
import { useShallow } from 'zustand/react/shallow';
import useExporter from './export';
import { type ActionState, BucketAction, useBucket, usePen } from './tools';
import { getCenter, getMats } from './threeUnits';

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
}

interface StrokeType extends BaseConvexType {
  type: MeshType.Stroke;
  points: [number, number][];
  radius: number;
}

type ConvexType = StrokeType;

type ColorMap = BucketAction;

function Manhole({ baseMat }: { baseMat: THREE.MeshStandardMaterial; }) {
  const exportGroupRef = useRef<THREE.Group>(null!);
  const editMeshRef = useRef<THREE.Mesh>(null!);
  const editGroupRef = useRef<THREE.Group>(null!);
  const preMeshRef = useRef<THREE.Mesh>(null!);
  const baseConcaveRef = useRef<THREE.Mesh>(null!);

  const convexListRef = useRef<ConvexType[]>([]);
  const colorMapRef = useRef<ColorMap[]>([]);

  const setColorMap = () => {
    colorMapRef.current = editGroupRef.current.children.reduce<ColorMap[]>((acc, cur) => {
      if (cur instanceof THREE.Mesh && cur.userData.type === MeshType.Concave) {
        acc.push({
          center: getCenter(cur),
          color: getMats(cur).color.clone()
        });
      }
      return acc;
    }, []);
  };

  useEffect(() => {
    if (!editMeshRef.current) return;
    baseConcaveRef.current = new THREE.Mesh(editMeshRef.current.geometry.clone(), baseMat.clone());
    baseConcaveRef.current.userData.type = MeshType.Concave;
    baseConcaveRef.current.position.copy(editMeshRef.current.position);
    baseConcaveRef.current.rotation.copy(editMeshRef.current.rotation);
    baseConcaveRef.current.updateMatrix();
    baseConcaveRef.current.updateMatrixWorld();
    editGroupRef.current.add(baseConcaveRef.current);
    setColorMap();
    console.log(colorMapRef.current);
  }, [editMeshRef]);

  const [action, setAction] = useState<ActionState | null>(null);

  const { tool, color } = useTools(useShallow(s => ({ ...s })));

  const pen = usePen(baseMat, baseConcaveRef, preMeshRef, editGroupRef);
  const bucket = useBucket();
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
    baseConcaveRef.current.userData.type = MeshType.Concave;
    baseConcaveRef.current.position.copy(editMeshRef.current.position);
    baseConcaveRef.current.rotation.copy(editMeshRef.current.rotation);
    baseConcaveRef.current.updateMatrix();
    baseConcaveRef.current.updateMatrixWorld();
    editGroupRef.current.add(baseConcaveRef.current);
  }, [editMeshRef]);

  useEffect(() => {
    if (!trigger) return;
    exporter(editMeshRef.current, preMeshRef.current)
      .finally(() => setTrigger(false));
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
          <group
            ref={editGroupRef}
            {...editGroupHandlers}
          />
          <mesh
            ref={preMeshRef}
            visible={false}
            position={[0, THICKNESS / 2 - DENT, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <bufferGeometry />
            <meshStandardMaterial color={color} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </PresentationControls>
    </>
  )
}

type SceneProps = {
  material?: Material;
};

export function Scene({
  material = 'metal'
}: SceneProps) {
  const baseMat = useMemo<THREE.MeshStandardMaterial>(() => new THREE.MeshStandardMaterial({ ...materialOfColor[material] }), [material]);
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
      <color attach='background' args={['#f0f0f0']} />
      <fog attach='fog' args={['#f0f0f0', 20, 50]} />
      <Manhole baseMat={baseMat} />
    </>
  );
}