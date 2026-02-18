import { useThree } from '@react-three/fiber';
import { RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { CameraControls, PerspectiveCamera } from '@react-three/drei';
import { useOther } from './store';
import { useShallow } from 'zustand/react/shallow';

const _box = new THREE.Box3();
const _center = new THREE.Vector3();
const _size = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _dir = new THREE.Vector3();

const _vertices = Array.from({ length: 8 }, () => new THREE.Vector3());

function fitObject(camera: THREE.PerspectiveCamera, object: THREE.Object3D, offset = 1.1) {
  object.updateMatrixWorld(true);
  _box.setFromObject(object);
  _box.getCenter(_center);
  _box.getSize(_size);

  let idx = 0;
  for (let x = 0; x <= 1; x++) {
    for (let y = 0; y <= 1; y++) {
      for (let z = 0; z <= 1; z++) {
        _vertices[idx++].set(
          x === 0 ? _box.min.x : _box.max.x,
          y === 0 ? _box.min.y : _box.max.y,
          z === 0 ? _box.min.z : _box.max.z,
        );
      }
    }
  }

  _dir.subVectors(camera.position, _center).normalize();

  const fov = THREE.MathUtils.degToRad(camera.fov);
  const aspect = camera.aspect;

  const maxDim = Math.max(_size.x, _size.y, _size.z);
  const distForHeight = maxDim / (2 * Math.tan(fov / 2));
  const distForWidth = distForHeight / aspect;

  let low = 0;
  let high = Math.max(distForHeight, distForWidth) * 2;

  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2;
    camera.position.copy(_center).addScaledVector(_dir, mid);
    camera.lookAt(_center);
    camera.updateMatrixWorld();
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    let fits = true;
    for (const v of _vertices) {
      _v3.copy(v).project(camera);
      if (Math.abs(_v3.x) > 1 || Math.abs(_v3.y) > 1) {
        fits = false;
        break;
      }
    }
    if (fits) high = mid;
    else low = mid;
  }

  camera.position.copy(_center).addScaledVector(_dir, high * offset);
  camera.lookAt(_center);
}

type CamCtrlProps = {
  ref: RefObject<THREE.Group>;
}

export function CamCtrl({ ref }: CamCtrlProps) {
  const { camera } = useThree();
  const ctrlerRef = useRef<CameraControls>(null!);
  const { setDefCamPos } = useOther(useShallow(s => ({ ...s })));

  useLayoutEffect(() => {
    const controls = ctrlerRef.current
    if (!controls) return;

    const box = new THREE.Box3(
      new THREE.Vector3(-5, -5, 0.5),
      new THREE.Vector3(5, 5, 20)
    );

    controls.setBoundary(box);
    controls.dampingFactor = 0.1;

    controls.mouseButtons.left = 0; // 回転オフらしい
  }, [])

  useLayoutEffect(() => {
    if (!ref.current) return;
    const cam = camera as THREE.PerspectiveCamera;
    fitObject(cam, ref.current, 1.1);
    cam.updateProjectionMatrix();
    const { x, y, z } = cam.position;
    setDefCamPos({ x, y, z });
  }, [camera, ref.current]);

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 20, 0]} fov={45} />
      <CameraControls makeDefault ref={ctrlerRef} />
    </>
  )
}