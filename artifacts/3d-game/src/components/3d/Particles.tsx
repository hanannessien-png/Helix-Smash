import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface BreakParticlesProps {
  position: [number, number, number];
  color: string;
  onComplete: () => void;
}

export function BreakParticles({ position, color, onComplete }: BreakParticlesProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.8 + Math.random() * 1.6;
      
      arr.push({
        position: new THREE.Vector3(
          position[0] + Math.cos(angle) * radius,
          position[1] + (Math.random() - 0.5) * 1.5,
          position[2] + Math.sin(angle) * radius
        ),
        velocity: new THREE.Vector3(
          Math.cos(angle) * (10 + Math.random() * 15),
          Math.random() * 15 + 5,
          Math.sin(angle) * (10 + Math.random() * 15)
        ),
        rotation: new THREE.Vector3(Math.random() * Math.PI, Math.random() * Math.PI, 0),
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 20, 
          (Math.random() - 0.5) * 20, 
          (Math.random() - 0.5) * 20
        ),
        scale: Math.random() * 0.4 + 0.3
      });
    }
    return arr;
  }, [position]);

  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.4,
    metalness: 0.1
  }), [color]);

  const geom = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const age = useRef(0);

  // Dispose GPU resources when the burst unmounts (frequent on every smash —
  // leaking these adds up fast on mobile).
  useEffect(() => () => mat.dispose(), [mat]);
  useEffect(() => () => geom.dispose(), [geom]);

  useFrame((state, delta) => {
    age.current += delta;
    if (age.current > 1.2) {
      onComplete();
      return;
    }

    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        const p = particles[i];
        p.velocity.y -= 40 * delta; // Gravity
        
        // Air resistance
        p.velocity.x *= (1 - delta * 2);
        p.velocity.z *= (1 - delta * 2);
        
        child.position.addScaledVector(p.velocity, delta);
        child.rotation.x += p.rotSpeed.x * delta;
        child.rotation.y += p.rotSpeed.y * delta;
        child.rotation.z += p.rotSpeed.z * delta;
        
        // Shrink at the end
        const scaleDecay = Math.max(0, 1 - Math.pow(age.current / 1.2, 3));
        child.scale.setScalar(p.scale * scaleDecay);
      });
    }
  });

  return (
    <group ref={groupRef}>
      {particles.map((p, i) => (
        <mesh key={i} geometry={geom} material={mat} position={p.position} castShadow />
      ))}
    </group>
  );
}
