'use client';

import {
  forwardRef,
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
} from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  OrbitControls,
  PresentationControls,
  PerspectiveCamera,
} from '@react-three/drei';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CSGMsg, CSGResult, CSGType, IslMsg, IslResult } from './constants';
import { DENT, DIFFERENCE, EXTERNAL_SHAPE, THICKNESS } from './constants';
import { fitObject } from './camCtrl';
import { useStore, useTools, type Command } from './store';
import { useShallow } from 'zustand/react/shallow';
import { GLTFExporter } from 'three-stdlib';
import { UploadFile } from './action';

const exporter = new GLTFExporter();

type Material = 'metal' | 'plastic';

const materialOfColor: Record<Material, THREE.MeshStandardMaterialParameters> = {
  metal: { color: '#666666', metalness: 0.6, roughness: 0.4 },
  plastic: { color: '#eeeeee', metalness: 0.1, roughness: 0.8 },
};

const box1 = new THREE.Box3();
const box2 = new THREE.Box3();
function checkCollision(mesh1: THREE.Mesh, mesh2: THREE.Mesh): boolean {
  if (!mesh1 || !mesh2) return false;
  mesh1.updateMatrixWorld();
  mesh2.updateMatrixWorld();
  box1.setFromObject(mesh1);
  box2.setFromObject(mesh2);
  return box1.intersectsBox(box2);
}

function getMats(mesh: THREE.Mesh): THREE.Material[] {
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
}

function meshAttrDispose(mesh: THREE.Mesh): void {
  mesh.geometry.dispose();
  getMats(mesh).forEach((m) => m.dispose());
}

function useWebWorker() {
  const csgWorkerRef = useRef<Worker | null>(null);
  const islWorkerRef = useRef<Worker | null>(null);

  useEffect(() => {
    const csg = new Worker(new URL('./CSGWorker.ts', import.meta.url), {
      type: 'module',
    });
    const isl = new Worker(new URL('./islWorker.ts', import.meta.url), {
      type: 'module',
    });
    csgWorkerRef.current = csg;
    islWorkerRef.current = isl;
    return () => {
      csg.terminate();
      isl.terminate();
    };
  }, []);

  function postCsgWorker(
    geoA: THREE.BufferGeometry,
    geoB: THREE.BufferGeometry,
    type: CSGType,
  ): Promise<CSGResult> {
    return new Promise((resolve, reject) => {
      const CSGWorker = csgWorkerRef.current;
      if (!CSGWorker) return reject(new Error('CSGWorker not initialized'));

      const handleMessage = (e: MessageEvent<CSGResult>) => {
        CSGWorker.removeEventListener('message', handleMessage);
        CSGWorker.removeEventListener('error', handleError);
        if (e.data.success) resolve(e.data);
        else reject(new Error(e.data.error || 'CSG calculation failed'));
      };

      const handleError = (err: ErrorEvent) => {
        CSGWorker.removeEventListener('message', handleMessage);
        CSGWorker.removeEventListener('error', handleError);
        reject(err);
      };

      CSGWorker.addEventListener('message', handleMessage);
      CSGWorker.addEventListener('error', handleError);

      const indexA = geoA.index ? geoA.index.array.slice() : undefined;
      const indexB = geoB.index ? geoB.index.array.slice() : undefined;

      const msg: CSGMsg = {
        type,
        obj: {
          positionA: geoA.attributes.position.array.slice(),
          normalA: geoA.attributes.normal.array.slice(),
          indexA: indexA,
          positionB: geoB.attributes.position.array.slice(),
          normalB: geoB.attributes.normal.array.slice(),
          indexB: indexB,
        },
      };

      const transfer: ArrayBufferLike[] = [
        msg.obj.positionA.buffer,
        msg.obj.normalA.buffer,
        msg.obj.positionB.buffer,
        msg.obj.normalB.buffer,
      ];
      if (msg.obj.indexA) transfer.push(msg.obj.indexA.buffer);
      if (msg.obj.indexB) transfer.push(msg.obj.indexB.buffer);

      CSGWorker.postMessage(msg, transfer);
    });
  }

  function postIslWorker(mesh: THREE.Mesh): Promise<IslResult> {
    return new Promise((resolve, reject) => {
      const islWorker = islWorkerRef.current;
      if (!islWorker) return reject(new Error('IslWorker not initialized'));

      const handleMessage = (e: MessageEvent<IslResult>) => {
        islWorker.removeEventListener('message', handleMessage);
        islWorker.removeEventListener('error', handleError);
        if (e.data.success) resolve(e.data);
        else reject(new Error(e.data.error || 'IslWorker calculation failed'));
      };

      const handleError = (err: ErrorEvent) => {
        islWorker.removeEventListener('message', handleMessage);
        islWorker.removeEventListener('error', handleError);
        reject(err);
      };

      islWorker.addEventListener('message', handleMessage);
      islWorker.addEventListener('error', handleError);

      const geo = mesh.geometry.clone();

      const msg: IslMsg = {
        positions: geo.attributes.position.array.slice(),
        normals: geo.attributes.normal.array.slice(),
      };
      const transfer: ArrayBufferLike[] = [
        msg.positions.buffer,
        msg.normals.buffer,
      ];

      islWorker?.postMessage(msg, transfer);
    });
  }

  return { postCsgWorker, postIslWorker };
}

const tmpDir = new THREE.Vector2();
const tmpNormal = new THREE.Vector2();

function updateGeometryPre(
  geo: THREE.BufferGeometry,
  points: THREE.Vector2Like[],
) {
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
      tmpDir
        .set(points[i + 1].x - curr.x, points[i + 1].y - curr.y)
        .normalize();
    } else if (i > 0) {
      tmpDir
        .set(curr.x - points[i - 1].x, curr.y - points[i - 1].y)
        .normalize();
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

// 非常に軽量な2D補間関数
function getSmoothPoints(points: THREE.Vector2Like[], segments: number = 5) {
  const result: THREE.Vector2[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 === points.length ? i + 1 : i + 2];

    for (let j = 0; j < segments; j++) {
      const t = j / segments;
      const t2 = t * t;
      const t3 = t2 * t;

      const x = 0.5 * (
        (2 * p1.x) +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3
      );
      const y = 0.5 * (
        (2 * p1.y) +
        (-p0.y + p2.y) * t +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3
      );
      result.push(new THREE.Vector2(x, y));
    }
  }
  result.push(new THREE.Vector2(points[points.length - 1].x, points[points.length - 1].y));
  return result;
}

function chaikin(points: THREE.Vector2Like[], iterations: number = 2) {
  let currentPoints = points;
  for (let i = 0; i < iterations; i++) {
    const next: THREE.Vector2Like[] = [];
    next.push(currentPoints[0]); // 始点
    for (let j = 0; j < currentPoints.length - 1; j++) {
      const p0 = currentPoints[j];
      const p1 = currentPoints[j + 1];
      // 25% と 75% の位置に新しい点を作る
      next.push(new THREE.Vector2(0.75 * p0.x + 0.25 * p1.x, 0.75 * p0.y + 0.25 * p1.y));
      next.push(new THREE.Vector2(0.25 * p0.x + 0.75 * p1.x, 0.25 * p0.y + 0.75 * p1.y));
    }
    next.push(currentPoints[currentPoints.length - 1]); // 終点
    currentPoints = next;
  }
  return currentPoints;
}

function updateGeometryFin(
  geo: THREE.BufferGeometry,
  points: THREE.Vector2Like[],
  radius: number = 0.1
) {
if (points.length < 2) {
    geo.deleteAttribute('position');
    geo.setIndex(null);
    return;
  }

  points = chaikin(points);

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

const lathePoints = [
  new THREE.Vector2(0, 0),
  new THREE.Vector2(EXTERNAL_SHAPE, 0),
  new THREE.Vector2(EXTERNAL_SHAPE, THICKNESS),
  new THREE.Vector2(EXTERNAL_SHAPE - DIFFERENCE, THICKNESS),
  new THREE.Vector2(EXTERNAL_SHAPE - DIFFERENCE, THICKNESS - DENT - 0.1),
  new THREE.Vector2(0, THICKNESS - DENT - 0.1),
];

const ManholeMesh = forwardRef<
  THREE.Mesh,
  { mat: THREE.MeshStandardMaterial;[key: string]: any }
>(({ mat, ...props }, ref) => (
    <>
      <mesh position={[0, -THICKNESS / 2, 0]} material={mat}>
        <latheGeometry args={[lathePoints, 128]} />
      </mesh>
      <mesh
        ref={ref}
        position={[0, THICKNESS / 2 - DENT, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        {...props}
      >
        <circleGeometry args={[EXTERNAL_SHAPE - DIFFERENCE, 128]} />
        <meshStandardMaterial transparent opacity={0} />
      </mesh>
    </>
  )
);

type SceneProps = {
  material?: Material;
};

export function Scene({
  material = 'metal'
}: SceneProps) {
  const baseMatRef = useRef<THREE.MeshStandardMaterial>(
    new THREE.MeshStandardMaterial({ ...materialOfColor[material] })
  );
  const cameraPosRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const exportGroupRef = useRef<THREE.Group>(null!);
  const convexGroupRef = useRef<THREE.Group>(null!);
  const concaveGroupRef = useRef<THREE.Group>(null!);
  const editMeshRef = useRef<THREE.Mesh>(null!);

  const [isDrawing, setIsDrawing] = useState(false);
  const drawingMeshRef = useRef<THREE.Mesh>(null!);
  const pointsRef = useRef<THREE.Vector2Like[]>([]);
  const isPointsUpdateRef = useRef(false);

  const { gl, camera, scene } = useThree();
  const { tool, color, trigger, setColor, setBaseColor, setTrigger } = useTools(useShallow(s => ({ ...s })));
  const { pushCommand } = useStore.getState();
  const { postCsgWorker, postIslWorker } = useWebWorker();

  useEffect(() => {
    const hex = `#${baseMatRef.current.color.getHexString()}`;
    setColor(hex);
    setBaseColor(hex);
    if (!editMeshRef.current || !concaveGroupRef.current) return;
    const mesh = new THREE.Mesh(
      editMeshRef.current.geometry.clone(),
      baseMatRef.current.clone(),
    );
    mesh.position.copy(editMeshRef.current.position);
    mesh.position.y += 0.1;
    mesh.rotation.copy(editMeshRef.current.rotation);
    mesh.updateMatrixWorld();

    concaveGroupRef.current.add(mesh);
  }, []);

  useLayoutEffect(() => {
    if (!exportGroupRef.current) return;
    const cam = camera as THREE.PerspectiveCamera;
    fitObject(cam, exportGroupRef.current, 1.1);
    cam.updateProjectionMatrix();
    cameraPosRef.current.copy(cam.position);
  }, [camera, exportGroupRef.current]);

  useEffect(() => {
    if (!trigger) return;

    const saveProcess = async () => {
      exportGroupRef.current.updateWorldMatrix(true, true);

      const glbPromise = new Promise<Blob>((resolve, reject) => {
        editMeshRef.current.visible = false;
        exporter.parse(
          exportGroupRef.current,
          (result) => {
            const glb = new Blob([result as ArrayBuffer], {
              type: 'model/gltf-binary',
            });
            editMeshRef.current.visible = true;
            resolve(glb);
          },
          (error) => {
            editMeshRef.current.visible = true;
            reject(error);
          },
          { binary: true },
        );
      });

      const imagePromise = new Promise<string>((resolve, reject) => {
        try {
          const width = 512;
          const height = 512;
          const rt = new THREE.WebGLRenderTarget(width, height, {
            colorSpace: THREE.SRGBColorSpace,
          });

          const cam = camera as THREE.PerspectiveCamera;

          const originalAspect = cam.aspect;
          const originalPos = cam.position.clone();
          const originalQuat = cam.quaternion.clone();

          cam.aspect = width / height;
          cam.position.copy(cameraPosRef.current);
          cam.lookAt(0, 0, 0);
          cam.updateProjectionMatrix();

          // Render to target
          const originalRT = gl.getRenderTarget();
          gl.setRenderTarget(rt);
          gl.render(scene, cam);

          // Read pixels
          const buffer = new Uint8Array(width * height * 4);
          gl.readRenderTargetPixels(rt, 0, 0, width, height, buffer);

          // Restore state
          gl.setRenderTarget(originalRT);
          cam.aspect = originalAspect;
          cam.position.copy(originalPos);
          cam.quaternion.copy(originalQuat);
          cam.updateProjectionMatrix();

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('2D context unavailable');

          const imageData = ctx.createImageData(width, height);
          for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
              const src = (y * width + x) * 4;
              const dst = ((height - y - 1) * width + x) * 4;
              imageData.data[dst] = buffer[src];
              imageData.data[dst + 1] = buffer[src + 1];
              imageData.data[dst + 2] = buffer[src + 2];
              imageData.data[dst + 3] = buffer[src + 3];
            }
          }
          ctx.putImageData(imageData, 0, 0);

          rt.dispose();
          resolve(canvas.toDataURL('image/png'));
        } catch (e) {
          reject(e);
        }
      });

      try {
        const [glb, image] = await Promise.all([glbPromise, imagePromise]);
        console.log('Generated:', {
          image: image.slice(0, 50) + '...',
          glbSize: glb.size,
        });
        const t = await UploadFile({ image, glb });
        if (t) window.location.href = t;
      } catch (error) {
        console.error('Save process failed:', error);
      } finally {
        setTrigger(false);
      }
    };

    saveProcess();
  }, [trigger]);

  const applySubtraction = async (
    targetMesh: THREE.Mesh,
    convexMesh: THREE.Mesh,
  ) => {
    targetMesh.updateMatrixWorld(true);
    convexMesh.updateMatrixWorld(true);

    const targetGeo = BufferGeometryUtils.mergeVertices(
      targetMesh.geometry.clone(),
    );
    targetGeo.applyMatrix4(targetMesh.matrixWorld);

    const cutterGeo = BufferGeometryUtils.mergeVertices(
      convexMesh.geometry.clone(),
    );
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
          newGeo.setIndex(
            new THREE.BufferAttribute(new Uint32Array(res.result.index), 1),
          );
        }

        if (targetMesh.parent) {
          const inverseParentMat = targetMesh.parent.matrixWorld
            .clone()
            .invert();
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
      const newMesh = new THREE.Mesh(
        geo,
        (mesh.material as THREE.MeshStandardMaterial).clone(),
      );
      newMesh.castShadow = true;
      newMesh.receiveShadow = true;
      meshArr.push(newMesh);
    }
    return meshArr;
  };

  const pointerEventTmpVec3 = useRef<THREE.Vector3>(new THREE.Vector3());

  const getConvexMat = () => {
    const mats = [baseMatRef.current.clone(), baseMatRef.current];
    mats[0].color.set(color);
    return mats;
  };

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    setIsDrawing(true);
    pointerEventTmpVec3.current.copy(e.point);
    editMeshRef.current.worldToLocal(pointerEventTmpVec3.current);
    pointsRef.current = [
      { x: pointerEventTmpVec3.current.x, y: pointerEventTmpVec3.current.y },
    ];
    isPointsUpdateRef.current = true;
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isDrawing) return;
    e.stopPropagation();
    pointerEventTmpVec3.current.copy(e.point);
    editMeshRef.current.worldToLocal(pointerEventTmpVec3.current);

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
  };

  const handleFinDrawing = async () => {
    if (!isDrawing) return;
    if (pointsRef.current.length < 2) {
      if (drawingMeshRef.current) {
        drawingMeshRef.current.geometry.deleteAttribute('position');
        drawingMeshRef.current.geometry.setIndex(null);
      }
      setIsDrawing(false);
      return;
    }

    const geo = new THREE.BufferGeometry();
    updateGeometryFin(geo, pointsRef.current);
    const convexMesh = new THREE.Mesh(geo, getConvexMat());
    convexMesh.position.copy(drawingMeshRef.current.position);
    convexMesh.rotation.copy(drawingMeshRef.current.rotation);
    convexMesh.updateMatrixWorld(true);

    const concaveParent = concaveGroupRef.current;

    const currentMeshes = concaveParent.children.filter(
      (o) => o instanceof THREE.Mesh,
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
      concaveParent.remove(...targetsToRemove);
      concaveParent.add(...nextMeshes);
      convexGroupRef.current.add(convexMesh);

      const command: Command = {
        undo: () => {
          convexGroupRef.current.remove(convexMesh);
          concaveParent.remove(...nextMeshes);
          concaveParent.add(...originalState);
        },
        redo: () => {
          convexGroupRef.current.add(convexMesh);
          concaveParent.remove(...originalState);
          concaveParent.add(...nextMeshes);
        },
        dispose: () => {
          nextMeshes.forEach((m) => meshAttrDispose(m));
          convexMesh.geometry.dispose();
        },
      };
      pushCommand(command);
    } else {
      geo.dispose();
    }

    pointsRef.current = [];
    drawingMeshRef.current.geometry.deleteAttribute('position');
    drawingMeshRef.current.geometry.setIndex(null);
    setIsDrawing(false);
  };

  const getMatForPaint = (m: THREE.Mesh) =>
    (Array.isArray(m.material)
      ? m.material[0]
      : m.material) as THREE.MeshStandardMaterial;
  const beforeMatClrMapRef = useRef<Map<string, THREE.Color>>(new Map());

  const handlePaintPreview = ({ object }: ThreeEvent<PointerEvent>) => {
    const mesh = object as THREE.Mesh;
    const mat = getMatForPaint(mesh);
    if (!beforeMatClrMapRef.current.has(mesh.uuid))
      beforeMatClrMapRef.current.set(mesh.uuid, mat.color.clone());
    mat.color.set(color);
  };

  const handlePaintPreBack = ({ object }: ThreeEvent<PointerEvent>) => {
    const mesh = object as THREE.Mesh;
    const oldColor = beforeMatClrMapRef.current.get(mesh.uuid);
    if (!oldColor) return;
    const mat = getMatForPaint(mesh);
    mat.color.copy(oldColor as THREE.Color);
    beforeMatClrMapRef.current.delete(mesh.uuid);
  };

  const handlePaint = ({ object }: ThreeEvent<PointerEvent>) => {
    const mesh = object as THREE.Mesh;
    const mat = getMatForPaint(mesh);
    const oldColor =
      beforeMatClrMapRef.current.get(mesh.uuid)?.clone() || mat.color.clone();
    const newColor = new THREE.Color(color);
    if (oldColor.equals(newColor)) return;

    const command: Command = {
      undo: () => getMatForPaint(mesh).color.copy(oldColor),
      redo: () => getMatForPaint(mesh).color.copy(newColor),
    };
    pushCommand(command);
    beforeMatClrMapRef.current.delete(mesh.uuid);
  };

  useFrame(() => {
    if (isDrawing && isPointsUpdateRef.current && drawingMeshRef.current) {
      updateGeometryPre(drawingMeshRef.current.geometry, pointsRef.current);
      isPointsUpdateRef.current = false;
    }
  });

  const isPen = tool === 'pen';
  const isBucket = tool === 'bucket';

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 20, 0]} fov={45} />
      <OrbitControls makeDefault enableRotate={false} />

      <ambientLight color={0xffffff} intensity={1} />
      <directionalLight position={[0, 5, 0]} intensity={1} />
      <color attach='background' args={['#f0f0f0']} />
      <fog attach='fog' args={['#f0f0f0', 20, 50]} />
      <PresentationControls
        enabled={tool === 'preview'}
        global
        snap
        rotation={[0, 0, 0]}
        polar={[-Math.PI / 3, Math.PI / 3]}
        azimuth={[-Math.PI / 2, Math.PI / 2]}
      >
        <group ref={exportGroupRef}>
          <ManholeMesh
            ref={editMeshRef}
            mat={baseMatRef.current}
            onPointerDown={isPen && onPointerDown}
            onPointerMove={isPen && onPointerMove}
            onPointerUp={isPen && handleFinDrawing}
            onPointerLeave={isPen && handleFinDrawing}
          />
          <group
            ref={convexGroupRef}
            onClick={isBucket && handlePaint}
            onPointerEnter={isBucket && handlePaintPreview}
            onPointerLeave={isBucket && handlePaintPreBack}
          />
          <group
            ref={concaveGroupRef}
            onClick={isBucket && handlePaint}
            onPointerEnter={isBucket && handlePaintPreview}
            onPointerLeave={isBucket && handlePaintPreBack}
          />
          <mesh
            ref={drawingMeshRef}
            visible={isDrawing}
            position={[0, THICKNESS / 2 - DENT, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <bufferGeometry />
            <meshStandardMaterial color={color} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </PresentationControls>
    </>
  );
}
