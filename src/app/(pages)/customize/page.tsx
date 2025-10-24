'use client'
import { forwardRef, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';



type Material = 'metal' | 'plastic'

const materialOfColor: Record<
  Material,
  ConstructorParameters<typeof THREE.MeshStandardMaterial>[0]
> = {
  metal: { color: '#212121', metalness: 1, roughness: 0.3 },
  plastic: { color: '#eeeeee', metalness: 0.1, roughness: 0.8 },
}

type MeshProps = {
  mat: Material;
};

const ManholeMesh = forwardRef<THREE.Mesh, MeshProps>(function ManholeMesh(props, ref) {
  const texture = useLoader(THREE.TextureLoader, '/manhole_osaka.png');
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshStandardMaterial({...materialOfColor[props.mat]});
  const texmat = new THREE.MeshStandardMaterial({ map: texture });
  const materials = [
    mat,
    texmat,
    mat
  ];

  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]} material={materials}>
      <cylinderGeometry args={[2, 2, 0.2, 64]} />
    </mesh>
  )
})

export default function App() {
  const manholeRef = useRef<THREE.Mesh>(null!);
  return (
    <>
      <Canvas style={{ background: 'aliceblue', height: '100vh' }}>
        <OrbitControls
            minDistance={2}       // ズームインの最小距離
            maxDistance={10}      // ズームアウトの最大距離
            // minPolarAngle={-Math.PI / 2}  // 下方向の角度制限
            // maxPolarAngle={Math.PI / 2}  // 上方向の角度制限
            minAzimuthAngle={-Math.PI / 2} // 左回転制限
            maxAzimuthAngle={Math.PI / 2}  // 右回転制限
            enablePan={true}     // パン操作を禁止
        />
        <ambientLight color={0xffffff} intensity={1} />
        <ManholeMesh ref={manholeRef} mat='metal'/>
      </Canvas>
    </>
  )
}