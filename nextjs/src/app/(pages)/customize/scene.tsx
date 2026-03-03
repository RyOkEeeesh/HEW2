'use client';

import { useRef, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { PresentationControls } from '@react-three/drei';
import { DENT, DIFFERENCE, EXTERNAL_SHAPE, MeshType, THICKNESS, Vec2Arr } from './constants';
import { CamCtrl } from './camCtrl';
import { History, useHistory, useOther, useTools } from './store';
import { useShallow } from 'zustand/react/shallow';
import useExporter from './export';
import { type ActionState, useBucket, usePen } from './tools';
import { createMesh, getCenter, getMat, isMeshState, arrToVec2, MeshState } from './threeUnits';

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
  points: Vec2Arr[];
  radius: number;
}

type ConvexType = StrokeType;

type ColorMap = {
  center: Vec2Arr;
  color: THREE.Color;
};

function Manhole({ baseMat }: { baseMat: THREE.MeshStandardMaterial }) {
  const exportGroupRef = useRef<THREE.Group>(null!);
  const editMeshRef = useRef<THREE.Mesh>(null!);
  const editGroupRef = useRef<THREE.Group>(null!);
  const preMeshRef = useRef<THREE.Mesh>(null!);
  const baseConcaveRef = useRef<MeshState>(null!);

  const { pushHistory } = useHistory.getState();
  const convexListRef = useRef<ConvexType[]>([]);
  const colorMapRef = useRef<ColorMap[]>([]);


  const tmpCenterVec2Ref = useRef<THREE.Vector2>(new THREE.Vector2());
  const tmpCenterVec3Ref = useRef<THREE.Vector3>(new THREE.Vector3());

  const setColorMap = (map?: ColorMap[]) => {
    if (!editGroupRef.current) return;
    colorMapRef.current = map
      ? map
      : editGroupRef.current.children.reduce<ColorMap[]>((acc, cur) => {
        if (isMeshState(cur) && cur.userData.meshType === MeshType.Concave) {
          tmpCenterVec3Ref.current.copy(getCenter(cur));
          const { x, y } = editMeshRef.current.worldToLocal(tmpCenterVec3Ref.current);

          acc.push({
            center: [x, y],
            color: getMat(cur).color.clone(),
          });
        }
        return acc;
      }, []);
    console.log(colorMapRef.current);
  };

  const RePaintConcave = () => {
    if (!editGroupRef.current || !editMeshRef.current) return;

    const findColor = (mesh: THREE.Mesh) => {
      if (colorMapRef.current.length === 0) return baseMat.color.clone();

      tmpCenterVec3Ref.current.copy(getCenter(mesh));
      editMeshRef.current.worldToLocal(tmpCenterVec3Ref.current);

      const targetLocalPos = tmpCenterVec2Ref.current.set(
        tmpCenterVec3Ref.current.x,
        tmpCenterVec3Ref.current.y
      );

      return colorMapRef.current.reduce((prev, curr) => {
        const distPrev = targetLocalPos.distanceToSquared(arrToVec2(prev.center));
        const distCurr = targetLocalPos.distanceToSquared(arrToVec2(curr.center));

        return distCurr < distPrev ? curr : prev;
      }).color;
    };

    const setColor = (mesh: THREE.Object3D) => {
      if (!isMeshState(mesh) || mesh.userData.meshType !== MeshType.Concave) return;

      const color = findColor(mesh);
      getMat(mesh).color.copy(color);
    };

    editGroupRef.current.children.forEach(setColor);
    setColorMap();
  };

  const [action, setAction] = useState<ActionState | null>(null);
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
    if (!editMeshRef.current || !editGroupRef.current) return;
    const geo = new THREE.CylinderGeometry(
      EXTERNAL_SHAPE - DIFFERENCE,
      EXTERNAL_SHAPE - DIFFERENCE,
      0.01,
      128
    );
    geo.rotateX(Math.PI / 2);
    baseConcaveRef.current = createMesh(
      geo,
      baseMat.clone(),
      MeshType.Concave
    );
    baseConcaveRef.current.position.copy(editMeshRef.current.position);
    baseConcaveRef.current.quaternion.copy(editMeshRef.current.quaternion);
    baseConcaveRef.current.updateMatrix();
    baseConcaveRef.current.updateMatrixWorld();
    editGroupRef.current.add(baseConcaveRef.current);
    setColorMap();

  }, [editMeshRef]);

  useEffect(() => {
    if (!trigger) return;
    exporter(editMeshRef.current, preMeshRef.current).finally(() => setTrigger(false));
  }, [trigger]);

  useEffect(() => {
    if (!action) return;

    const command = ((): History | null => {
      if (action.type === 'pen') {

      }
      if (action.type === 'bucket') {
        const { id, newClr, oldClr } = action;
        const mesh = editGroupRef.current.children
          .filter(isMeshState)
          .find(m => m.userData.id === id && m.userData.meshType === MeshType.Concave);
        if (!mesh) return null;

        getMat(mesh).color.copy(newClr);
        setColorMap();

        return {
          undo: () => {
            getMat(mesh).color.copy(oldClr);
            setColorMap();
          },
          redo: () => {
            getMat(mesh).color.copy(newClr);
            setColorMap();
          },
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
          <group ref={editGroupRef} {...editGroupHandlers} />
          <mesh position={[0, -THICKNESS / 2, 0]} material={baseMat}>
            <latheGeometry args={[lathePoints, 128]} />
          </mesh>
          <mesh
            ref={editMeshRef}
            position={[0, THICKNESS / 2 - DENT, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            visible={tool !== 'bucket'}
            {...editMeshHandlers}
          >
            <circleGeometry args={[EXTERNAL_SHAPE - DIFFERENCE, 128]} />
            <meshStandardMaterial transparent opacity={0} />
          </mesh>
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

export default function Scene({ material = 'metal' }: SceneProps) {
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
