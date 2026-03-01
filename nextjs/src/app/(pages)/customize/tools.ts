'use client';

import * as THREE from 'three';
import { DENT, MeshType, ToolType } from './constants';
import useWebWorker from './worker';
import { useHistory, useTasks, useTools, type History } from './store';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Dispatch, RefObject, SetStateAction, useEffect, useRef, useState } from 'react';
import { ThreeEvent, type EventHandlers } from '@react-three/fiber';
import { useShallow } from 'zustand/react/shallow';
import {
  checkCollision,
  createMesh,
  getMat,
  isMeshState,
  meshAttrDispose,
  MeshState,
  updateGeometryFin,
} from './threeUnits';
// import { v4 as uuid } from 'uuid';

function useToolOps() {
  const { postCsgWorker, postIslWorker } = useWebWorker();

  const applySubtraction = async (targetMesh: MeshState, convexMesh: MeshState) => {
    targetMesh.updateMatrixWorld(true);
    convexMesh.updateMatrixWorld(true);

    const targetGeo = BufferGeometryUtils.mergeVertices(targetMesh.geometry.clone());
    targetGeo.applyMatrix4(targetMesh.matrixWorld);

    const cutterGeo = BufferGeometryUtils.mergeVertices(convexMesh.geometry.clone());
    cutterGeo.applyMatrix4(convexMesh.matrixWorld);

    try {
      const res = await postCsgWorker(targetGeo, cutterGeo, 'sub');

      if (res.success && res.result) {
        const newGeo = new THREE.BufferGeometry();
        newGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(new Float32Array(res.result.position), 3),
        );
        newGeo.setAttribute(
          'normal',
          new THREE.BufferAttribute(new Float32Array(res.result.normal), 3),
        );
        if (res.result.index) {
          newGeo.setIndex(new THREE.BufferAttribute(new Uint32Array(res.result.index), 1));
        }

        if (targetMesh.parent) {
          const inverseParentMat = targetMesh.parent.matrixWorld.clone().invert();
          newGeo.applyMatrix4(inverseParentMat);
        }

        const newMesh = createMesh(newGeo, targetMesh.material);
        newMesh.castShadow = true;
        newMesh.receiveShadow = true;

        return newMesh;
      }
    } catch (e) {
      console.error('CSG Error:', e);
    }
    return null;
  };

  const getSeparateMeshes = async (mesh: MeshState) => {
    const res = await postIslWorker(mesh);
    if (!res.success || !res.result) return null;

    const meshArr: MeshState[] = [];
    for (const { position, normal } of res.result) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(position, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
      const newMesh = createMesh(geo, [getMat(mesh).clone()]);
      newMesh.castShadow = true;
      newMesh.receiveShadow = true;
      meshArr.push(newMesh);
    }
    return meshArr;
  };

  return { applySubtraction, getSeparateMeshes };
}

type ToolHandlerReturn = {
  editMeshHandlers: Partial<EventHandlers>;
  editGroupHandlers: Partial<EventHandlers>;
};

type BaseAction = {
  id: string;
  type: ToolType;
};

interface PenAction extends BaseAction {
  type: 'pen';
  points: [number, number][];
  radius: number;
}

type setAction = Dispatch<SetStateAction<ActionState | null>>;

export function usePen(
  setAction: setAction,
  baseMat: THREE.MeshStandardMaterial,
  baseConcaveRef: RefObject<THREE.Mesh>,
  preMeshRef: RefObject<THREE.Mesh>,
  groupRef: RefObject<THREE.Group>,
): ToolHandlerReturn {
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const pointsRef = useRef<THREE.Vector2Like[]>(null!);
  const isPointsUpdateRef = useRef<boolean>(false);

  const { pushHistory } = useHistory(useShallow(s => ({ ...s })));
  const { applySubtraction, getSeparateMeshes } = useToolOps();
  const { postChaikinWorker, postSmoothWorker } = useWebWorker();
  const { setWorking } = useTasks.getState();

  const getConvexMat = () => {
    const { color } = useTools.getState();
    const mats = [baseMat.clone(), baseMat];
    mats[0].color.set(color);
    return mats;
  };

  const handleFinDrawing = async () => {
    if (!isDrawing) return;
    if (pointsRef.current.length < 2) {
      if (preMeshRef.current) {
        preMeshRef.current.geometry.deleteAttribute('position');
        preMeshRef.current.geometry.setIndex(null);
      }
      setIsDrawing(false);
      return;
    }

    const { lineChaikin, lineSmooth } = useTools.getState();

    const geo = new THREE.BufferGeometry();
    setWorking('線の角を丸くする');
    if (lineChaikin) pointsRef.current = await postChaikinWorker(pointsRef.current);
    setWorking('線をなめらかにする');
    if (lineSmooth) pointsRef.current = await postSmoothWorker(pointsRef.current);
    setWorking('ジオメトリを作成');
    updateGeometryFin(geo, pointsRef.current);
    const convexMesh = createMesh(geo, getConvexMat());
    convexMesh.position.copy(preMeshRef.current.position);
    convexMesh.rotation.copy(preMeshRef.current.rotation);
    convexMesh.updateMatrixWorld(true);

    const parent = groupRef.current;

    const currentMeshes = parent.children.filter(isMeshState);
    const originalState = [...currentMeshes];

    let anyChanged = false;
    const nextMeshes: MeshState[] = [];
    const targetsToRemove: MeshState[] = [];

    for (const mesh of currentMeshes) {
      if (checkCollision(mesh, convexMesh)) {
        anyChanged = true;
        targetsToRemove.push(mesh);

        const subMesh = await applySubtraction(mesh, convexMesh);
        if (subMesh) {
          const separated = await getSeparateMeshes(subMesh);
          if (separated && separated.length > 0) nextMeshes.push(...separated);
          subMesh.geometry.dispose();
        }
      } else {
        nextMeshes.push(mesh);
      }
    }

    if (anyChanged) {
      parent.remove(...targetsToRemove);
      parent.add(...nextMeshes);
      groupRef.current.add(convexMesh);
      setIsDrawing(false);

      const history: History = {
        undo: () => {
          groupRef.current.remove(convexMesh);
          parent.remove(...nextMeshes);
          parent.add(...originalState);
        },
        redo: () => {
          groupRef.current.add(convexMesh);
          parent.remove(...originalState);
          parent.add(...nextMeshes);
        },
        dispose: () => {
          nextMeshes.forEach(m => meshAttrDispose(m));
          convexMesh.geometry.dispose();
        },
      };
      pushHistory(history);
    } else {
      geo.dispose();
    }

    pointsRef.current = [];
    preMeshRef.current.geometry.deleteAttribute('position');
    preMeshRef.current.geometry.setIndex(null);
    setWorking(null);
  };

  const pointerEventTmpVec3 = new THREE.Vector3();

  const editMeshHandlers = {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      setIsDrawing(true);
      pointerEventTmpVec3.copy(e.point);
      baseConcaveRef.current.worldToLocal(pointerEventTmpVec3);
      pointsRef.current = [{ x: pointerEventTmpVec3.x, y: pointerEventTmpVec3.y }];
      isPointsUpdateRef.current = true;
    },
    onPointerUp: handleFinDrawing,
    onPointerEnter: (e: ThreeEvent<PointerEvent>) => {},
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      if (!isDrawing) return;
      e.stopPropagation();
      pointerEventTmpVec3.copy(e.point);
      baseConcaveRef.current.worldToLocal(pointerEventTmpVec3);

      const lastPoint = pointsRef.current[pointsRef.current.length - 1];
      if (lastPoint) {
        const dist = Math.sqrt(
          Math.pow(pointerEventTmpVec3.x - lastPoint.x, 2) +
            Math.pow(pointerEventTmpVec3.y - lastPoint.y, 2),
        );
        if (dist < 0.05) return;
      }

      pointsRef.current.push({
        x: pointerEventTmpVec3.x,
        y: pointerEventTmpVec3.y,
      });
      isPointsUpdateRef.current = true;
    },
    onPointerLeave: handleFinDrawing,
  };

  return { editMeshHandlers, editGroupHandlers: {} };
}

interface BucketAction extends BaseAction {
  type: 'bucket';
  oldClr: THREE.Color;
  newClr: THREE.Color;
}

export function useBucket(setAction: setAction): ToolHandlerReturn {
  const editGroupHandlers = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      const { color: activeColor } = useTools.getState();
      const mesh = e.object;
      if (!isMeshState(mesh)) return;
      const mat = getMat(mesh);

      console.log(mat);

      if (mesh.userData.originalColor === undefined) {
        mesh.userData.originalColor = mat.color.clone();
      }
      mat.color.set(activeColor);
    },

    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      const mesh = e.object;
      if (!isMeshState(mesh)) return;
      const mat = getMat(mesh);

      if (mesh.userData.originalColor) {
        mat.color.copy(mesh.userData.originalColor);
        delete mesh.userData.originalColor;
      }
    },

    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      const mesh = e.object;
      if (!isMeshState(mesh)) return;
      const { color: activeColor } = useTools.getState();
      const mat = getMat(mesh);

      const oldColor = mesh.userData.originalColor?.clone() || mat.color.clone();
      const newColor = new THREE.Color(activeColor);

      if (oldColor.equals(newColor)) return;

      mat.color.set(newColor);
      useHistory.getState().pushHistory({
        undo: () => {
          getMat(mesh).color.copy(oldColor);
        },
        redo: () => {
          getMat(mesh).color.copy(newColor);
        },
      });
      delete mesh.userData.originalColor;
    },
  };

  return { editMeshHandlers: {}, editGroupHandlers };
}

export type ActionState = PenAction | BucketAction;
