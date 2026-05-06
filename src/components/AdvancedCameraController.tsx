import React, { useRef, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import { useFrame, useThree, extend } from '@react-three/fiber';
import { CameraControls as CameraControlsImpl } from '@react-three/drei';
import * as THREE from 'three';
import CameraControls from 'camera-controls';
import { NodeData } from './NodeElement';
import { CameraMode } from '../canvas-types';

// Register camera-controls with THREE
CameraControls.install({ THREE: THREE });

interface AdvancedCameraControllerProps {
  selectedNodeId: string | null;
  nodes: NodeData[];
  cameraMode: CameraMode;
  onCameraChange?: () => void;
  envSettings?: any;
}

export interface AdvancedCameraControllerRef {
  reset: () => void;
  lookAt: (target: THREE.Vector3, enableTransition?: boolean) => void;
  setMode: (mode: CameraMode) => void;
  saveBookmark: (name: string) => void;
  goToBookmark: (name: string) => void;
}

export const AdvancedCameraController = forwardRef<AdvancedCameraControllerRef, AdvancedCameraControllerProps>(({
  selectedNodeId,
  nodes,
  cameraMode,
  onCameraChange
}, ref) => {
  const { camera, gl, scene } = useThree();
  const controlsRef = useRef<CameraControls | null>(null);
  const bookmarks = useRef<Record<string, any>>({});
  
  const isMobile = useMemo(() => typeof window !== 'undefined' && (window.innerWidth < 768 || 'ontouchstart' in window), []);

  useImperativeHandle(ref, () => ({
    reset: () => {
      controlsRef.current?.reset(true);
    },
    lookAt: (target, enableTransition = true) => {
      controlsRef.current?.setLookAt(
        camera.position.x, camera.position.y, camera.position.z,
        target.x, target.y, target.z,
        enableTransition
      );
    },
    setMode: (mode) => {
      // Logic for mode specific settings
    },
    saveBookmark: (name) => {
      if (controlsRef.current) {
        bookmarks.current[name] = controlsRef.current.toJSON();
      }
    },
    goToBookmark: (name) => {
      if (bookmarks.current[name]) {
        controlsRef.current?.fromJSON(bookmarks.current[name], true);
      }
    }
  }));

  // Handle selection focus
  useEffect(() => {
    if (selectedNodeId && controlsRef.current) {
      const node = nodes.find(n => n.id === selectedNodeId);
      if (node) {
        const scale = 0.05;
        const tx = (node.x - window.innerWidth / 2) * scale;
        const ty = -(node.y - window.innerHeight / 2) * scale;
        const tz = (node.z || 0) * scale;
        
        controlsRef.current.setLookAt(
          camera.position.x, camera.position.y, camera.position.z,
          tx, ty, tz,
          true
        );

        // Also zoom in slightly
        const distance = controlsRef.current.distance;
        controlsRef.current.zoomTo(distance > 50 ? 40 : distance, true);
      }
    }
  }, [selectedNodeId, nodes, camera.position]);

  // Handle mode transitions
  useEffect(() => {
    if (!controlsRef.current) return;

    switch (cameraMode) {
      case 'aerial':
        controlsRef.current.setLookAt(0, 300, 0, 0, 0, 0, true);
        controlsRef.current.minPolarAngle = 0;
        controlsRef.current.maxPolarAngle = 0.1;
        break;
      case 'sideView':
        controlsRef.current.setLookAt(300, 0, 0, 0, 0, 0, true);
        controlsRef.current.minPolarAngle = Math.PI / 2;
        controlsRef.current.maxPolarAngle = Math.PI / 2;
        break;
      case 'orbit':
        controlsRef.current.minPolarAngle = 0;
        controlsRef.current.maxPolarAngle = Math.PI;
        break;
      case 'cinematic':
        controlsRef.current.minPolarAngle = Math.PI / 4;
        controlsRef.current.maxPolarAngle = Math.PI / 2;
        break;
      case 'fly':
        controlsRef.current.minPolarAngle = 0;
        controlsRef.current.maxPolarAngle = Math.PI;
        break;
    }
  }, [cameraMode]);

  // Handle Input for Fly Mode
  const keyState = useRef<Record<string, boolean>>({});
  useEffect(() => {
    const down = (e: KeyboardEvent) => { keyState.current[e.key.toLowerCase()] = true; };
    const up = (e: KeyboardEvent) => { keyState.current[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useFrame((state, delta) => {
    if (controlsRef.current && cameraMode === 'fly') {
      const speed = 100 * delta;
      const boost = keyState.current['shift'] ? 3 : 1;
      const finalSpeed = speed * boost;
      
      const moveForward = (keyState.current['w'] ? 1 : 0) - (keyState.current['s'] ? 1 : 0);
      const moveRight = (keyState.current['d'] ? 1 : 0) - (keyState.current['a'] ? 1 : 0);
      const moveUp = (keyState.current['e'] ? 1 : 0) - (keyState.current['q'] ? 1 : 0);

      if (moveForward || moveRight || moveUp) {
        controlsRef.current.forward(moveForward * finalSpeed, true);
        controlsRef.current.truck(moveRight * finalSpeed, 0, true);
        controlsRef.current.truck(0, moveUp * finalSpeed, true);
      }
    }
  });

  // Re-enable joystick support for fly mode
  useEffect(() => {
    const handleJoystick = (e: Event) => {
      if (cameraMode !== 'fly' || !controlsRef.current) return;
      const { x, y } = (e as CustomEvent).detail;
      const speed = 2; // Fixed speed since it's an event
      controlsRef.current.forward(-y * speed, true);
      controlsRef.current.truck(x * speed, 0, true);
    };
    window.addEventListener('joystick-move', handleJoystick);
    return () => window.removeEventListener('joystick-move', handleJoystick);
  }, [cameraMode]);

  // Handle collision avoidance (simplistic via distance bounds)
  useEffect(() => {
    if (!controlsRef.current) return;
    controlsRef.current.minDistance = 5;
    controlsRef.current.maxDistance = 1000;
    
    // Boundary collision avoidance
    controlsRef.current.setBoundary(new THREE.Box3(
      new THREE.Vector3(-1000, -20, -1000),
      new THREE.Vector3(1000, 1000, 1000)
    ));
    
    // Add event listener for auto framing
    const handleFrameNode = (e: Event) => {
      const customEvent = e as CustomEvent;
      const { nodeId } = customEvent.detail;
      const node = nodes.find(n => n.id === nodeId);
      if (node && controlsRef.current) {
        const scale = 0.05;
        const tx = (node.x - window.innerWidth / 2) * scale;
        const ty = -(node.y - window.innerHeight / 2) * scale;
        const tz = (node.z || 0) * scale;
        controlsRef.current.setLookAt(
          camera.position.x, camera.position.y, camera.position.z,
          tx, ty, tz,
          true
        );
        controlsRef.current.dollyTo(30, true);
      }
    };

    window.addEventListener('frame-node', handleFrameNode);

    const handleSaveBookmark = (e: Event) => {
      const { name } = (e as CustomEvent).detail;
      if (controlsRef.current) {
        bookmarks.current[name] = controlsRef.current.toJSON();
        if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([30, 50, 30]);
        console.log(`Bookmark saved: ${name}`);
      }
    };
    window.addEventListener('save-bookmark', handleSaveBookmark);
    
    const handleDoubleTap = (e: Event) => {
      const customEvent = e as CustomEvent;
      const nodeId = customEvent.detail.nodeId;
      if (nodeId) {
        window.dispatchEvent(new CustomEvent('frame-node', { detail: { nodeId } }));
      }
    };
    window.addEventListener('node-double-tap', handleDoubleTap);

    const handleNextPrev = (e: Event) => {
      const { direction } = (e as CustomEvent).detail;
      const currentIndex = nodes.findIndex(n => n.id === selectedNodeId);
      let nextIndex;
      if (direction === 'next') {
        nextIndex = (currentIndex + 1) % nodes.length;
      } else {
        nextIndex = (currentIndex - 1 + nodes.length) % nodes.length;
      }
      if (nodes[nextIndex]) {
        window.dispatchEvent(new CustomEvent('frame-node', { detail: { nodeId: nodes[nextIndex].id } }));
      }
    };
    window.addEventListener('nav-cycle', handleNextPrev);

    return () => {
      window.removeEventListener('frame-node', handleFrameNode);
      window.removeEventListener('save-bookmark', handleSaveBookmark);
      window.removeEventListener('node-double-tap', handleDoubleTap);
      window.removeEventListener('nav-cycle', handleNextPrev);
    };
  }, [nodes, camera.position]);

  useFrame((state, delta) => {
    if (controlsRef.current) {
      controlsRef.current.update(delta);
      
      // Cinematic drift if in cinematic mode
      if (cameraMode === 'cinematic' && !selectedNodeId) {
        controlsRef.current.azimuthAngle += 0.1 * delta;
      }
    }
  });

  return (
    <CameraControlsImpl
      ref={(el: any) => {
        if (el) controlsRef.current = el;
      }}
      makeDefault
      smoothTime={0.5}
      draggingSmoothTime={0.3}
      truckSpeed={1.5}
      dollySpeed={1.2}
      minDistance={1}
      maxDistance={3000}
      dollyToCursor={true}
      infinityDolly={false}
      verticalDragToForward={cameraMode === 'firstPerson'}
      onStart={() => onCameraChange?.()}
      mouseButtons={{
        left: CameraControls.ACTION.ROTATE,
        middle: CameraControls.ACTION.DOLLY,
        right: CameraControls.ACTION.TRUCK,
        wheel: CameraControls.ACTION.DOLLY,
      }}
      touches={{
        one: CameraControls.ACTION.TOUCH_ROTATE,
        two: CameraControls.ACTION.TOUCH_DOLLY_TRUCK,
        three: CameraControls.ACTION.TOUCH_TRUCK,
      }}
    />
  );
});
