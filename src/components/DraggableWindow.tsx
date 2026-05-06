import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Minus } from 'lucide-react';

interface DraggableWindowProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  defaultPosition?: { x: number, y: number };
}

export function DraggableWindow({ title, children, onClose, defaultPosition = { x: 50, y: 50 } }: DraggableWindowProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const windowRef = useRef(null);

  return (
    <motion.div
      ref={windowRef}
      drag
      dragMomentum={false}
      dragElastic={0.1}
      initial={defaultPosition}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="absolute z-50 flex flex-col glass-morphism cyber-border shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden"
      style={{ minWidth: isMinimized ? '200px' : '360px', pointerEvents: 'auto' }}
    >
      <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/5 cursor-move hover:bg-white/10 transition-colors relative">
        <div className="absolute left-0 bottom-0 h-[2px] bg-neon-blue w-full opacity-30 shadow-[0_0_10px_rgba(0,210,255,1)]"></div>
        <span className="text-[10px] font-black tracking-[0.2em] text-neon-blue uppercase glitch-text">
          {title}
        </span>
        <div className="flex items-center gap-4">
          <button onClick={() => setIsMinimized(!isMinimized)} className="text-gray-400 hover:text-neon-blue transition-all hover:scale-110">
            <Minus size={14} />
          </button>
          <button onClick={onClose} className="text-gray-400 hover:text-neon-pink transition-all hover:scale-110">
            <X size={14} />
          </button>
        </div>
      </div>
      {!isMinimized && (
        <div className="p-5 max-h-[65vh] overflow-y-auto custom-scrollbar shimmer-bg">
          <div className="scanline"></div>
          {children}
        </div>
      )}
    </motion.div>
  );
}
