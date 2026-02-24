'use client';

import * as THREE from 'three';
import { DENT, MeshType } from './constants';
import useWebWorker from './worker';
import { useHistory, useOther, useTasks, useTools, type History } from './store';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RefObject, useEffect, useRef, useState } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import { useShallow } from 'zustand/react/shallow';
// import { v4 as uuid } from 'uuid';

const _BOX_1 = new THREE.Box3();
const _BOX_2 = new THREE.Box3();
export function checkCollision(mesh1: THREE.Mesh, mesh2: THREE.Mesh): boolean {
  if (!mesh1 || !mesh2) return false;
  mesh1.updateMatrixWorld();
  mesh2.updateMatrixWorld();
  _BOX_1.setFromObject(mesh1);
  _BOX_2.setFromObject(mesh2);
  return _BOX_1.intersectsBox(_BOX_2);
}

const _CENTER_VEC3 = new THREE.Vector3();

export function getCenter(obj: THREE.Object3D): THREE.Vector2Like {
  _BOX_1.setFromObject(obj);
  _BOX_1.getCenter(_CENTER_VEC3);
  const { x, y } = _CENTER_VEC3;
  return { x, y };
}

export function getMats(mesh: THREE.Mesh): THREE.Material[] {
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
}

export function meshAttrDispose(mesh: THREE.Mesh): void {
  mesh.geometry.dispose();
  getMats(mesh).forEach(m => m.dispose());
}

const tmpDir = new THREE.Vector2();
const tmpNormal = new THREE.Vector2();

export function updateGeometryPre(geo: THREE.BufferGeometry, points: THREE.Vector2Like[]) {
  if (points.length < 2) {
    geo.deleteAttribute('position');
    geo.setIndex(null);
    return;
  }

  const radius = 0.1;
  const depth = DENT;
  const vertices: number[] = [];

  const topIndices: number[] = [];
  const otherIndices: number[] = [];

  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    if (i < points.length - 1) {
      tmpDir.set(points[i + 1].x - curr.x, points[i + 1].y - curr.y).normalize();
    } else if (i > 0) {
      tmpDir.set(curr.x - points[i - 1].x, curr.y - points[i - 1].y).normalize();
    }
    tmpNormal.set(-tmpDir.y, tmpDir.x).multiplyScalar(radius);

    vertices.push(curr.x + tmpNormal.x, curr.y + tmpNormal.y, depth);
    vertices.push(curr.x - tmpNormal.x, curr.y - tmpNormal.y, depth);
    vertices.push(curr.x + tmpNormal.x, curr.y + tmpNormal.y, 0);
    vertices.push(curr.x - tmpNormal.x, curr.y - tmpNormal.y, 0);

    const currIdx = 4 * i;

    if (i === 0) {
      otherIndices.push(currIdx + 0, currIdx + 2, currIdx + 1);
      otherIndices.push(currIdx + 1, currIdx + 2, currIdx + 3);
    }

    if (i > 0) {
      const prev = 4 * (i - 1);
      // 天面
      topIndices.push(prev + 0, prev + 1, currIdx + 0);
      topIndices.push(prev + 1, currIdx + 1, currIdx + 0);
      // 底面と側面
      otherIndices.push(prev + 2, currIdx + 2, prev + 3);
      otherIndices.push(prev + 3, currIdx + 2, currIdx + 3);
      otherIndices.push(prev + 0, currIdx + 0, prev + 2);
      otherIndices.push(prev + 2, currIdx + 0, currIdx + 2);
      otherIndices.push(prev + 1, prev + 3, currIdx + 1);
      otherIndices.push(prev + 3, currIdx + 3, currIdx + 1);
    }

    if (i === points.length - 1 && i > 0) {
      otherIndices.push(currIdx + 0, currIdx + 1, currIdx + 2);
      otherIndices.push(currIdx + 1, currIdx + 3, currIdx + 2);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex([...topIndices, ...otherIndices]);
  geo.clearGroups();
  geo.addGroup(0, topIndices.length, 0);
  geo.addGroup(topIndices.length, otherIndices.length, 1);
  geo.computeVertexNormals();
}

export function updateGeometryFin(
  geo: THREE.BufferGeometry,
  points: THREE.Vector2Like[],
  radius: number = 0.1,
) {
  if (points.length < 2) {
    geo.deleteAttribute('position');
    geo.setIndex(null);
    return;
  }

  const leftPoints: THREE.Vector2[] = [];
  const rightPoints: THREE.Vector2[] = [];

  for (let i = 0; i < points.length; i++) {
    const curr = new THREE.Vector2(points[i].x, points[i].y);
    const dir = new THREE.Vector2();

    if (i < points.length - 1) {
      dir.subVectors(new THREE.Vector2(points[i + 1].x, points[i + 1].y), curr).normalize();
    } else {
      dir.subVectors(curr, new THREE.Vector2(points[i - 1].x, points[i - 1].y)).normalize();
    }

    const normal = new THREE.Vector2(-dir.y, dir.x).multiplyScalar(radius);

    leftPoints.push(new THREE.Vector2().addVectors(curr, normal));
    rightPoints.push(new THREE.Vector2().subVectors(curr, normal));
  }

  const shape = new THREE.Shape();
  shape.moveTo(leftPoints[0].x, leftPoints[0].y);

  for (let i = 1; i < leftPoints.length; i++) {
    shape.lineTo(leftPoints[i].x, leftPoints[i].y);
  }

  for (let i = rightPoints.length - 1; i >= 0; i--) {
    shape.lineTo(rightPoints[i].x, rightPoints[i].y);
  }

  shape.closePath();

  const extrudeSettings = {
    depth: DENT,
    bevelEnabled: false,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  };

  const newGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);

  newGeo.translate(0, 0, 0);

  geo.copy(newGeo);
  newGeo.dispose();
}

function useToolOps() {
  const { postCsgWorker, postIslWorker } = useWebWorker();

  const applySubtraction = async (targetMesh: THREE.Mesh, convexMesh: THREE.Mesh) => {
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

        const newMesh = new THREE.Mesh(newGeo, targetMesh.material);
        newMesh.castShadow = true;
        newMesh.receiveShadow = true;

        return newMesh;
      }
    } catch (e) {
      console.error('CSG Error:', e);
    }
    return null;
  };

  const getSeparateMeshes = async (mesh: THREE.Mesh) => {
    const res = await postIslWorker(mesh);
    if (!res.success || !res.result) return null;

    const meshArr: THREE.Mesh[] = [];
    for (const { position, normal } of res.result) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(position, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
      const newMesh = new THREE.Mesh(geo, (mesh.material as THREE.MeshStandardMaterial).clone());
      newMesh.castShadow = true;
      newMesh.receiveShadow = true;
      meshArr.push(newMesh);
    }
    return meshArr;
  };

  return { applySubtraction, getSeparateMeshes };
}

type Handlers = {
  onPointerDown: (e: ThreeEvent<PointerEvent>) => void | Promise<void>;
  onPointerUp: (e: ThreeEvent<PointerEvent>) => void | Promise<void>;
  onPointerEnter: (e: ThreeEvent<PointerEvent>) => void | Promise<void>;
  onPointerMove: (e: ThreeEvent<PointerEvent>) => void | Promise<void>;
  onPointerLeave: (e: ThreeEvent<PointerEvent>) => void | Promise<void>;
};

type ToolHandlerReturn = {
  editMeshHandlers: Partial<Handlers>;
  editGroupHandlers: Partial<Handlers>;
};

function usePen(
  baseMeshRef: RefObject<THREE.Mesh>,
  previewMeshRef: RefObject<THREE.Mesh>,
  groupRef: RefObject<THREE.Mesh>,

): ToolHandlerReturn {
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const pointsRef = useRef<THREE.Vector2Like[]>(null!);
  const isPointsUpdateRef = useRef<boolean>(false);

  const { pushHistory } = useHistory(useShallow(s => ({ ...s })));
  const { applySubtraction, getSeparateMeshes } = useToolOps();
  const { postChaikinWorker, postSmoothWorker } = useWebWorker();
  const { setWorking } = useTasks.getState();

  const baseMat = baseMeshRef.current.material as THREE.MeshStandardMaterial;

  const getConvexMat = () => {
    const { color } = useTools.getState();
    const mats = [baseMat.clone(), baseMat];
    mats[0].color.set(color);
    return mats;
  };

  const handleFinDrawing = async () => {
    if (!isDrawing) return;
    if (pointsRef.current.length < 2) {
      if (previewMeshRef.current) {
        previewMeshRef.current.geometry.deleteAttribute('position');
        previewMeshRef.current.geometry.setIndex(null);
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
    const convexMesh = new THREE.Mesh(geo, getConvexMat());
    convexMesh.position.copy(previewMeshRef.current.position);
    convexMesh.rotation.copy(previewMeshRef.current.rotation);
    convexMesh.updateMatrixWorld(true);

    const parent = groupRef.current;

    const currentMeshes = parent.children.filter(
      o => o instanceof THREE.Mesh,
    ) as THREE.Mesh[];
    const originalState = [...currentMeshes];

    let anyChanged = false;
    const nextMeshes: THREE.Mesh[] = [];
    const targetsToRemove: THREE.Mesh[] = [];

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
    previewMeshRef.current.geometry.deleteAttribute('position');
    previewMeshRef.current.geometry.setIndex(null);
    setWorking(null);
  };

  const pointerEventTmpVec3 = useRef<THREE.Vector3>(new THREE.Vector3());

  const editMeshHandlers = {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      setIsDrawing(true);
      pointerEventTmpVec3.current.copy(e.point);
      baseMeshRef.current.worldToLocal(pointerEventTmpVec3.current);
      pointsRef.current = [{ x: pointerEventTmpVec3.current.x, y: pointerEventTmpVec3.current.y }];
      isPointsUpdateRef.current = true;
    },
    onPointerUp: handleFinDrawing,
    onPointerEnter: (e: ThreeEvent<PointerEvent>) => { },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      if (!isDrawing) return;
      e.stopPropagation();
      pointerEventTmpVec3.current.copy(e.point);
      baseMeshRef.current.worldToLocal(pointerEventTmpVec3.current);

      const lastPoint = pointsRef.current[pointsRef.current.length - 1];
      if (lastPoint) {
        const dist = Math.sqrt(
          Math.pow(pointerEventTmpVec3.current.x - lastPoint.x, 2) +
          Math.pow(pointerEventTmpVec3.current.y - lastPoint.y, 2),
        );
        if (dist < 0.05) return;
      }

      pointsRef.current.push({
        x: pointerEventTmpVec3.current.x,
        y: pointerEventTmpVec3.current.y,
      });
      isPointsUpdateRef.current = true;
    },
    onPointerLeave: handleFinDrawing,
  };

  return { editMeshHandlers, editGroupHandlers: {} };
}

function usePaint(): ToolHandlerReturn {
  const getMatForPaint = (m: THREE.Mesh) =>
    (Array.isArray(m.material)
      ? m.material[0]
      : m.material) as THREE.MeshStandardMaterial;
  const beforeMatClrMapRef = useRef<Map<string, THREE.Color>>(new Map());
  const { pushHistory } = useHistory.getState();

  const handlePaintPreview = ({ object }: ThreeEvent<PointerEvent>) => {
    const { color } = useTools.getState();
    const mesh = object as THREE.Mesh;
    const mat = getMatForPaint(mesh);
    if (!beforeMatClrMapRef.current.has(mesh.uuid))
      beforeMatClrMapRef.current.set(mesh.uuid, mat.color.clone());
    mat.color.set(color);
  };


  const handlePaintPreBack = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const { color } = useTools.getState();
    const mesh = e.object as THREE.Mesh;
    const oldColor = beforeMatClrMapRef.current.get(mesh.uuid);
    if (!oldColor) return;
    const mat = getMatForPaint(mesh);
    mat.color.copy(oldColor as THREE.Color);
    beforeMatClrMapRef.current.delete(mesh.uuid);
  };

  const handlePaint = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const { color } = useTools.getState();
    const mesh = e.object as THREE.Mesh;
    const mat = getMatForPaint(mesh);
    const oldColor = beforeMatClrMapRef.current.get(mesh.uuid)?.clone() || mat.color.clone();
    const newColor = new THREE.Color(color);
    if (oldColor.equals(newColor)) return;

    const command: History = {
      undo: () => { getMatForPaint(mesh).color.copy(oldColor) },
      redo: () => { getMatForPaint(mesh).color.copy(newColor) },
    };
    pushHistory(command);
    beforeMatClrMapRef.current.delete(mesh.uuid);
  };
  const editGroupHandlers = {

  }
  return { editMeshHandlers: {}, editGroupHandlers }
}

type SetMeshType = {

}

interface HistoryCommand {
  type: MeshType;
  data: {
    id: string;
    points?: THREE.Vector2Like[];
    radius?: number;
    position?: THREE.Vector3;
    color?: string;
  };
}

type ClrMapType = {
  center: THREE.Vector2Like;
  color: string;
}

export function useToolHandler(baseMat: THREE.MeshStandardMaterial) {
  const editMeshRef = useRef<THREE.Mesh>(null!);
  const editGroupRef = useRef<THREE.Group>(null!);
  const preMeshRef = useRef<THREE.Mesh>(null!);
  const baseConcaveRef = useRef<THREE.Mesh>(null!);

  useEffect(() => {
    if (!editMeshRef.current) return;
    baseConcaveRef.current = new THREE.Mesh(editMeshRef.current.geometry.clone(), baseMat.clone());
    baseConcaveRef.current.userData.type = MeshType.Concave
    baseConcaveRef.current.position.copy(editMeshRef.current.position);
    baseConcaveRef.current.rotation.copy(editMeshRef.current.rotation);
    baseConcaveRef.current.updateMatrix();
    baseConcaveRef.current.updateMatrixWorld();
    editGroupRef.current.add(baseConcaveRef.current);
  }, [editMeshRef]);

  const [concaves, setConcaves] = useState<SetMeshType[]>([]);
  const [history, setHistory] = useState<HistoryCommand | null>(null);
  const [clrMap, setClrMap] = useState<ClrMapType[]>([]);

  const { tool } = useTools(useShallow(s => ({ ...s })));





  return { editMeshRef, editGroupRef, preMeshRef };
}
