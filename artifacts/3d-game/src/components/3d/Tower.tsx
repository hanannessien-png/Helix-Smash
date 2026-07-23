import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { audioSystem, vibrate } from '@/game/AudioSystem';
import * as THREE from 'three';
import { LevelData, RingData } from '@/game/types';

interface TowerProps {
  levelData: LevelData;
  brokenRings: Set<number>;
}

export function Tower({ levelData, brokenRings }: TowerProps) {
  const rotation = useGameStore(state => state.rotation);
  const towerRef = useRef<THREE.Group>(null);
  const { levelColors } = useGameStore();

  useFrame((state, delta) => {
    if (towerRef.current) {
      // Smooth interpolation for rotation
      towerRef.current.rotation.y = THREE.MathUtils.lerp(
        towerRef.current.rotation.y,
        rotation,
        10 * delta
      );
    }
  });

  // Create cylinder geometries for segments
  const breakableMat = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: levelColors.breakable,
    emissive: levelColors.breakable,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.8
  }), [levelColors.breakable]);

  const deadlyMat = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: levelColors.deadly,
    emissive: levelColors.deadly,
    emissiveIntensity: 0.8,
    roughness: 0.1,
    metalness: 0.1
  }), [levelColors.deadly]);

  // Central column
  const columnGeom = useMemo(() => new THREE.CylinderGeometry(1, 1, levelData.rings.length * 3 + 10, 16), [levelData.rings.length]);
  const columnMat = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: 0x111111,
    roughness: 0.9,
    metalness: 0.1
  }), []);

  // Memoize segment geometries per level — creating them in render churns
  // GPU allocations on every rotation update and leaks memory on mobile.
  const ringGeometries = useMemo(
    () =>
      levelData.rings.map((ring) =>
        ring.segments.map((seg) => {
          const thetaLength = seg.endAngle - seg.startAngle;
          return new THREE.CylinderGeometry(
            3, 3, 0.4, // radiusTop, radiusBottom, height
            Math.max(3, Math.floor(thetaLength * 5)), // radialSegments
            1, false,
            seg.startAngle, thetaLength
          );
        })
      ),
    [levelData]
  );

  // Dispose geometries when the level changes or the tower unmounts
  useEffect(() => {
    return () => {
      ringGeometries.forEach((ring) => ring.forEach((g) => g.dispose()));
    };
  }, [ringGeometries]);

  return (
    <group ref={towerRef}>
      <mesh geometry={columnGeom} material={columnMat} position={[0, -(levelData.rings.length * 3) / 2 + 3, 0]} />
      
      {levelData.rings.map((ring, index) => {
        if (brokenRings.has(index)) return null;
        return (
          <group key={index} position={[0, ring.y, 0]}>
            {ring.segments.map((seg, sIdx) => (
              <mesh 
                key={sIdx} 
                geometry={ringGeometries[index][sIdx]} 
                material={seg.type === 'deadly' ? deadlyMat : breakableMat} 
              />
            ))}
          </group>
        );
      })}
    </group>
  );
}
