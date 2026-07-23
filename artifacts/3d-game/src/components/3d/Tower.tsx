import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/store/gameStore';
import * as THREE from 'three';
import { LevelData } from '@/game/types';

interface TowerProps {
  levelData: LevelData;
  brokenRings: Set<number>;
}

export function Tower({ levelData, brokenRings }: TowerProps) {
  const rotation = useGameStore(state => state.rotation);
  const levelColors = useGameStore(state => state.levelColors);
  const towerRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (towerRef.current) {
      towerRef.current.rotation.y = THREE.MathUtils.lerp(
        towerRef.current.rotation.y,
        rotation,
        15 * delta
      );
    }
  });

  const breakableMat = useMemo(() => new THREE.MeshPhysicalMaterial({ 
    color: levelColors.breakable,
    roughness: 0.2,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  }), [levelColors.breakable]);

  const deadlyMat = useMemo(() => new THREE.MeshPhysicalMaterial({ 
    color: levelColors.deadly,
    roughness: 0.6,
    metalness: 0.8,
    clearcoat: 0.5,
    clearcoatRoughness: 0.4,
  }), [levelColors.deadly]);

  const columnGeom = useMemo(() => new THREE.CylinderGeometry(1.8, 1.8, levelData.rings.length * 3 + 10, 32), [levelData.rings.length]);
  const columnMat = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: levelColors.pillar,
    roughness: 0.8,
    metalness: 0.2
  }), [levelColors.pillar]);

  const ringGeometries = useMemo(() => {
    return levelData.rings.map((ring) =>
      ring.segments.map((seg) => {
        const thetaLength = seg.endAngle - seg.startAngle;
        const shape = new THREE.Shape();
        
        // Draw outer arc
        shape.absarc(0, 0, 3.4, seg.startAngle, seg.endAngle, false);
        // Draw line to inner arc
        shape.lineTo(Math.cos(seg.endAngle) * 1.8, Math.sin(seg.endAngle) * 1.8);
        // Draw inner arc (reverse direction)
        shape.absarc(0, 0, 1.8, seg.endAngle, seg.startAngle, true);
        // Draw line back to start
        shape.lineTo(Math.cos(seg.startAngle) * 3.4, Math.sin(seg.startAngle) * 3.4);

        const extrudeSettings = {
          depth: 0.7,
          bevelEnabled: true,
          bevelSegments: 4,
          steps: 1,
          bevelSize: 0.06,
          bevelThickness: 0.06,
          curveSegments: Math.max(4, Math.floor(thetaLength * 12))
        };
        
        const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        geom.rotateX(-Math.PI / 2);
        geom.translate(0, -0.35, 0); 
        
        return geom;
      })
    );
  }, [levelData]);

  useEffect(() => {
    return () => {
      ringGeometries.forEach((ring) => ring.forEach((g) => g.dispose()));
    };
  }, [ringGeometries]);

  // Dispose replaced materials/geometry (recreated when level colors change)
  useEffect(() => () => breakableMat.dispose(), [breakableMat]);
  useEffect(() => () => deadlyMat.dispose(), [deadlyMat]);
  useEffect(() => () => columnMat.dispose(), [columnMat]);
  useEffect(() => () => columnGeom.dispose(), [columnGeom]);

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
                castShadow
                receiveShadow
              />
            ))}
          </group>
        );
      })}
    </group>
  );
}
