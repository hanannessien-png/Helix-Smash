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
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Environment } from '@react-three/drei';

const GRAVITY = -45;
const BOUNCE_VELOCITY = 16;
const SMASH_VELOCITY = -30;
const MAX_FALL_SPEED = -45;
const FEVER_COMBO_THRESHOLD = 15;

export function GameScene() {
  const { camera } = useThree();
  // Selector subscriptions only — subscribing to the whole store causes
  // re-renders every frame while useFrame writes state (mobile perf killer).
  const screen = useGameStore(s => s.screen);
  const level = useGameStore(s => s.level);
  const fever = useGameStore(s => s.fever);
  
  const [levelData, setLevelData] = useState<LevelData | null>(null);
  const [brokenRings, setBrokenRings] = useState<Set<number>>(new Set());
  const [particles, setParticles] = useState<{id: number, pos: [number, number, number], color: string}[]>([]);
  
  // Z is slightly shifted so ball hits rings
  const ballPos = useRef<[number, number, number]>([0, 2, 2.6]); 
  const ballVelocityY = useRef(0);
  const currentRingIdx = useRef(0);
  const particleIdCounter = useRef(0);
  const baseCameraY = useRef(7);

  // Initialize level
  useEffect(() => {
    if (screen === 'playing' || screen === 'menu') {
      const data = generateLevel(level);
      setLevelData(data);
      const store = useGameStore.getState();
      store.setLevelColors(data.colors);
      
      // Reset physical state
      ballPos.current = [0, 2, 2.6];
      ballVelocityY.current = BOUNCE_VELOCITY;
      currentRingIdx.current = 0;
      baseCameraY.current = 7;
      setBrokenRings(new Set());
      setParticles([]);
      store.setRotation(0);
      store.setCameraShake(0);
    }
  }, [level, screen]);

  useFrame((state, delta) => {
    if (screen !== 'playing') return;
    if (!levelData) return;
    
    // Fresh state read every frame — no render subscription needed here
    const store = useGameStore.getState();
    
    // Fever logic
    if (store.fever) {
      store.setFeverProgress(store.feverProgress - delta * 0.2); 
      if (store.feverProgress <= 0) {
        store.endFever();
      }
    }

    let targetVelocityY = store.isHolding ? SMASH_VELOCITY : ballVelocityY.current + GRAVITY * delta;
    
    if (targetVelocityY < MAX_FALL_SPEED) targetVelocityY = MAX_FALL_SPEED;
    if (store.fever) targetVelocityY = SMASH_VELOCITY * 1.5; 
    
    ballVelocityY.current = targetVelocityY;
    const nextY = ballPos.current[1] + ballVelocityY.current * delta;
    
    // Camera follow logic
    const idealCameraY = ballPos.current[1] + 6;
    const followSpeed = ballVelocityY.current < 0 ? 15 : 5;
    baseCameraY.current = THREE.MathUtils.lerp(baseCameraY.current, idealCameraY, followSpeed * delta);
    
    // Apply camera shake
    camera.position.y = baseCameraY.current;
    camera.position.z = 8;
    camera.position.x = 0;

    const shake = store.cameraShake;
    if (shake > 0) {
      camera.position.x += (Math.random() - 0.5) * shake * 0.5;
      camera.position.y += (Math.random() - 0.5) * shake * 0.5;
      store.setCameraShake(shake < 0.01 ? 0 : shake * 0.85); // decay shake
    }

    camera.lookAt(0, baseCameraY.current - 6, 0);

    // Collision detection
    if (ballVelocityY.current < 0) { 
      const ring = levelData.rings[currentRingIdx.current];
      
      const hitRadius = 0.5;
      
      if (ring && nextY - hitRadius <= ring.y + 0.35 && ballPos.current[1] + hitRadius >= ring.y - 0.35) {
        if (brokenRings.has(currentRingIdx.current)) {
          ballPos.current[1] = nextY;
        } else {
          // Check angle collision
          let effectiveAngle = (-store.rotation) % (Math.PI * 2);
          if (effectiveAngle < 0) effectiveAngle += Math.PI * 2;
          
          let hitSegment = null;
          const TWO_PI = Math.PI * 2;
          for (const seg of ring.segments) {
            const segLength = seg.endAngle - seg.startAngle;
            const rel = (((effectiveAngle - seg.startAngle) % TWO_PI) + TWO_PI) % TWO_PI;
            const margin = 0.2; 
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
            store.addCameraShake(0.1); 
            
            const fresh = useGameStore.getState();
            if (!fresh.fever && fresh.combo >= FEVER_COMBO_THRESHOLD) {
              fresh.startFever();
              audioSystem.playFever();
              vibrate([100, 50, 100, 50, 100]);
            }
          } else {
            // Hit segment
            if (store.fever) {
              smashRing(currentRingIdx.current, hitSegment.type === 'deadly' ? levelData.colors.deadly : levelData.colors.breakable);
              ballPos.current[1] = nextY; 
              currentRingIdx.current++;
              store.addScore(50);
              store.addCameraShake(0.4);
            } else if (store.isHolding) {
              if (hitSegment.type === 'deadly') {
                handleDeath();
              } else {
                smashRing(currentRingIdx.current, levelData.colors.breakable);
                ballPos.current[1] = nextY;
                currentRingIdx.current++;
                store.addScore(20 * (store.combo + 1));
                store.addCameraShake(0.2);
              }
            } else {
              if (hitSegment.type === 'deadly') {
                handleDeath();
              } else {
                // Bounce
                ballVelocityY.current = BOUNCE_VELOCITY;
                ballPos.current[1] = ring.y + 0.35 + hitRadius; 
                store.resetCombo();
                audioSystem.playBounce();
                vibrate(10);
              }
            }
          }
        }
      } else {
        ballPos.current[1] = nextY;
      }
    } else {
      ballPos.current[1] = nextY;
    }

    if (currentRingIdx.current >= levelData.rings.length && screen === 'playing') {
      const saveStore = useSaveStore.getState();
      store.setScreen('levelcomplete');
      audioSystem.playCoin();
      saveStore.addCoins(50);
      saveStore.updateStats(store.score, store.level, store.combo, brokenRings.size);
      vibrate([200, 100, 200]);
    }
  });

  const smashRing = (idx: number, color: string) => {
    setBrokenRings(prev => new Set(prev).add(idx));
    const y = levelData!.rings[idx].y;
    setParticles(prev => [...prev, { id: particleIdCounter.current++, pos: [0, y, 0], color }]);
    const combo = useGameStore.getState().combo;
    audioSystem.playSmash(combo);
    vibrate(30);
  };

  const handleDeath = () => {
    const s = useGameStore.getState();
    const saveStore = useSaveStore.getState();
    audioSystem.playDeath();
    vibrate([200, 100, 200, 100, 500]);
    s.addCameraShake(0.8);
    s.gameOver();
    saveStore.updateStats(s.score, s.level, s.combo, brokenRings.size);
  };

  if (!levelData) return null;

  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[10, 20, 10]} intensity={2.5} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-5, 5, -5]} intensity={1.5} color={levelData.colors.glow} />
      <Environment preset="city" />
      
      <Tower levelData={levelData} brokenRings={brokenRings} />
      <Ball position={ballPos.current} fever={fever} velocity={ballVelocityY.current} />
      
      {particles.map(p => (
        <BreakParticles 
          key={p.id} 
          position={p.pos} 
          color={p.color} 
          onComplete={() => setParticles(prev => prev.filter(x => x.id !== p.id))} 
        />
      ))}

      <EffectComposer multisampling={4}>
        <Bloom luminanceThreshold={1.0} mipmapBlur intensity={1.0} levels={4} />
        <Vignette eskil={false} offset={0.1} darkness={0.4} />
      </EffectComposer>
    </>
  );
}
