import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls, Html } from '@react-three/drei';
import * as THREE from 'three';

/**
 * FPSControls Component
 * Handles movement and looking for both Desktop (WASD + PointerLock) 
 * and Mobile (Virtual Joystick + Touch Swipe).
 */
export const FPSController = () => {
    const { camera, gl } = useThree();
    const controlsRef = useRef<any>(null);
    
    // Movement state
    const moveState = useRef({
        forward: 0,
        backward: 0,
        left: 0,
        right: 0,
        jump: false
    });

    // Mobile specific touch state
    const touchState = useRef({
        lookX: 0,
        lookY: 0,
        isMoving: false,
        isLooking: false,
        lastLookTouch: { x: 0, y: 0 }
    });

    // Velocity and movement params
    const velocity = useRef(new THREE.Vector3());
    const direction = useRef(new THREE.Vector3());
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768 || ('ontouchstart' in window));
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        
        // Desktop Keyboard Listeners
        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.code) {
                case 'KeyW': moveState.current.forward = 1; break;
                case 'KeyS': moveState.current.backward = 1; break;
                case 'KeyA': moveState.current.left = 1; break;
                case 'KeyD': moveState.current.right = 1; break;
                case 'Space': moveState.current.jump = true; break;
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            switch (e.code) {
                case 'KeyW': moveState.current.forward = 0; break;
                case 'KeyS': moveState.current.backward = 0; break;
                case 'KeyA': moveState.current.left = 0; break;
                case 'KeyD': moveState.current.right = 0; break;
                case 'Space': moveState.current.jump = false; break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        const handleJoystickMove = (e: Event) => {
            const { x, y } = (e as CustomEvent).detail;
            moveState.current.forward = y < 0 ? -y : 0;
            moveState.current.backward = y > 0 ? y : 0;
            moveState.current.left = x < 0 ? -x : 0;
            moveState.current.right = x > 0 ? x : 0;
        };

        window.addEventListener('joystick-move', handleJoystickMove);

        return () => {
            window.removeEventListener('resize', checkMobile);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            window.removeEventListener('joystick-move', handleJoystickMove);
        };
    }, []);

    // Physics constants
    const MASS = 100.0;
    const SPEED = 200.0;
    const JUMP_FORCE = 350.0;
    const FRICTION = 10.0;

    useFrame((state, delta) => {
        if (!controlsRef.current) return;

        // 1. Handle Movement Physics
        velocity.current.x -= velocity.current.x * FRICTION * delta;
        velocity.current.z -= velocity.current.z * FRICTION * delta;
        velocity.current.y -= 9.8 * MASS * delta; // Gravity

        direction.current.z = Number(moveState.current.forward) - Number(moveState.current.backward);
        direction.current.x = Number(moveState.current.right) - Number(moveState.current.left);
        direction.current.normalize();

        if (moveState.current.forward || moveState.current.backward) {
            velocity.current.z -= direction.current.z * SPEED * delta;
        }
        if (moveState.current.left || moveState.current.right) {
            velocity.current.x -= direction.current.x * SPEED * delta;
        }

    // Update movement relative to camera orientation
    const moveVector = new THREE.Vector3();
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    forward.y = 0;
    right.y = 0;
    forward.normalize();
    right.normalize();

    const actualForward = moveState.current.forward - moveState.current.backward;
    const actualRight = moveState.current.right - moveState.current.left;

    velocity.current.z -= (forward.z * actualForward + right.z * actualRight) * SPEED * delta;
    velocity.current.x -= (forward.x * actualForward + right.x * actualRight) * SPEED * delta;

    camera.position.addScaledVector(velocity.current, delta * 0.05);

    // Simple ground collision
    if (camera.position.y < 5) {
        velocity.current.y = 0;
        camera.position.y = 5;
        if (moveState.current.jump) {
            velocity.current.y = JUMP_FORCE;
            if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10);
        }
    }
    });

    return (
        <>
            {/* Desktop Controls */}
            {!isMobile && <PointerLockControls ref={controlsRef} />}
            
            {/* Mobile Controls Overlay */}
            {isMobile && (
                <MobileOverlay 
                    moveState={moveState} 
                    touchState={touchState} 
                    controlsRef={controlsRef} 
                    camera={camera}
                />
            )}
        </>
    );
};

interface MobileOverlayProps {
    moveState: React.MutableRefObject<any>;
    touchState: React.MutableRefObject<any>;
    controlsRef: React.MutableRefObject<any>;
    camera: THREE.Camera;
}

/**
 * MobileOverlay
 * Provides a virtual joystick for movement and handles swipe-to-look.
 */
const MobileOverlay = ({ moveState, touchState, controlsRef, camera }: MobileOverlayProps) => {
    const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
    const joystickBaseRef = useRef<HTMLDivElement>(null);
    const PI2 = Math.PI / 2;

    // Handle touch look (rotation)
    useEffect(() => {
        const handleTouchMove = (e: TouchEvent) => {
            // Only rotate if not touching the joystick area
            // Or if we specifically designate a look area
            const touch = e.touches[0];
            const isJoystickTouch = joystickBaseRef.current?.contains(e.target as Node);
            
            if (!isJoystickTouch) {
                if (!touchState.current.isLooking) {
                    touchState.current.isLooking = true;
                    touchState.current.lastLookTouch = { x: touch.clientX, y: touch.clientY };
                    return;
                }

                const deltaX = touch.clientX - touchState.current.lastLookTouch.x;
                const deltaY = touch.clientY - touchState.current.lastLookTouch.y;
                
                touchState.current.lastLookTouch = { x: touch.clientX, y: touch.clientY };

                // Apply rotation
                const euler = new THREE.Euler(0, 0, 0, 'YXZ');
                euler.setFromQuaternion(camera.quaternion);
                
                euler.y -= deltaX * 0.005;
                euler.x -= deltaY * 0.005;
                
                euler.x = Math.max(-PI2, Math.min(PI2, euler.x));
                
                camera.quaternion.setFromEuler(euler);
            }
        };

        const handleTouchEnd = () => {
            touchState.current.isLooking = false;
        };

        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('touchend', handleTouchEnd);
        return () => {
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
        };
    }, [camera, PI2]);

    const handleJoystickMove = (e: React.TouchEvent) => {
        const touch = e.touches[0];
        const base = joystickBaseRef.current;
        if (!base) return;

        const rect = base.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const dx = touch.clientX - centerX;
        const dy = touch.clientY - centerY;
        
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxRadius = rect.width / 2;
        
        const clampedDistance = Math.min(distance, maxRadius);
        const angle = Math.atan2(dy, dx);
        
        const nx = Math.cos(angle) * (clampedDistance / maxRadius);
        const ny = Math.sin(angle) * (clampedDistance / maxRadius);
        
        setJoystickPos({ x: nx * 30, y: ny * 30 });
        
        // Update movement state
        moveState.current.forward = ny < -0.2 ? -ny : 0;
        moveState.current.backward = ny > 0.2 ? ny : 0;
        moveState.current.left = nx < -0.2 ? -nx : 0;
        moveState.current.right = nx > 0.2 ? nx : 0;
    };

    const handleJoystickEnd = () => {
        setJoystickPos({ x: 0, y: 0 });
        moveState.current.forward = 0;
        moveState.current.backward = 0;
        moveState.current.left = 0;
        moveState.current.right = 0;
    };

    return (
        <Html fullscreen>
            <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
                {/* Joystick Base */}
                <div 
                    ref={joystickBaseRef}
                    className="absolute bottom-12 left-12 w-32 h-32 bg-white/10 rounded-full border border-white/20 pointer-events-auto flex items-center justify-center"
                    onTouchMove={handleJoystickMove}
                    onTouchEnd={handleJoystickEnd}
                >
                    {/* Joystick Knob */}
                    <div 
                        className="w-12 h-12 bg-white/40 rounded-full shadow-lg"
                        style={{ transform: `translate(${joystickPos.x}px, ${joystickPos.y}px)` }}
                    />
                </div>

                {/* Jump Button */}
                <div 
                    className="absolute bottom-12 right-12 w-16 h-16 bg-white/10 rounded-full border border-white/20 pointer-events-auto flex items-center justify-center active:bg-white/30"
                    onTouchStart={() => moveState.current.jump = true}
                    onTouchEnd={() => moveState.current.jump = false}
                >
                    <div className="text-[10px] text-white/50 uppercase font-bold">Jump</div>
                </div>

                {/* UI Overlay Help */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/40 text-[10px] uppercase tracking-widest text-center pointer-events-none">
                    Left: Move • Right: Look
                </div>
            </div>
        </Html>
    );
};

/**
 * FPSPlayer
 * Visual representation of the player (placeholder).
 */
export const FPSPlayer = () => {
    return (
        <mesh position={[0, 2, 0]}>
            <capsuleGeometry args={[0.5, 1, 4, 8]} />
            <meshStandardMaterial color="#00d2ff" emissive="#00d2ff" emissiveIntensity={0.5} />
        </mesh>
    );
};

/**
 * LowPolyEnvironment
 * A simple grid world with low-poly mountains and pillars for reference.
 */
export const LowPolyEnvironment = () => {
    return (
        <group>
            {/* Floor */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[1000, 1000]} />
                <meshStandardMaterial color="#0f172a" roughness={0.8} />
            </mesh>

            {/* Grid */}
            <gridHelper args={[1000, 100, "#1e293b", "#0f172a"]} rotation={[-Math.PI / 2, 0, 0]} />

            {/* Obstacles / Pillars */}
            {[...Array(20)].map((_, i) => (
                <mesh 
                    key={i} 
                    position={[
                        (Math.random() - 0.5) * 500, 
                        Math.random() * 5 + 2.5, 
                        (Math.random() - 0.5) * 500
                    ]}
                    castShadow
                >
                    <boxGeometry args={[Math.random() * 10 + 2, Math.random() * 10 + 5, Math.random() * 10 + 2]} />
                    <meshStandardMaterial 
                        color={["#00d2ff", "#9d50bb", "#ff0080", "#10b981"][Math.floor(Math.random() * 4)]} 
                        roughness={0.2}
                        metalness={0.8}
                    />
                </mesh>
            ))}

            {/* Lights */}
            <ambientLight intensity={0.5} />
            <pointLight position={[100, 100, 100]} intensity={1} castShadow />
            <fog attach="fog" args={["#000000", 10, 500]} />
        </group>
    );
};
