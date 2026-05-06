import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Map as MapIcon, 
  Maximize, 
  Minimize, 
  RotateCw, 
  Move, 
  Eye, 
  Camera, 
  Zap, 
  Box, 
  Layers,
  Settings,
  HelpCircle,
  Home,
  Navigation2,
  Gamepad2,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { CameraMode, NeonTheme } from '../canvas-types';
import { NodeData } from './NodeElement';

interface NavigationHUDProps {
  nodes: NodeData[];
  cameraMode: CameraMode;
  onModeChange: (mode: CameraMode) => void;
  onReset: () => void;
  onToggleFirstPerson: () => void;
  isFirstPerson: boolean;
  theme?: NeonTheme;
  onNextNode?: () => void;
  onPrevNode?: () => void;
  onFrameNode?: (id: string) => void;
}

export const NavigationHUD: React.FC<NavigationHUDProps> = ({
  nodes,
  cameraMode,
  onModeChange,
  onReset,
  onToggleFirstPerson,
  isFirstPerson,
  theme,
  onNextNode,
  onPrevNode,
  onFrameNode
}) => {
  const [showGestures, setShowGestures] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [joystickVisible, setJoystickVisible] = useState(false);
  const [showNodeList, setShowNodeList] = useState(false);
  const [nodeSearchQuery, setNodeSearchQuery] = useState('');
  
  const primaryColor = theme?.primary || '#00d2ff';
  const secondaryColor = theme?.secondary || '#ff00ff';
  
  const joystickRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joystickBaseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowGestures(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  const handleJoystickMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    const base = joystickBaseRef.current;
    if (!base) return;

    const rect = base.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const dx = touch.clientX - centerX;
    const dy = touch.clientY - centerY;
    
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxRadius = rect.width / 2;
    const clampedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    
    const nx = Math.cos(angle) * (clampedDist / maxRadius);
    const ny = Math.sin(angle) * (clampedDist / maxRadius);
    
    joystickRef.current = { x: nx, y: ny };
    
    // Dispatch movement event for FPS controller or Fly mode
    window.dispatchEvent(new CustomEvent('joystick-move', { detail: joystickRef.current }));
  };

  const handleJoystickEnd = () => {
    joystickRef.current = { x: 0, y: 0 };
    window.dispatchEvent(new CustomEvent('joystick-move', { detail: { x: 0, y: 0 } }));
  };

  const modes: { id: CameraMode; icon: any; label: string }[] = [
    { id: 'orbit', icon: RotateCw, label: 'Orbit' },
    { id: 'fly', icon: Navigation2, label: 'Fly' },
    { id: 'aerial', icon: Compass, label: 'Aerial' },
    { id: 'sideView', icon: Eye, label: 'Side' },
    { id: 'cinematic', icon: Camera, label: 'Cinema' }
  ];

  return (
    <div className="fixed inset-0 pointer-events-none z-[1000] flex flex-col justify-between p-6">
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-2"
        >
          <div className="glass-morphism px-4 py-2 rounded-full border border-neon-blue/30 flex items-center gap-3 backdrop-blur-md">
            <div className="w-2 h-2 rounded-full bg-neon-blue animate-pulse" />
            <span className="text-[10px] font-bold text-white uppercase tracking-widest leading-none">
              Universe Systems Active
            </span>
          </div>
          <div className="flex gap-2">
            <button className="pointer-events-auto p-2 glass-morphism rounded-lg border border-white/10 text-white/50 hover:text-neon-blue transition-all">
              <Home size={14} />
            </button>
            <div className="glass-morphism px-3 py-2 rounded-lg border border-white/10 text-[8px] font-bold text-white/40 uppercase tracking-tighter flex items-center gap-2 pr-4">
              <Navigation2 size={10} className="text-neon-blue" />
              Navigator <span className="text-white/20">/</span> {cameraMode.toUpperCase()}
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col items-end gap-2"
        >
          <div className="pointer-events-auto flex gap-2">
            <button 
              onClick={toggleFullscreen}
              className="p-3 glass-morphism rounded-xl border border-white/10 text-white hover:bg-white/10 transition-all shadow-[0_0_15px_rgba(255,255,255,0.05)]"
            >
              {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
            </button>
            <button className="p-3 glass-morphism rounded-xl border border-white/10 text-white hover:bg-white/10 transition-all shadow-[0_0_15px_rgba(255,255,255,0.05)]">
              <Settings size={18} />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Middle Hint Overlay */}
      <AnimatePresence>
        {showGestures && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-4 py-8 px-10 glass-morphism rounded-[2rem] border border-neon-blue/20 backdrop-blur-2xl shadow-[0_0_50px_rgba(0,210,255,0.15)]"
          >
            <div className="flex gap-10">
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full border border-neon-blue/30 flex items-center justify-center animate-bounce">
                  <Move size={24} className="text-neon-blue" />
                </div>
                <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Orbit</span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full border border-neon-pink/30 flex items-center justify-center animate-pulse">
                  <Navigation2 size={24} className="text-neon-pink" />
                </div>
                <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">Pan</span>
              </div>
            </div>
            <button 
              onClick={() => setShowGestures(false)}
              className="mt-6 px-6 py-2 bg-neon-blue/10 border border-neon-blue/30 rounded-full text-[9px] font-black text-neon-blue uppercase tracking-[0.3em] hover:bg-neon-blue/20 transition-all"
            >
              Acknowledge
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Area */}
      <div className="flex justify-between items-end">
        {/* Left Side: Joystick & Reset */}
        <div className="flex flex-col gap-6">
          {/* Virtual Joystick for Mobile or First Person */}
          <AnimatePresence>
            {(isFirstPerson || joystickVisible) && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.5, x: -50 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.5, x: -50 }}
                ref={joystickBaseRef}
                className="w-32 h-32 glass-morphism rounded-full border border-white/10 pointer-events-auto flex items-center justify-center backdrop-blur-md shadow-[0_0_30px_rgba(255,255,255,0.05)]"
                onTouchMove={handleJoystickMove}
                onTouchEnd={handleJoystickEnd}
              >
                <div className="w-12 h-12 bg-white/20 rounded-full border border-white/30 shadow-lg animate-pulse" />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                const name = `VIEW_${Math.floor(Math.random() * 1000)}`;
                window.dispatchEvent(new CustomEvent('save-bookmark', { detail: { name } }));
              }}
              className="pointer-events-auto p-4 glass-morphism rounded-[1.25rem] border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.15)] bg-space-950/40"
              title="Save Viewport Bookmark"
            >
              <Camera size={18} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onReset}
              className="pointer-events-auto p-4 glass-morphism rounded-[1.25rem] border border-neon-blue/30 text-neon-blue flex items-center justify-center shadow-[0_0_20px_rgba(0,210,255,0.15)] bg-space-950/40"
            >
              <RotateCw size={18} />
            </motion.button>
            <button 
              onClick={() => setJoystickVisible(!joystickVisible)}
              className={`pointer-events-auto p-4 glass-morphism rounded-[1.25rem] border transition-all ${joystickVisible ? 'border-neon-blue text-neon-blue' : 'border-white/10 text-white/40'}`}
            >
              <Gamepad2 size={20} />
            </button>
            <button 
              onClick={onToggleFirstPerson}
              className={`pointer-events-auto p-4 glass-morphism rounded-[1.25rem] border transition-all ${isFirstPerson ? 'border-neon-pink text-neon-pink shadow-[0_0_20px_rgba(255,0,255,0.35)]' : 'border-white/10 text-white/40'}`}
            >
              <Zap size={20} />
            </button>
          </div>
        </div>

        {/* Center: Mode Selector & Node Paging */}
        <div className="flex flex-col items-center gap-4 relative">
          <AnimatePresence>
            {showNodeList && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                className="absolute bottom-full mb-4 w-64 glass-morphism rounded-2xl border border-white/10 p-2 pointer-events-auto backdrop-blur-2xl max-h-[400px] flex flex-col overflow-hidden"
              >
                <div className="p-2 border-b border-white/5 mb-1">
                   <input 
                      type="text" 
                      placeholder="Search nodes..." 
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-neon-blue"
                      value={nodeSearchQuery}
                      onChange={(e) => setNodeSearchQuery(e.target.value)}
                   />
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                  {nodes.filter(n => n.title?.toLowerCase().includes(nodeSearchQuery.toLowerCase())).map(node => (
                    <button
                      key={`nav-node-${node.id}`}
                      onClick={() => {
                        onFrameNode?.(node.id);
                        setShowNodeList(false);
                      }}
                      className="w-full text-left p-2 hover:bg-white/5 rounded-lg transition-colors flex items-center justify-between group"
                    >
                      <span className="text-[10px] text-white/70 group-hover:text-white truncate">{node.title || node.id.split('-')[0]}</span>
                      <span className="text-[8px] text-white/20 uppercase">{node.type}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pointer-events-auto flex items-center gap-3 glass-morphism p-2 rounded-[1.5rem] border border-white/10 backdrop-blur-xl shadow-2xl bg-space-950/20">
            <button 
              onClick={onPrevNode}
              className="p-3 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-colors"
              title="Previous Node"
            >
              <ChevronLeft size={20} />
            </button>
            
            <button 
              onClick={() => setShowNodeList(!showNodeList)}
              className={`p-3 rounded-full hover:bg-white/10 transition-colors ${showNodeList ? 'text-neon-blue' : 'text-white/40'}`}
              title="Browse Nodes"
            >
              <Layers size={20} />
            </button>

            <div className="h-6 w-px bg-white/10 mx-1" />

            <div className="flex items-center gap-1">
              {modes.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => onModeChange(mode.id)}
                  className={`flex items-center gap-3 px-5 py-3 rounded-[1rem] transition-all duration-300 ${
                    cameraMode === mode.id 
                      ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/30 shadow-[0_0_15px_rgba(0,210,255,0.2)]' 
                      : 'text-white/30 hover:text-white/60 hover:bg-white/5 border border-transparent'
                  }`}
                  style={cameraMode === mode.id ? { 
                    borderColor: `${primaryColor}50`, 
                    color: primaryColor,
                    backgroundColor: `${primaryColor}15`,
                    boxShadow: `0 0 20px ${primaryColor}20`
                  } : {}}
                >
                  <mode.icon size={18} />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] hidden lg:inline">
                    {mode.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="h-6 w-px bg-white/10 mx-1" />

            <button 
              onClick={onNextNode}
              className="p-3 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-colors"
              title="Next Node"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Right Side: Quick Actions */}
        <div className="flex flex-col gap-3">
          <button className="pointer-events-auto p-4 glass-morphism rounded-[1.25rem] border border-white/10 text-white/40 hover:text-neon-blue hover:border-neon-blue/50 transition-all backdrop-blur-md">
            <Layers size={20} />
          </button>
          <button className="pointer-events-auto p-4 glass-morphism rounded-[1.25rem] border border-white/10 text-white/40 hover:text-neon-pink hover:border-neon-pink/50 transition-all backdrop-blur-md">
            <MapIcon size={20} />
          </button>
          <button className="pointer-events-auto p-4 glass-morphism rounded-[1.25rem] border border-white/10 text-white/40 hover:text-white transition-all backdrop-blur-md">
            <HelpCircle size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
