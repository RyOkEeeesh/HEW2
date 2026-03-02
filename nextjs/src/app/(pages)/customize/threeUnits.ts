import * as THREE from 'three';
import { DENT, RANGE_MIN, RANGE_MAX, SOURCE_MIN, SOURCE_MAX, MeshType } from './constants';
import { v4 as uuid } from 'uuid';

export type MeshUserData = {
  isMesh: true;
  id: string;
  meshType: MeshType;
  originalColor?: THREE.Color;
};

export type MeshState = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[]> & {
  userData: MeshUserData;
};

export function createConcaveMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.MeshStandardMaterial
): MeshState {
  const mesh = new THREE.Mesh(geometry, material) as MeshState;
  mesh.userData.isMesh = true;
  mesh.userData.id = uuid();
  mesh.userData.meshType = MeshType.Concave;
  return mesh;
}

export function createMesh(
  geometry: THREE.BufferGeometry,
  materials: THREE.MeshStandardMaterial[],
): MeshState {
  const mesh = new THREE.Mesh(geometry, materials) as MeshState;
  mesh.userData.isMesh = true;
  mesh.userData.id = uuid();
  return mesh;
}

export function isMeshState(obj: THREE.Object3D): obj is MeshState {
  return obj instanceof THREE.Mesh && (obj.userData as MeshUserData).isMesh === true;
}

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

export function getCenter(obj: THREE.Object3D): THREE.Vector3Like {
  _BOX_1.setFromObject(obj);
  _BOX_1.getCenter(_CENTER_VEC3);
  const { x, y, z } = _CENTER_VEC3;
  return { x, y, z };
}

export function getMat(m: MeshState): THREE.MeshStandardMaterial {
  return Array.isArray(m.material) ? m.material[0] : m.material ;
}

export function meshAttrDispose(mesh: MeshState): void {
  mesh.geometry.dispose();
  getMat(mesh).dispose();
}

export function numToVec2(nums: [number, number]): THREE.Vector2Like {
  return { x: nums[0], y: nums[1] };
}


export function  normalize(value: number): number{
  return ((value - SOURCE_MIN) / (SOURCE_MAX - SOURCE_MIN)) * (RANGE_MAX - RANGE_MIN) + RANGE_MIN;
};

export function denormalize (value: number): number {
  return ((value - RANGE_MIN) / (RANGE_MAX - RANGE_MIN)) * (SOURCE_MAX - SOURCE_MIN) + SOURCE_MIN;
};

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
