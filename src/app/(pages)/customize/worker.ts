import { CSG } from 'three-csg-ts';
import * as THREE from 'three';

self.onmessage = (e) => {
  const { boxSize, sphereRadius } = e.data;

  const box = new THREE.BoxGeometry(boxSize, boxSize, boxSize);
  const sphere = new THREE.SphereGeometry(sphereRadius, 16, 16);

  const boxMesh = new THREE.Mesh(box);
  const sphereMesh = new THREE.Mesh(sphere);

  const result = CSG.subtract(boxMesh, sphereMesh).geometry.toJSON();

  self.postMessage(result);
};