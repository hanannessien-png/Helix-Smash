import { useRef, useMemo } from 'react';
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
    for (let i = 0; i < 15; i++) {
      arr.push({
        position: new THREE.Vector3(
          position[0] + (Math.random() - 0.5) * 2,
          position[1] + (Math.random() - 0.5) * 1,
          position[2] + (Math.random() - 0.5) * 2
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          Math.random() * 5 + 2,
          (Math.random() - 0.5) * 10
        ),
        rotation: new THREE.Vector3(Math.random() * Math.PI, Math.random() * Math.PI, 0),
        rotSpeed: new THREE.Vector3(Math.random() * 10, Math.random() * 10, 0),
        scale: Math.random() * 0.5 + 0.2
      });
    }
    return arr;
  }, [position]);

  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 0.8,
    roughness: 0.4
  }), [color]);

  const geom = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  const age = useRef(0);

  useFrame((state, delta) => {
    age.current += delta;
    if (age.current > 1) {
      onComplete();
      return;
    }

    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        const p = particles[i];
        p.velocity.y -= 20 * delta; // Gravity
        child.position.addScaledVector(p.velocity, delta);
        child.rotation.x += p.rotSpeed.x * delta;
        child.rotation.y += p.rotSpeed.y * delta;
        child.scale.setScalar(p.scale * (1 - age.current)); // Shrink
      });
    }
  });

  return (
    <group ref={groupRef}>
      {particles.map((p, i) => (
        <mesh key={i} geometry={geom} material={mat} position={p.position} />
      ))}
    </group>
  );
}
