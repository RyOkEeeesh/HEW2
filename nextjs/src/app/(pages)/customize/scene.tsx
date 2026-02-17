'use client';

import { useRef, useEffect, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { PresentationControls } from '@react-three/drei';
import { DENT, DIFFERENCE, EXTERNAL_SHAPE, THICKNESS } from './constants';
import { CamCtrl } from './camCtrl';
import { useOther, useTools } from './store';
import { useShallow } from 'zustand/react/shallow';
import { GLTFExporter } from 'three-stdlib';
import { UploadFile } from './action';

const exporter = new GLTFExporter();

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

function Manhole({ mat }: { mat: THREE.MeshStandardMaterial; }) {
  const cameraPosRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const exportGroupRef = useRef<THREE.Group>(null!);

  const editMeshRef = useRef<THREE.Mesh>(null!);
  const editGroupRef = useRef<THREE.Group>(null!);
  const drawingMeshRef = useRef<THREE.Mesh>(null!);
  const { tool, color } = useTools(useShallow(s => ({ ...s })));
  const { trigger, setTrigger } = useOther(useShallow(s => ({ ...s })))
  const { gl, camera, scene } = useThree();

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

          const originalRT = gl.getRenderTarget();
          gl.setRenderTarget(rt);
          gl.render(scene, cam);
          const buffer = new Uint8Array(width * height * 4);
          gl.readRenderTargetPixels(rt, 0, 0, width, height, buffer);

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

  return (
    <>
      <CamCtrl ref={exportGroupRef} pos={cameraPosRef} />
      <PresentationControls
        enabled={tool === 'preview'}
        global
        snap
        rotation={[0, 0, 0]}
        polar={[-Math.PI / 3, Math.PI / 3]}
        azimuth={[-Math.PI / 2, Math.PI / 2]}
      >
        <group ref={exportGroupRef}>

          <mesh position={[0, -THICKNESS / 2, 0]} material={mat}>
            <latheGeometry args={[lathePoints, 128]} />
          </mesh>
          <mesh
            ref={editMeshRef}
            position={[0, THICKNESS / 2 - DENT, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <circleGeometry args={[EXTERNAL_SHAPE - DIFFERENCE, 128]} />
            <meshStandardMaterial transparent opacity={0} />
          </mesh>
          <group
            ref={editGroupRef}
          >

          </group>
          <mesh
            ref={drawingMeshRef}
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
  const baseMatRef = useRef<THREE.MeshStandardMaterial>(
    new THREE.MeshStandardMaterial({ ...materialOfColor[material] })
  );
  const { setColor, setBaseColor } = useTools.getState();

  useEffect(() => {
    const hex = `#${baseMatRef.current.color.getHexString()}`;
    setColor(hex);
    setBaseColor(hex);
  }, []);

  return (
    <>


      <ambientLight color={0xffffff} intensity={1} />
      <directionalLight position={[0, 5, 0]} intensity={1} />
      <color attach='background' args={['#f0f0f0']} />
      <fog attach='fog' args={['#f0f0f0', 20, 50]} />
      <Manhole mat={baseMatRef.current} />
    </>
  );
}