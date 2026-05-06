import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, MeshWobbleMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';

interface JarvisOrbProps {
  position?: [number, number, number];
  scale?: number;
  color?: string;
  isThinking?: boolean;
}

export const JarvisOrb: React.FC<JarvisOrbProps> = ({ 
  position = [0, 0, 0], 
  scale = 1, 
  color = '#00d2ff',
  isThinking = false 
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const outerMeshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.PointLight>(null);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color: { value: new THREE.Color(color) },
        isThinking: { value: isThinking ? 1.0 : 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;
        uniform float time;
        uniform float isThinking;

        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          
          float modulation = isThinking * sin(time * 5.0 + position.y * 10.0) * 0.1;
          vec3 newPosition = position + normal * modulation;
          
          gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;
        uniform float time;
        uniform vec3 color;
        uniform float isThinking;

        void main() {
          float fresnel = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
          
          float beam = sin(vPosition.y * 10.0 - time * 5.0) * 0.5 + 0.5;
          beam = pow(beam, 20.0) * isThinking;
          
          vec3 finalColor = mix(color, vec3(1.0), fresnel * 0.5);
          finalColor += vec3(1.0) * beam * 0.5;
          
          float alpha = fresnel * 0.8 + beam * 0.5;
          
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });
  }, [color, isThinking]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.rotation.z += 0.005;
      shaderMaterial.uniforms.time.value = state.clock.getElapsedTime();
      shaderMaterial.uniforms.isThinking.value = isThinking ? 1.0 : 0.0;
    }
    if (outerMeshRef.current) {
      outerMeshRef.current.rotation.y -= 0.005;
      outerMeshRef.current.rotation.x += 0.003;
    }
    if (glowRef.current) {
      glowRef.current.intensity = isThinking ? 2.0 + Math.sin(state.clock.getElapsedTime() * 10) * 0.5 : 1.0;
    }
  });

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        {/* Core Sphere */}
        <mesh ref={meshRef} material={shaderMaterial}>
          <sphereGeometry args={[scale, 64, 64]} />
        </mesh>

        {/* Inner Distorted Core */}
        <Sphere args={[scale * 0.7, 32, 32]}>
          <MeshDistortMaterial
            color={color}
            speed={isThinking ? 5 : 2}
            distort={0.4}
            radius={1}
            emissive={color}
            emissiveIntensity={2}
            transparent
            opacity={0.6}
          />
        </Sphere>

        {/* Outer Tech Ring / Shield */}
        <mesh ref={outerMeshRef}>
          <torusGeometry args={[scale * 1.3, 0.02, 16, 100]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={5} transparent opacity={0.4} />
        </mesh>

        {/* Second Rotating Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[scale * 1.5, 0.01, 16, 100]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} transparent opacity={0.2} />
        </mesh>

        {/* Third Vertical Scanning Ring */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[scale * 1.4, 0.005, 16, 100]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={10} transparent opacity={0.5} />
        </mesh>

        {/* Glow */}
        <pointLight ref={glowRef} color={color} intensity={1} distance={20} />
      </Float>
    </group>
  );
};
