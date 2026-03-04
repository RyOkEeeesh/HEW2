'use client';

import * as THREE from 'three';
import { DENT, MeshType, ToolType, Vec2Arr } from './constants';
import useWebWorker from './worker';
import { useHistory, useTasks, useTools, type History } from './store';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { act, Dispatch, RefObject, SetStateAction, useEffect, useRef, useState } from 'react';
import { ThreeEvent, type EventHandlers } from '@react-three/fiber';
import { arrToVec2, createMesh, getCenter, getMat, isMeshState, MeshState, updateGeometryFin, updateGeometryPre } from './threeUnits';
import { v4 as uuid } from 'uuid';
import { useShallow } from 'zustand/react/shallow';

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
        newGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(res.result.position), 3));
        newGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(res.result.normal), 3));
        if (res.result.index) {
          newGeo.setIndex(new THREE.BufferAttribute(new Uint32Array(res.result.index), 1));
        }

        if (targetMesh.parent) {
          const inverseParentMat = targetMesh.parent.matrixWorld.clone().invert();
          newGeo.applyMatrix4(inverseParentMat);
        }

        const newMesh = createMesh(newGeo, targetMesh.material, targetMesh.userData.meshType);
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
      const newMesh = createMesh(geo, getMat(mesh).clone(), mesh.userData.meshType);
      newMesh.castShadow = true;
      newMesh.receiveShadow = true;
      meshArr.push(newMesh);
    }
    return meshArr;
  };

  return { applySubtraction, getSeparateMeshes };
}

type setAction = Dispatch<SetStateAction<ActionState | null>>;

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
  width: number;
}

type ToolProps = {
  setAction: setAction;
  editMeshRef: RefObject<THREE.Mesh>;
  editGroupRef: RefObject<THREE.Group>;
  baseConcaveRef: RefObject<MeshState>;
  preMeshRef: RefObject<THREE.Mesh>;
};

function usePen({ setAction, baseConcaveRef, preMeshRef }: ToolProps): ToolHandlerReturn {
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const pointsRef = useRef<Vec2Arr[]>(null!);

  const { postChaikinWorker, postSmoothWorker } = useWebWorker();
  const { setWorking } = useTasks.getState();

  const resetPre = () => {
    if (!preMeshRef.current) return;
    preMeshRef.current.geometry.deleteAttribute('position');
    preMeshRef.current.geometry.setIndex(null);
    preMeshRef.current.visible = false;
  };

  const handleFinDrawing = async () => {
    if (!isDrawing) return;
    if (pointsRef.current.length < 2) {
      resetPre();
      setIsDrawing(false);
      return;
    }

    const { width, lineChaikin, lineSmooth } = useTools.getState();

    setWorking('線の角を丸くする');
    if (lineChaikin) pointsRef.current = await postChaikinWorker(pointsRef.current);
    setWorking('線をなめらかにする');
    if (lineSmooth) pointsRef.current = await postSmoothWorker(pointsRef.current);

    setAction({
      id: uuid(),
      type: 'pen',
      points: pointsRef.current,
      width,
    });
    setIsDrawing(false);
    pointsRef.current = [];
    resetPre();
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
      pointsRef.current = [[pointerEventTmpVec3.x, pointerEventTmpVec3.y]];
    },
    onPointerUp: handleFinDrawing,
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      pointerEventTmpVec3.copy(e.point);
      preMeshRef.current.visible = true;
      if (isDrawing) {
        const { width, color } = useTools.getState();
        baseConcaveRef.current.worldToLocal(pointerEventTmpVec3);
        if (pointsRef.current.length) {
          const lastPoint = pointsRef.current[pointsRef.current.length - 1];
          const dist = Math.sqrt(Math.pow(pointerEventTmpVec3.x - lastPoint[0], 2) + Math.pow(pointerEventTmpVec3.y - lastPoint[1], 2));
          if (dist < 0.05) return;
        }
        pointsRef.current.push([pointerEventTmpVec3.x, pointerEventTmpVec3.y]);
        getMat(preMeshRef.current as MeshState).color.set(color);
        updateGeometryPre(preMeshRef.current.geometry, pointsRef.current, width);
      } else {
      }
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

function useBucket({ setAction }: ToolProps): ToolHandlerReturn {
  const editGroupHandlers = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      const { color: activeColor } = useTools.getState();
      const mesh = e.object;
      if (!isMeshState(mesh)) return;
      const mat = getMat(mesh);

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
      console.log(mesh);
      if (!isMeshState(mesh)) return;
      const { color } = useTools.getState();
      const mat = getMat(mesh);

      const oldClr = mesh.userData.originalColor?.clone() || mat.color.clone();
      const newClr = new THREE.Color(color);

      if (oldClr.equals(newClr)) return;

      setAction({
        id: mesh.userData.id,
        type: 'bucket',
        oldClr,
        newClr,
      });

      delete mesh.userData.originalColor;
    },
  };

  return { editMeshHandlers: {}, editGroupHandlers };
}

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

export function useToolHandlers(baseMat: THREE.MeshStandardMaterial) {
  const editMeshRef = useRef<THREE.Mesh>(null!);
  const editGroupRef = useRef<THREE.Group>(null!);
  const preMeshRef = useRef<THREE.Mesh>(null!);
  const baseConcaveRef = useRef<MeshState>(null!);

  const { setWorking } = useTasks.getState();
  const [action, setAction] = useState<ActionState | null>(null);
  const ToolProps: ToolProps = { setAction, editMeshRef, editGroupRef, preMeshRef, baseConcaveRef };
  const EMPTY = { editMeshHandlers: {}, editGroupHandlers: {} };
  const handler: Record<Partial<ToolType>, ToolHandlerReturn> = {
    preview: EMPTY,
    pen: usePen(ToolProps),
    bucket: useBucket(ToolProps),
  };

  const { pushHistory } = useHistory.getState();
  const { tool } = useTools(useShallow(s => ({ ...s })));
  const { applySubtraction, getSeparateMeshes } = useToolOps();

  // const convexListRef = useRef<ConvexType[]>([]);
  const colorMapRef = useRef<ColorMap[]>([]);

  const tmpCenterVec2Ref = useRef<THREE.Vector2>(new THREE.Vector2());
  const tmpCenterVec3Ref = useRef<THREE.Vector3>(new THREE.Vector3());

  const suncRotation = (mesh: THREE.Mesh) => mesh.quaternion.copy(baseConcaveRef.current.quaternion);

  const getConvexMat = () => {
    const { color } = useTools.getState();
    const mats = [baseMat.clone(), baseMat];
    mats[0].color.set(color);
    return mats;
  };

  const setColorMap = (map?: ColorMap[]) => {
    if (!editGroupRef.current) return;
    if (map) {
      colorMapRef.current = map;
      return;
    }
    colorMapRef.current = [];
    const children = editGroupRef.current.children;
    const len = children.length;
    for (let i = 0, l = len; i < l; i++) {
      const cur = children[i];
      if (isMeshState(cur) && cur.userData.meshType === MeshType.Concave) {
        tmpCenterVec3Ref.current.copy(getCenter(cur));
        const { x, y } = editMeshRef.current.worldToLocal(tmpCenterVec3Ref.current);
        colorMapRef.current.push({
          center: [x, y],
          color: getMat(cur).color.clone(),
        });
      }
    }
  };

  const RePaintConcave = () => {
    if (!editGroupRef.current || !editMeshRef.current) return;

    const findColor = (mesh: THREE.Mesh) => {
      if (colorMapRef.current.length === 0) return baseMat.color.clone();

      tmpCenterVec3Ref.current.copy(getCenter(mesh));
      editMeshRef.current.worldToLocal(tmpCenterVec3Ref.current);

      const targetLocalPos = tmpCenterVec2Ref.current.set(tmpCenterVec3Ref.current.x, tmpCenterVec3Ref.current.y);

      const len = colorMapRef.current.length;
      let prev = colorMapRef.current[0];

      for (let i = 1; i < len; i++) {
        const curr = colorMapRef.current[i];
        const distPrev = targetLocalPos.distanceToSquared(arrToVec2(prev.center));
        const distCurr = targetLocalPos.distanceToSquared(arrToVec2(curr.center));
        prev = distCurr < distPrev ? curr : prev;
      }

      return prev.color;
    };

    const setColor = (mesh: THREE.Object3D) => {
      if (!isMeshState(mesh) || mesh.userData.meshType !== MeshType.Concave) return;

      const color = findColor(mesh);
      getMat(mesh).color.copy(color);
    };

    const len = editGroupRef.current.children.length;

    for (let i = 0; i < len; i++) setColor(editGroupRef.current.children[i]);

    setColorMap();
  };

  const reBuild = async () => {
    if (!editGroupRef.current || !baseConcaveRef.current) return;
    const children = editGroupRef.current.children;
    try {
      const len = children.length;
      let concave = baseConcaveRef.current;
      let isConcaveChange = false;

      for (let i = 0; i < len; i++) {
        const mesh = children[i];
        if (isMeshState(mesh) && mesh.userData.meshType !== MeshType.Concave) {
          const result = await applySubtraction(concave, mesh);
          if (result) {
            concave = result;
            isConcaveChange = true;
          }
        }
      }

      if (!isConcaveChange) {
        setWorking(null);
        return;
      }

      setWorking('破片を分離中...');
      const separatedMeshes = await getSeparateMeshes(concave);

      if (separatedMeshes && separatedMeshes.length > 0) {
        children.filter(child => isMeshState(child) && child.userData.meshType === MeshType.Concave).forEach(m => editGroupRef.current.remove(m));
        for (const mesh of separatedMeshes) editGroupRef.current.add(mesh);
        RePaintConcave();
      }
    } catch (error) {
      console.error('Rebuild failed:', error);
    } finally {
      setWorking(null);
    }
  };

  useEffect(() => {
    if (!editMeshRef.current || !editGroupRef.current) return;
    baseConcaveRef.current = createMesh(editMeshRef.current.geometry.clone(), baseMat.clone(), MeshType.Concave);
    baseConcaveRef.current.position.copy(editMeshRef.current.position);
    baseConcaveRef.current.rotation.copy(editMeshRef.current.rotation);
    baseConcaveRef.current.updateMatrix();
    baseConcaveRef.current.updateMatrixWorld();
    editGroupRef.current.add(baseConcaveRef.current);
    setColorMap();
  }, [editMeshRef]);

  useEffect(() => {
    if (!action) return;

    const processAction = async () => {
      const command = await (async (): Promise<History | null> => {
        if (action.type === 'pen') {
          const geo = new THREE.BufferGeometry();
          updateGeometryFin(geo, action.points, action.width);
          const mesh = createMesh(geo, getConvexMat(), MeshType.Stroke, action.id);
          suncRotation(mesh);
          editGroupRef.current.add(mesh);
          await reBuild();
          return {
            undo: async () => {
              editGroupRef.current.remove(mesh);
              await reBuild();
            },
            redo: async () => {
              editGroupRef.current.add(mesh);
              await reBuild();
            },
          };
        }
        if (action.type === 'bucket') {
          const { id, newClr, oldClr } = action;
          const mesh = editGroupRef.current.children.filter(isMeshState).find(m => m.userData.id === id && m.userData.meshType === MeshType.Concave);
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
          };
        }
        return null;
      })();

      if (command) pushHistory(command);
      setAction(null);
    };

    processAction();
  }, [action]);

  return {
    refs: { editMeshRef, editGroupRef, preMeshRef },
    handlers: handler[tool],
    camControlsEnabled: tool === 'preview',
  };
}

export type ActionState = PenAction | BucketAction;
