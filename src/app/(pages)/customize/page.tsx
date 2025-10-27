'use client'
import { forwardRef, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';



type Material = 'metal' | 'plastic'

const materialOfColor: Record<
  Material,
  ConstructorParameters<typeof THREE.MeshStandardMaterial>[0]
> = {
  metal: { color: '#666666', metalness: 0.2, roughness: 0.8, },
  plastic: { color: '#eeeeee', metalness: 0.1, roughness: 0.8 },
}

type MeshProps = {
  mat: Material;
};

const ManholeMesh = forwardRef<THREE.Mesh, MeshProps>(function ManholeMesh(props, ref) {
  // const texture = useLoader(THREE.TextureLoader, '/manhole_osaka.png');
  // texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  // texture.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshStandardMaterial({...materialOfColor[props.mat]});
  // const texmat = new THREE.MeshStandardMaterial({ map: texture });
  // const materials = [
  //   mat,
  //   texmat,
  //   mat
  // ];

  return (
    <mesh ref={ref} material={mat}>
      <cylinderGeometry args={[2, 2, 0.2, 64]} />
    </mesh>
  )
})

export default function App() {
  const manholeRef = useRef<THREE.Mesh>(null!);
  const camera = useRef<THREE.PerspectiveCamera>(null!);



  return (
    <>
      <Canvas className='customize__canvas' style={{ background: 'aliceblue', height: '100vh' }} className='h-[calc(100vh-10px)]'>
        <PerspectiveCamera makeDefault ref={camera} position={[0, 6, 0]} fov={45}/>
        <OrbitControls
          camera={camera.current}
          minDistance={1}       // ズームインの最小距離
          maxDistance={6}      // ズームアウトの最大距離
          enableRotate={false}
          enablePan={true}     // パン操作を禁止
        />
        <ambientLight color={0xffffff} intensity={1} />
        <directionalLight position={[0, 30, 0]} intensity={0.1} />
        <ManholeMesh ref={manholeRef} mat='metal'/>
        <TransformControls object={manholeRef} />
      </Canvas>
    </>
  )
}