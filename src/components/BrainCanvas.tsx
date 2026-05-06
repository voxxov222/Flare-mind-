import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, Float, MeshDistortMaterial, Line, Points, PointMaterial, OrbitControls, Instances, Detailed } from '@react-three/drei';
import { EffectComposer, ChromaticAberration, Bloom, Noise } from '@react-three/postprocessing';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { UITheme, Memory } from '../types';

const NeuralPathways = ({ activity, theme }: { activity: number; theme: UITheme }) => {
  const count = 20000;
  
  // Fractal branching logic for connections
  const lineData = useMemo(() => {
    const positions = new Float32Array(count * 6); // 2 points per line, 3 coords each
    const opacities = new Float32Array(count);
    
    // For Signal animation
    const sampledLines: { start: THREE.Vector3, end: THREE.Vector3 }[] = [];
    
    for (let i = 0; i < count; i++) {
      // Start near center or on a previous node for branching feel
      const isBranch = Math.random() > 0.7;
      let startX, startY, startZ;
      
      if (isBranch && i > 0) {
        const prevIdx = Math.floor(Math.random() * i) * 6;
        startX = positions[prevIdx + 3];
        startY = positions[prevIdx + 4];
        startZ = positions[prevIdx + 5];
      } else {
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.acos(Math.random() * 2 - 1);
        const r = 0.5 + Math.random() * 0.5;
        startX = r * Math.sin(theta) * Math.cos(phi);
        startY = r * Math.sin(theta) * Math.sin(phi);
        startZ = r * Math.cos(theta);
      }

      const length = 0.2 + Math.random() * 0.6;
      const anglePhi = Math.random() * Math.PI * 2;
      const angleTheta = Math.acos(Math.random() * 2 - 1);
      
      const endX = startX + length * Math.sin(angleTheta) * Math.cos(anglePhi);
      const endY = startY + length * Math.sin(angleTheta) * Math.sin(anglePhi);
      const endZ = startZ + length * Math.cos(angleTheta);

      const baseIdx = i * 6;
      positions[baseIdx] = startX;
      positions[baseIdx + 1] = startY;
      positions[baseIdx + 2] = startZ;
      positions[baseIdx + 3] = endX;
      positions[baseIdx + 4] = endY;
      positions[baseIdx + 5] = endZ;
      
      opacities[i] = Math.random() * 0.5;

      // Sample a few lines for signal packets
      if (i % 40 === 0) {
        sampledLines.push({
          start: new THREE.Vector3(startX, startY, startZ),
          end: new THREE.Vector3(endX, endY, endZ)
        });
      }
    }
    
    return { positions, opacities, sampledLines };
  }, [count]);

  const lineRef = useRef<THREE.LineSegments>(null);
  const signalsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (lineRef.current) {
      lineRef.current.rotation.y += 0.0005 * (1 + activity);
      lineRef.current.rotation.z += 0.0002 * (1 + activity);
      
      // Quantum pulse on lines
      const material = lineRef.current.material as THREE.LineBasicMaterial;
      material.opacity = (0.05 + Math.sin(state.clock.elapsedTime * 2) * 0.02) * theme.glowIntensity;
    }

    if (signalsRef.current) {
      signalsRef.current.rotation.copy(lineRef.current!.rotation);
      signalsRef.current.children.forEach((child, i) => {
        const line = lineData.sampledLines[i];
        if (!line) return;
        
        // Progress based on time and individual speed
        const speed = 0.5 + (i % 10) * 0.1;
        const progress = (state.clock.elapsedTime * speed + (i * 0.1)) % 1.0;
        
        child.position.lerpVectors(line.start, line.end, progress);
        
        // Scale pulse
        const s = (Math.sin(state.clock.elapsedTime * 10 + i) * 0.2 + 0.8) * 0.015;
        child.scale.setScalar(s * (1 + activity));
      });
    }
  });

  return (
    <>
      <lineSegments ref={lineRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count * 2}
            array={lineData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color={theme.primaryColor}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      <group ref={signalsRef}>
        {lineData.sampledLines.map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial 
              color={i % 3 === 0 ? "#ffffff" : theme.primaryColor} 
              transparent 
              opacity={0.6} 
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </>
  );
};

const Synapses = ({ activity, theme }: { activity: number; theme: UITheme }) => {
  const points = useMemo(() => {
    return Array.from({ length: 40 }, () => new THREE.Vector3(
      (Math.random() - 0.5) * 2.5,
      (Math.random() - 0.5) * 2.5,
      (Math.random() - 0.5) * 2.5
    ));
  }, []);

  const pointRefs = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (pointRefs.current) {
      pointRefs.current.rotation.y += 0.002;
      pointRefs.current.children.forEach((child, i) => {
        const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        material.opacity = (Math.sin(state.clock.elapsedTime * 4 + i) * 0.5 + 0.5) * theme.glowIntensity * activity;
      });
    }
  });

  return (
    <group ref={pointRefs}>
      {points.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color={theme.primaryColor} transparent />
        </mesh>
      ))}
    </group>
  );
};

const NeuralShell = ({ activity, theme }: { activity: number; theme: UITheme }) => {
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y -= 0.005;
      mesh.current.rotation.x += 0.003;
    }
  });

  return (
    <Sphere ref={mesh} args={[1.5, 64, 64]}>
      <meshPhongMaterial
        color={theme.secondaryColor}
        transparent
        opacity={0.1 * theme.glowIntensity}
        wireframe
        emissive={theme.primaryColor}
        emissiveIntensity={0.5}
      />
    </Sphere>
  );
};

const BrainLobe = ({ position, rotation = [0, 0, 0], scale, color, activity, intensity = 1.2, distort = 0.3, isHighlighted = false }: { position: [number, number, number]; rotation?: [number, number, number]; scale: [number, number, number]; color: string; activity: number; intensity?: number; distort?: number; isHighlighted?: boolean }) => {
  const mesh = useRef<THREE.Mesh>(null);
  const materialRef = useRef<any>(null);

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y += 0.001 * (1 + activity);
      
      // High-intensity pulse for active regions
      const pulse = isHighlighted ? Math.sin(state.clock.elapsedTime * 4) * 0.05 : 0;
      const noise = Math.sin(state.clock.elapsedTime * 5) * 0.02 * activity;
      
      mesh.current.scale.set(
        scale[0] + noise + pulse,
        scale[1] + noise + pulse,
        scale[2] + noise + pulse
      );

      if (materialRef.current) {
        // Dynamic emissive pulse matching the logic/memory activity vibe
        const highlightBoost = isHighlighted ? (2 + Math.sin(state.clock.elapsedTime * 6) * 1.5) : 0;
        materialRef.current.emissiveIntensity = intensity + highlightBoost;
        materialRef.current.distort = distort + (isHighlighted ? 0.2 : 0) + (Math.random() * 0.02 * activity);
      }
    }
  });

  return (
    <mesh position={position} rotation={rotation} scale={scale} ref={mesh}>
      <sphereGeometry args={[1, 64, 64]} />
      <MeshDistortMaterial
        ref={materialRef}
        color="#02020a"
        speed={isHighlighted ? 4.0 : 2.0}
        distort={distort}
        radius={1}
        emissive={color}
        emissiveIntensity={intensity}
        roughness={0.1}
        metalness={0.9}
        transparent
        opacity={isHighlighted ? 0.95 : 0.75}
      />
    </mesh>
  );
};

const NeuralAnatomy = ({ activity, theme, activeRegion }: { activity: number; theme: UITheme; activeRegion: string }) => {
  const group = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y += 0.001 * (1 + activity);
      const scale = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.01 * (1 + activity);
      group.current.scale.set(scale, scale, scale);
    }
  });

  const getIntensity = (lobe: string) => {
    return activeRegion === lobe ? 4.0 : 1.2;
  };

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.2}>
      <group ref={group}>
        {/* Left Hemisphere */}
        <group position={[-0.45, 0, 0]}>
          <BrainLobe position={[0, 0.4, 0.6]} scale={[0.5, 0.6, 0.7]} color={theme.primaryColor} activity={activity} intensity={getIntensity('frontal')} isHighlighted={activeRegion === 'frontal'} />
          <BrainLobe position={[0, 0.5, -0.2]} scale={[0.5, 0.6, 0.6]} color={theme.secondaryColor} activity={activity} intensity={getIntensity('parietal')} isHighlighted={activeRegion === 'parietal'} />
          <BrainLobe position={[-0.2, -0.1, 0.2]} scale={[0.3, 0.4, 0.6]} color={theme.primaryColor} activity={activity} intensity={getIntensity('temporal')} isHighlighted={activeRegion === 'temporal'} />
          <BrainLobe position={[0, 0.1, -0.7]} scale={[0.4, 0.45, 0.4]} color={theme.secondaryColor} activity={activity} intensity={getIntensity('occipital')} isHighlighted={activeRegion === 'occipital'} />
        </group>

        {/* Right Hemisphere */}
        <group position={[0.45, 0, 0]}>
          <BrainLobe position={[0, 0.4, 0.6]} scale={[0.5, 0.6, 0.7]} color={theme.primaryColor} activity={activity} intensity={getIntensity('frontal')} isHighlighted={activeRegion === 'frontal'} />
          <BrainLobe position={[0, 0.5, -0.2]} scale={[0.5, 0.6, 0.6]} color={theme.secondaryColor} activity={activity} intensity={getIntensity('parietal')} isHighlighted={activeRegion === 'parietal'} />
          <BrainLobe position={[0.2, -0.1, 0.2]} scale={[0.3, 0.4, 0.6]} color={theme.primaryColor} activity={activity} intensity={getIntensity('temporal')} isHighlighted={activeRegion === 'temporal'} />
          <BrainLobe position={[0, 0.1, -0.7]} scale={[0.4, 0.45, 0.4]} color={theme.secondaryColor} activity={activity} intensity={getIntensity('occipital')} isHighlighted={activeRegion === 'occipital'} />
        </group>

        {/* Cerebellum */}
        <group position={[0, -0.6, -0.8]}>
          <BrainLobe position={[-0.3, 0, 0]} scale={[0.35, 0.35, 0.35]} color="#4400ff" activity={activity} distort={0.1} />
          <BrainLobe position={[0.3, 0, 0]} scale={[0.35, 0.35, 0.35]} color="#4400ff" activity={activity} distort={0.1} />
        </group>

        {/* Brain Stem */}
        <mesh position={[0, -1.2, -0.3]} rotation={[0.2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.1, 1.2, 32]} />
          <meshPhongMaterial color="#1a1a2e" emissive="#220055" />
        </mesh>

        {/* Synaptic Firing Waves */}
        <Instances count={50}>
          <boxGeometry args={[0.02, 0.02, 0.02]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.8} blending={THREE.AdditiveBlending} />
          {Array.from({ length: 50 }).map((_, i) => (
            <BrainFire key={i} index={i} activity={activity} />
          ))}
        </Instances>
      </group>

      {/* Internal Glow Field */}
      <Sphere args={[1.5, 32, 32]}>
        <meshBasicMaterial color={theme.primaryColor} transparent opacity={0.05} blending={THREE.AdditiveBlending} />
      </Sphere>
    </Float>
  );
};

const BrainFire = ({ index, activity }: { index: number; activity: number }) => {
  const ref = useRef<THREE.Group>(null);
  const data = useMemo(() => ({
    pos: new THREE.Vector3((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 2),
    speed: 0.02 + Math.random() * 0.05
  }), []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y -= data.speed * (1 + activity);
      if (ref.current.position.y < -1) ref.current.position.y = 1;
      ref.current.scale.setScalar(Math.sin(state.clock.elapsedTime * 10 + index) * 0.5 + 0.5);
    }
  });

  return <group ref={ref} position={data.pos} />;
};

const CinematicCamera = ({ activeRegion, activity }: { activeRegion: string; activity: number }) => {
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    // Default cinematic drift
    let targetPos = new THREE.Vector3(
      Math.sin(t * 0.2) * 2,
      Math.cos(t * 0.1) * 1 + 2,
      8 + Math.sin(t * 0.3) * 2
    );

    // Zoom into active regions
    if (activeRegion !== 'none') {
      const regionOffsets: Record<string, THREE.Vector3> = {
        'frontal': new THREE.Vector3(0, 1, 4),
        'temporal': new THREE.Vector3(-3, 0, 4),
        'occipital': new THREE.Vector3(0, 0, -5),
        'parietal': new THREE.Vector3(0, 2, 3),
      };
      if (regionOffsets[activeRegion]) {
        targetPos.lerp(regionOffsets[activeRegion], 0.05);
      }
    }

    state.camera.position.lerp(targetPos, 0.02 * (1 + activity));
    state.camera.lookAt(0, 0, 0);
  });
  return null;
};

const NeuralGrid = ({ theme, activity }: { theme: UITheme, activity: number }) => {
  const gridRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.position.z = (state.clock.elapsedTime * 2) % 10 - 5;
    }
  });

  return (
    <group position={[0, -4, 0]}>
      <gridHelper args={[100, 50, theme.primaryColor, theme.secondaryColor]} ref={gridRef as any}>
         <meshBasicMaterial transparent opacity={0.05} />
      </gridHelper>
    </group>
  );
};

const MemoryGalaxy = ({ memories, theme }: { memories: Memory[]; theme: UITheme }) => {
  const points = useMemo(() => {
    return memories.map((m, i) => {
      const angle = (i / memories.length) * Math.PI * 2;
      const radius = 4 + Math.random() * 2;
      return new THREE.Vector3(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 2,
        Math.sin(angle) * radius
      );
    });
  }, [memories]);

  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y += 0.0005;
    }
  });

  return (
    <group ref={group}>
      {points.map((p, i) => (
        <group key={memories[i].id} position={p}>
          <mesh>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial 
              color={memories[i].type === 'long-term' ? '#a855f7' : theme.primaryColor} 
              transparent 
              opacity={0.8}
            />
          </mesh>
          <pointLight distance={1} intensity={0.5} color={theme.primaryColor} />
          
          {/* Constellation lines to center for episodic memories */}
          {memories[i].type === 'episodic' && (
            <Line 
              points={[new THREE.Vector3(0,0,0), new THREE.Vector3().copy(p).negate().multiplyScalar(0.2)]}
              color={theme.secondaryColor}
              lineWidth={0.5}
              transparent
              opacity={0.2}
            />
          )}
        </group>
      ))}
    </group>
  );
};

export const BrainCanvas = ({ activity = 0.5, theme, memories = [], activeRegion = 'none' }: { activity?: number; theme: UITheme; memories?: Memory[]; activeRegion?: string }) => {
  return (
    <div id="brain-canvas-container" className="w-full h-full absolute inset-0">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <color attach="background" args={['#000002']} />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={2} color={theme.primaryColor} />
        <pointLight position={[-10, -10, -10]} intensity={1.5} color={theme.secondaryColor} />
        
        <NeuralAnatomy activity={activity} theme={theme} activeRegion={activeRegion} />
        
        {/* Environmental Depth */}
        <NeuralGrid theme={theme} activity={activity} />
        
        {/* Fractal Pathways */}
        <NeuralPathways activity={activity} theme={theme} />
        
        <Synapses activity={activity} theme={theme} />
        <MemoryGalaxy memories={memories} theme={theme} />
        <CinematicCamera activeRegion={activeRegion} activity={activity} />

        {/* Post-Processing Effects */}
        <EffectComposer enableNormalPass={false}>
          <Bloom
            luminanceThreshold={0.2}
            mipmapBlur
            intensity={1.5 * theme.glowIntensity}
            radius={0.4}
          />
          <ChromaticAberration
            offset={new THREE.Vector2(0.002 * (1 + activity), 0.002 * (1 + activity))}
          />
          <Noise opacity={0.05} />
        </EffectComposer>

        {/* Geometric Containment Shell */}
        <mesh scale={2.5}>
          <icosahedronGeometry args={[1, 15]} />
          <meshBasicMaterial 
            color={theme.primaryColor} 
            wireframe 
            transparent 
            opacity={0.03} 
          />
        </mesh>

        {/* Deep Neural Substrate with LOD logic */}
        <Detailed distances={[0, 8, 15]}>
          {/* HIGH DETAIL */}
          <Points positions={new Float32Array(Array.from({ length: 20000 }, () => {
            const phi = Math.acos(-1 + (Math.random() * 2));
            const theta = Math.random() * Math.PI * 2;
            const radius = 1.2 + (Math.random() * 1.5) * (theme.pathwayComplexity);
            return [
              radius * Math.cos(theta) * Math.sin(phi),
              radius * Math.sin(theta) * Math.sin(phi),
              radius * Math.cos(phi)
            ];
          }).flat())}>
            <PointMaterial
              transparent
              color={theme.primaryColor}
              size={0.006}
              sizeAttenuation={true}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              opacity={0.15 * theme.glowIntensity}
            />
          </Points>
          
          {/* MEDIUM DETAIL */}
          <Points positions={new Float32Array(Array.from({ length: 5000 }, () => {
            const phi = Math.acos(-1 + (Math.random() * 2));
            const theta = Math.random() * Math.PI * 2;
            const radius = 1.4 + (Math.random() * 1.2);
            return [
              radius * Math.cos(theta) * Math.sin(phi),
              radius * Math.sin(theta) * Math.sin(phi),
              radius * Math.cos(phi)
            ];
          }).flat())}>
            <PointMaterial
              transparent
              color={theme.primaryColor}
              size={0.01}
              sizeAttenuation={true}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              opacity={0.1 * theme.glowIntensity}
            />
          </Points>

          {/* LOW DETAIL */}
          <mesh>
            <sphereGeometry args={[2, 16, 16]} />
            <meshBasicMaterial color={theme.primaryColor} wireframe opacity={0.01} transparent />
          </mesh>
        </Detailed>

        <OrbitControls 
          enableDamping 
          dampingFactor={0.05}
          rotateSpeed={0.5}
          minDistance={3} 
          maxDistance={15}
          makeDefault
        />

        {/* Global Particles */}
        <Points positions={new Float32Array(Array.from({ length: Math.floor(10000 * theme.particleDensity) }, () => (Math.random() - 0.5) * 20))}>
           <PointMaterial
            transparent
            color={theme.primaryColor}
            size={0.01}
            sizeAttenuation={true}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            opacity={0.2 * theme.glowIntensity}
          />
        </Points>

        {/* Quantum Cognitive Core Pulse */}
        <group scale={1 + activity * 0.2}>
          <Sphere args={[0.3, 32, 32]}>
             <meshBasicMaterial 
               color="#ffffff" 
               transparent 
               opacity={0.1 + activity * 0.5} 
               blending={THREE.AdditiveBlending} 
             />
          </Sphere>
          <pointLight intensity={10 * activity} color={theme.primaryColor} />
        </group>
      </Canvas>
      
      {/* Temporal Ripples (Simulated with CSS) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ scale: [1, 2], opacity: [0.3, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeOut" }}
          className="absolute inset-0 border-[20px] border-cyan-500/10 rounded-full"
        />
      </div>
    </div>
  );
};
