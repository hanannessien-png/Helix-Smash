import { useState, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { generateLevel } from '@/game/LevelGenerator';
import { Tower } from './Tower';
import { Ball } from './Ball';
import { BreakParticles } from './Particles';
import { audioSystem, vibrate } from '@/game/AudioSystem';
import * as THREE from 'three';
import { LevelData } from '@/game/types';
import { EffectComposer, Bloom } from '@react-three/postprocessing';

// Physics constants
const GRAVITY = -40;
const BOUNCE_VELOCITY = 15;
const SMASH_VELOCITY = -25;
const MAX_FALL_SPEED = -35;
const FEVER_COMBO_THRESHOLD = 15;

export function GameScene() {
  const { camera } = useThree();
  const screen = useGameStore(s => s.screen);
  const level = useGameStore(s => s.level);
  const fever = useGameStore(s => s.fever);
  
  const [levelData, setLevelData] = useState<LevelData | null>(null);
  const [brokenRings, setBrokenRings] = useState<Set<number>>(new Set());
  const [particles, setParticles] = useState<{id: number, pos: [number, number, number], color: string}[]>([]);
  
  const ballPos = useRef<[number, number, number]>([0, 2, 3]); // x, y, z (z is distance from center)
  const ballVelocityY = useRef(0);
  const currentRingIdx = useRef(0);
  const particleIdCounter = useRef(0);

  // Initialize level
  useEffect(() => {
    if (screen === 'playing' || screen === 'menu') {
      const data = generateLevel(level);
      setLevelData(data);
      useGameStore.getState().setLevelColors(data.colors);
      
      // Reset physical state
      ballPos.current = [0, 2, 3];
      ballVelocityY.current = BOUNCE_VELOCITY;
      currentRingIdx.current = 0;
      setBrokenRings(new Set());
      setParticles([]);
      useGameStore.getState().setRotation(0);
    }
  }, [level, screen]);

  // Main game loop
  useFrame((state, delta) => {
    if (screen !== 'playing') return;
    if (!levelData) return;
    
    const store = useGameStore.getState();
    const saveStore = useSaveStore.getState();
    
    // Fever logic
    if (store.fever) {
      store.setFeverProgress(store.feverProgress - delta * 0.2); // Fever lasts 5 seconds
      if (store.feverProgress <= 0) {
        store.endFever();
      }
    }

    // Apply gravity
    let targetVelocityY = store.isHolding ? SMASH_VELOCITY : ballVelocityY.current + GRAVITY * delta;
    
    // Speed limit
    if (targetVelocityY < MAX_FALL_SPEED) targetVelocityY = MAX_FALL_SPEED;
    if (store.fever) targetVelocityY = SMASH_VELOCITY * 1.5; // Faster in fever
    
    ballVelocityY.current = targetVelocityY;
    
    // Update position
    const nextY = ballPos.current[1] + ballVelocityY.current * delta;
    
    // Camera follow
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ballPos.current[1] + 5, 10 * delta);
    camera.lookAt(0, camera.position.y - 5, 0);

    // Collision detection
    if (ballVelocityY.current < 0) { // Only collide falling down
      const ring = levelData.rings[currentRingIdx.current];
      
      if (ring && nextY <= ring.y + 0.2 && ballPos.current[1] >= ring.y - 0.2) {
        if (brokenRings.has(currentRingIdx.current)) {
          // Already broken, just pass
          ballPos.current[1] = nextY;
        } else {
          // Check angle collision
          // Ball is at fixed z=3. Tower rotates.
          // The effective angle of the ball relative to the tower is -rotation
          let effectiveAngle = (-store.rotation) % (Math.PI * 2);
          if (effectiveAngle < 0) effectiveAngle += Math.PI * 2;
          
          let hitSegment = null;
          const TWO_PI = Math.PI * 2;
          for (const seg of ring.segments) {
            // Segments may have angles beyond 2PI (generator shifts them),
            // so compare in wrapped space relative to the segment start.
            const segLength = seg.endAngle - seg.startAngle;
            const rel = (((effectiveAngle - seg.startAngle) % TWO_PI) + TWO_PI) % TWO_PI;
            const margin = 0.15; // ball radius allowance
            if (rel <= segLength + margin || rel >= TWO_PI - margin) {
              hitSegment = seg;
              break;
            }
          }

          if (!hitSegment) {
            // Passed through gap
            ballPos.current[1] = nextY;
            currentRingIdx.current++;
            store.addScore(10 * (store.combo + 1));
            store.addCombo();
            // Read fresh state after addCombo — single source of truth for fever trigger
            const fresh = useGameStore.getState();
            if (!fresh.fever && fresh.combo >= FEVER_COMBO_THRESHOLD) {
              fresh.startFever();
              audioSystem.playFever();
              vibrate([100, 50, 100, 50, 100]);
            }
          } else {
            // Hit a segment
            if (store.fever) {
              // Fever smashes everything
              smashRing(currentRingIdx.current, hitSegment.type === 'deadly' ? levelData.colors.deadly : levelData.colors.breakable);
              ballPos.current[1] = nextY; // Keep falling
              currentRingIdx.current++;
              store.addScore(50);
            } else if (store.isHolding) {
              // Smashing
              if (hitSegment.type === 'deadly') {
                handleDeath();
              } else {
                smashRing(currentRingIdx.current, levelData.colors.breakable);
                ballPos.current[1] = nextY; // Keep falling
                currentRingIdx.current++;
                store.addScore(20 * (store.combo + 1));
              }
            } else {
              // Just bouncing
              if (hitSegment.type === 'deadly') {
                handleDeath();
              } else {
                // Bounce
                ballVelocityY.current = BOUNCE_VELOCITY;
                ballPos.current[1] = ring.y + 0.2; // place exactly on top
                store.resetCombo();
                audioSystem.playBounce();
                vibrate(10);
              }
            }
          }
        }
      } else {
        // Did not cross a ring this frame
        ballPos.current[1] = nextY;
      }
    } else {
      // Moving up (bouncing)
      ballPos.current[1] = nextY;
    }

    // Check Level Complete
    if (currentRingIdx.current >= levelData.rings.length && screen === 'playing') {
      store.setScreen('levelcomplete');
      audioSystem.playCoin();
      saveStore.addCoins(50);
      saveStore.updateStats(store.score, store.level, store.combo, brokenRings.size);
      vibrate([200, 100, 200]);
    }
  });

  const smashRing = (idx: number, color: string) => {
    setBrokenRings(prev => new Set(prev).add(idx));
    
    // Spawn particles
    const y = levelData!.rings[idx].y;
    setParticles(prev => [...prev, { id: particleIdCounter.current++, pos: [0, y, 0], color }]);
    
    // Sound & Haptics
    const combo = useGameStore.getState().combo;
    audioSystem.playSmash(combo);
    vibrate(30);
  };

  const handleDeath = () => {
    const store = useGameStore.getState();
    const saveStore = useSaveStore.getState();
    audioSystem.playDeath();
    vibrate([200, 100, 200, 100, 500]);
    store.gameOver();
    saveStore.updateStats(store.score, store.level, store.combo, brokenRings.size);
  };

  if (!levelData) return null;

  return (
    <>
      <color attach="background" args={[levelData.colors.background]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={1} />
      <pointLight position={[-10, 0, -10]} intensity={0.5} color={levelData.colors.glow} />
      
      <Tower levelData={levelData} brokenRings={brokenRings} />
      <Ball position={ballPos.current} fever={fever} />
      
      {particles.map(p => (
        <BreakParticles 
          key={p.id} 
          position={p.pos} 
          color={p.color} 
          onComplete={() => setParticles(prev => prev.filter(x => x.id !== p.id))} 
        />
      ))}

      {/* Basic bloom for neon effect */}
      <EffectComposer>
        <Bloom luminanceThreshold={0.5} mipmapBlur intensity={1.5} />
      </EffectComposer>
    </>
  );
}
