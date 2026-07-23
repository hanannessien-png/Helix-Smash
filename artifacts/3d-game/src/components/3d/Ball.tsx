import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSaveStore } from '@/store/saveStore';
import { getSkinColor } from '@/game/skins';
import * as THREE from 'three';
import { Trail } from '@react-three/drei';

interface BallProps {
  position: [number, number, number];
  fever: boolean;
  velocity: number;
}

export function Ball({ position, fever, velocity }: BallProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  // The equipped store skin drives the ball's color — purchases are visible.
  const equippedSkin = useSaveStore(s => s.equippedSkin);
  const ballColor = getSkinColor(equippedSkin);

  const normalMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: ballColor,
    metalness: 0.1,
    roughness: 0.2,
    clearcoat: 0.8,
    clearcoatRoughness: 0.1,
  }), [ballColor]);

  const feverMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.1,
    metalness: 0.0,
    emissive: 0xffdddd,
    emissiveIntensity: 0.5
  }), []);

  // Dispose replaced material when glow color changes between levels
  useEffect(() => () => normalMat.dispose(), [normalMat]);
  useEffect(() => () => feverMat.dispose(), [feverMat]);

  const trailColor = useMemo(() => fever ? new THREE.Color(0xffffff) : new THREE.Color(ballColor), [fever, ballColor]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.position.set(...position);
      
      const speed = Math.abs(velocity);
      const stretch = THREE.MathUtils.lerp(1, 1.8, Math.min(speed / 40, 1));
      const squash = 1 / Math.sqrt(stretch);
      
      groupRef.current.scale.x = THREE.MathUtils.lerp(groupRef.current.scale.x, squash, 20 * delta);
      groupRef.current.scale.y = THREE.MathUtils.lerp(groupRef.current.scale.y, stretch, 20 * delta);
      groupRef.current.scale.z = THREE.MathUtils.lerp(groupRef.current.scale.z, squash, 20 * delta);
    }
    
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 8;
      meshRef.current.rotation.y += delta * 5;
    }
  });

  return (
    <group ref={groupRef}>
      <Trail
        width={1.0}
        length={fever ? 15 : 4}
        color={trailColor}
        attenuation={(t) => t * t}
        local={false}
      >
        <mesh ref={meshRef} material={fever ? feverMat : normalMat} castShadow>
          <sphereGeometry args={[0.6, 32, 32]} />
        </mesh>
      </Trail>
      
      {fever && (
        <pointLight color={0xffffff} intensity={2} distance={10} />
      )}
    </group>
  );
}
