import React, { useRef, useEffect } from 'react';
import { TransformControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface SelectionGizmoProps {
  selectedObject: THREE.Object3D | null;
  mode: 'translate' | 'rotate' | 'scale';
  onTransformEnd: () => void;
}

export const SelectionGizmo: React.FC<SelectionGizmoProps> = ({
  selectedObject,
  mode,
  onTransformEnd
}) => {
  const controlsRef = useRef<any>(null);
  const { scene } = useThree();

  useEffect(() => {
    if (!controlsRef.current) return;

    const handleChange = () => {
      // Logic for snapping or other updates
    };

    const handleMouseUp = () => {
      onTransformEnd();
    };

    controlsRef.current.addEventListener('change', handleChange);
    controlsRef.current.addEventListener('mouseUp', handleMouseUp);

    return () => {
      controlsRef.current?.removeEventListener('change', handleChange);
      controlsRef.current?.removeEventListener('mouseUp', handleMouseUp);
    };
  }, [onTransformEnd]);

  if (!selectedObject) return null;

  return (
    <TransformControls
      ref={controlsRef}
      object={selectedObject}
      mode={mode}
      size={1.2} // Larger for touch
      space="world"
      showX={true}
      showY={true}
      showZ={true}
    />
  );
};
