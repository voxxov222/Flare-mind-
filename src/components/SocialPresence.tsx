import React from 'react';
import { Billboard, Html, Float, Sphere } from '@react-three/drei';
import * as THREE from 'three';

export interface PeerData {
  id: string;
  name: string;
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
}

export const PeerPresence: React.FC<{ peers: PeerData[] }> = ({ peers }) => {
  return (
    <group>
      {peers.map((peer) => (
        <group key={peer.id} position={peer.position} rotation={peer.rotation}>
          <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            {/* Avatar - Futuristic Geometric Hybrid */}
            <mesh>
              <octahedronGeometry args={[0.5, 0]} />
              <meshStandardMaterial 
                color={peer.color} 
                emissive={peer.color} 
                emissiveIntensity={2} 
                wireframe 
              />
            </mesh>
            
            {/* Inner Core */}
            <Sphere args={[0.2, 16, 16]}>
              <meshStandardMaterial 
                color={peer.color} 
                emissive={peer.color} 
                emissiveIntensity={10} 
              />
            </Sphere>

            {/* Tech Rings */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.7, 0.01, 16, 100]} />
              <meshStandardMaterial color={peer.color} emissive={peer.color} emissiveIntensity={5} transparent opacity={0.4} />
            </mesh>
          </Float>

          {/* Label UI */}
          <Billboard position={[0, 1.5, 0]}>
            <Html center>
              <div className="flex flex-col items-center pointer-events-none select-none">
                <div 
                  className="px-3 py-1 rounded-sm text-[10px] font-mono tracking-tighter text-white shadow-2xl backdrop-blur-xl border border-white/10 uppercase"
                  style={{ 
                    background: `linear-gradient(135deg, ${peer.color}dd, #000000dd)`,
                    boxShadow: `0 0 20px ${peer.color}33`
                  }}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: peer.color }} />
                    {peer.name}
                  </span>
                </div>
                {/* Connector Line */}
                <div 
                  className="w-px h-6 mt-1 opacity-50"
                  style={{ background: `linear-gradient(to bottom, ${peer.color}, transparent)` }}
                />
              </div>
            </Html>
          </Billboard>

          {/* Proximity Light */}
          <pointLight color={peer.color} intensity={0.5} distance={5} />
        </group>
      ))}
    </group>
  );
};
