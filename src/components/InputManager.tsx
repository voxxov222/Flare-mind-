import React, { createContext, useContext, useRef, useEffect, useState } from 'react';
import { useGesture } from '@use-gesture/react';
import * as THREE from 'three';

interface InputState {
  isDragging: boolean;
  isPinching: boolean;
  lastGesture: string | null;
  delta: { x: number; y: number };
  pinchDelta: number;
  longPressPos: { x: number; y: number } | null;
  keyboard: Record<string, boolean>;
}

const InputContext = createContext<{
  state: InputState;
  registerMode: (mode: string) => void;
} | null>(null);

export const InputProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<InputState>({
    isDragging: false,
    isPinching: false,
    lastGesture: null,
    delta: { x: 0, y: 0 },
    pinchDelta: 0,
    longPressPos: null,
    keyboard: {},
  });

  const keyboardRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keyboardRef.current[e.code] = true;
      setState(prev => ({ ...prev, keyboard: { ...keyboardRef.current } }));
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keyboardRef.current[e.code] = false;
      setState(prev => ({ ...prev, keyboard: { ...keyboardRef.current } }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const bind = useGesture(
    {
      onDrag: ({ delta: [dx, dy], dragging, memo = state.delta }) => {
        setState(prev => ({ ...prev, isDragging: dragging, delta: { x: dx, y: dy }, lastGesture: 'drag' }));
        return memo;
      },
      onPinch: ({ delta: [d], pinching }) => {
        setState(prev => ({ ...prev, isPinching: pinching, pinchDelta: d, lastGesture: 'pinch' }));
      },
      onMove: ({ delta: [dx, dy] }) => {
        setState(prev => ({ ...prev, delta: { x: dx, y: dy } }));
      },
    },
    {
      drag: { filterTaps: true, threshold: 10 },
    }
  );

  return (
    <InputContext.Provider value={{ state, registerMode: () => {} }}>
      <div {...(bind() as any)} style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, touchAction: 'none' }}>
        {children}
      </div>
    </InputContext.Provider>
  );
};

export const useInput = () => {
  const context = useContext(InputContext);
  if (!context) throw new Error('useInput must be used within InputProvider');
  return context.state;
};
