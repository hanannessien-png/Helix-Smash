import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/store/gameStore';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';

interface BallProps {
  position: [number, number, number];
  fever: boolean;
}

export function Ball({ position, fever }: BallProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { levelColors } = useGameStore();

  const normalMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.2,
    roughness: 0.2,
    metalness: 0.8
  }), []);

  const feverMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: levelColors.glow,
    emissiveIntensity: 2.0,
    roughness: 0.0,
    metalness: 0.0
  }), [levelColors.glow]);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.position.set(...position);
      // Small rotation for feel
      meshRef.current.rotation.x += delta * 5;
      meshRef.current.rotation.y += delta * 3;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} material={fever ? feverMat : normalMat}>
        <sphereGeometry args={[0.5, 32, 32]} />
      </mesh>
      {fever && (
        <Sparkles 
          position={position} 
          count={50} 
          scale={2} 
          size={4} 
          speed={0.4} 
          opacity={1} 
          color={levelColors.glow} 
        />
      )}
    </group>
  );
}
