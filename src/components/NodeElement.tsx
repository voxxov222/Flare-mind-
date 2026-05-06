import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ZimEditorModal } from './ZimEditorModal';
import { MatrixBackground } from './MatrixBackground';
import { PlayCanvasNodeContent } from './PlayCanvasNodeContent';
import { GameNodeContent } from './GameNodeContent';
import { SearchNodeContent } from './SearchNodeContent';
import { PollinationsNodeContent } from './PollinationsNodeContent';
import { ObsidianNodeContent } from './ObsidianNodeContent';
import { OpenGridWorksNodeContent } from './OpenGridWorksNodeContent';
import { Globe, Search, Minimize2, Maximize2, X, ExternalLink, RefreshCw, Code, Play, Pause, Square, RotateCw, Vibrate, Activity, ArrowUpCircle, ArrowDownCircle, Link2, Settings2, Layout, Sparkles, Zap, Brain, Cpu, AlertTriangle } from 'lucide-react';
import { WidgetType, DashboardWidget, NeonTheme } from '../canvas-types';
import * as Widgets from './Widgets';
import * as MoreWidgets from './MoreWidgets';
import * as AdvancedWidgets from './AdvancedWidgets';
import * as DataViz from './DataVizWidgets';
import { generateZimCode, generateReasoningChain } from '../services/geminiService';

import { JarvisOrb } from './JarvisOrb';

export type NodeType = 'core' | 'image' | 'video' | 'gif' | 'code' | 'text' | '3d' | 'search' | 'webpage' | 'embed' | 'zim' | 'widget' | 'pollinations' | 'game' | 'playcanvas' | 'jarvis' | 'obsidian' | 'opengridworks';

export type MotionType = 'none' | 'orbit' | 'random' | 'zigzag' | 'pop' | 'bounce' | 'slow_trail' | 'figure_eight' | 'pendulum' | 'spiral' | 'heartbeat' | 'wave' | 'breathe' | 'flicker' | 'glitch' | 'orbit_elliptical' | 'spring' | 'orbit_figure_eight' | 'chase' | 'flee' | 'wander' | 'pulse_wave' | 'spin_cycle' | 'orbit_eccentric' | 'gravity_well' | 'magnetic' | 'repel' | 'orbit_wobble' | 'tornado' | 'float_away' | 'sink' | 'teleport';

export interface NodeData {
  id: string;
  type: NodeType;
  title: string;
  content?: string;
  url?: string;
  x: number;
  y: number;
  z?: number;
  scale?: number;
  rotationX?: number;
  rotationY?: number;
  rotationZ?: number;
  animation?: 'none' | 'spin' | 'shake' | 'wobble' | 'pulse' | 'float' | 'orbit' | 'dance' | 'jiggle' | 'bounce' | 'rocket' | 'explode' | 'blackhole' | 'random';
  animationState?: 'playing' | 'paused' | 'stopped';
  widgetType?: WidgetType;
  shape?: 'sphere' | 'box' | 'cylinder' | 'torus' | 'cone' | 'hexagon' | 'pyramid' | 'diamond' | 'plane';
  color?: string;
  motionType?: MotionType;
  isGlow?: boolean;
  glowIntensity?: number;
  isFrozen?: boolean;
  motionTargetId?: string;
  motionSpeed?: number;
  motionDirection?: 1 | -1;
  trail?: { x: number; y: number; z?: number }[];
  opacity?: number;
  velocity?: { x: number; y: number; z?: number };
  width?: number;
  height?: number;
  isLocked?: boolean;
  loopType?: 'none' | 'pingpong' | 'repeat' | 'oscillate';
  gamingEffect?: 'none' | 'neon_pulse' | 'glitch_static' | 'particle_trail' | 'hologram_flicker';
  defaultOpen?: boolean;
  isFrameVisible?: boolean;
  // Advanced Action Settings
  triggerDelay?: number;
  webhookUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  embedHtml?: string;
  allowCopyCode?: boolean;
}

interface NodeElementProps {
  node: NodeData;
  nodes: NodeData[];
  isSelected: boolean;
  isConnectingTarget?: boolean;
  isMatch?: boolean;
  disableDrag?: boolean;
  onSelect: (id: string) => void;
  onDragEnd: (id: string, x: number, y: number) => void;
  onConnectStart: (id: string, e: React.MouseEvent) => void;
  onCreateAndLink?: (sourceId: string, newNode: Partial<NodeData>) => void;
  onLinkExisting?: (sourceId: string, targetId: string) => void;
  onDelete?: (id: string) => void;
  onUpdateNode?: (id: string, data: Partial<NodeData>) => void;
  onFollow?: (id: string | null) => void;
  isFollowing?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  is3D?: boolean;
  theme?: NeonTheme;
}

export function NodeElement({ 
  node, 
  nodes, 
  isSelected, 
  isConnectingTarget, 
  isMatch, 
  disableDrag, 
  onSelect, 
  onDragEnd, 
  onConnectStart, 
  onCreateAndLink, 
  onLinkExisting, 
  onDelete, 
  onUpdateNode, 
  onFollow,
  isFollowing,
  onMouseEnter, 
  onMouseLeave,
  is3D = false,
  theme
}: NodeElementProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [useProxy, setUseProxy] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [menuTab, setMenuTab] = useState<'main' | 'animate' | 'transform' | 'actions'>('main');
  const [lastPinchDist, setLastPinchDist] = useState<number | null>(null);
  const [isZimModalOpen, setIsZimModalOpen] = useState(node.defaultOpen || false);
  const [isEditingZim, setIsEditingZim] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isGeneratingZim, setIsGeneratingZim] = useState(false);
  const [zimCode, setZimCode] = useState(node.content || '');
  const [reasoningSteps, setReasoningSteps] = useState<string[]>([]);
  const [currentReasoningIndex, setCurrentReasoningIndex] = useState(-1);
  const [isReasoning, setIsReasoning] = useState(false);

  // Mock data for visualizations
  const mockLineData = [
    { name: '00:00', value: 400 }, { name: '04:00', value: 300 },
    { name: '08:00', value: 600 }, { name: '12:00', value: 800 },
    { name: '16:00', value: 500 }, { name: '20:00', value: 900 }
  ];
  const mockRadarData = [
    { subject: 'CPU', A: 120, B: 110, fullMark: 150 },
    { subject: 'RAM', A: 98, B: 130, fullMark: 150 },
    { subject: 'NET', A: 86, B: 130, fullMark: 150 },
    { subject: 'GPU', A: 99, B: 100, fullMark: 150 },
    { subject: 'IO', A: 85, B: 90, fullMark: 150 },
  ];

  React.useEffect(() => {
    if (node.defaultOpen) {
      setIsZimModalOpen(true);
      onUpdateNode?.(node.id, { defaultOpen: false });
    }
  }, [node.defaultOpen, node.id, onUpdateNode]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.stopPropagation();
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setLastPinchDist(dist);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastPinchDist !== null) {
      e.stopPropagation();
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = dist - lastPinchDist;
      setLastPinchDist(dist);
      
      if (onUpdateNode) {
        const newScale = Math.min(Math.max((node.scale || 1) + delta * 0.01, 0.2), 5);
        onUpdateNode(node.id, { scale: newScale });
      }
    }
  };

  const handleTouchEnd = () => {
    setLastPinchDist(null);
  };

  const handleDragEnd = (e: any, info: any) => {
    if (disableDrag) return;
    onDragEnd(node.id, node.x + info.offset.x, node.y + info.offset.y);
  };

  const handleResizeDrag = (e: any, info: any, corner: string) => {
    e.stopPropagation();
    if (!onUpdateNode) return;
    
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(5);
    }
    
    const deltaX = info.delta.x;
    const deltaY = info.delta.y;
    
    let newWidth = node.width || 200;
    let newHeight = node.height || 200;
    
    if (corner === 'br') {
        newWidth += deltaX;
        newHeight += deltaY;
    } else if (corner === 'tr') {
        newWidth += deltaX;
        newHeight -= deltaY;
    } else if (corner === 'bl') {
        newWidth -= deltaX;
        newHeight += deltaY;
    } else if (corner === 'tl') {
        newWidth -= deltaX;
        newHeight -= deltaY;
    }
    
    onUpdateNode(node.id, { 
        width: Math.max(newWidth, 100), 
        height: typeof node.height === 'number' ? Math.max(newHeight, 100) : undefined 
    });
  };

  const handleRotateDrag = (e: any, info: any) => {
    e.stopPropagation();
    if (!onUpdateNode) return;
    
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(5);
    }
    
    const delta = info.delta.x;
    const newRotation = (node.rotationZ || 0) + delta;
    onUpdateNode(node.id, { rotationZ: newRotation });
  };

  const handleTiltDrag = (e: any, info: any) => {
    e.stopPropagation();
    if (!onUpdateNode) return;
    
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(5);
    }
    
    const deltaX = info.delta.x;
    const deltaY = info.delta.y;
    const newRotationY = (node.rotationY || 0) + deltaX;
    const newRotationX = (node.rotationX || 0) - deltaY;
    onUpdateNode(node.id, { rotationY: newRotationY, rotationX: newRotationX });
  };

  const handleDeepReason = async () => {
    setIsReasoning(true);
    setCurrentReasoningIndex(0);
    setReasoningSteps(['Initializing Neural Link...', 'Mapping semantic clusters...', 'Accessing knowledge matrix...']);
    onUpdateNode?.(node.id, { animationState: 'playing', gamingEffect: 'neon_pulse' });
    
    try {
      const data = await generateReasoningChain(node.title, node.content || '');
      setReasoningSteps(data.steps);
      
      // Animate through steps
      for (let i = 0; i < data.steps.length; i++) {
        setCurrentReasoningIndex(i);
        await new Promise(r => setTimeout(r, 2500));
      }
    } catch (e) {
      console.error(e);
      setReasoningSteps(['Reasoning sequence failed.']);
    } finally {
      setIsReasoning(false);
      setCurrentReasoningIndex(-1);
      onUpdateNode?.(node.id, { animationState: 'paused', gamingEffect: 'none' });
      setTimeout(() => setReasoningSteps([]), 5000);
    }
  };

  const formatUrl = (url?: string) => {
    if (!url) return '';
    
    // If it looks like a search query (has spaces or no dots), route to Google Search
    // The igu=1 parameter allows Google Search to be embedded in an iframe
    if (!url.includes('.') || url.includes(' ')) {
      return `https://www.google.com/search?igu=1&q=${encodeURIComponent(url)}`;
    }
    
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  };

  const renderContent = () => {
    let content: React.ReactNode;

    switch (node.type) {
      case 'obsidian':
        content = (
          <div className={`p-0 w-[400px] h-[500px] ${isSelected ? 'selected-node ring-2 ring-emerald-500' : ''} ${is3D ? 'pointer-events-none' : 'pointer-events-auto'}`}>
            <ObsidianNodeContent />
          </div>
        );
        break;
      case 'opengridworks':
        content = (
          <div className={`p-0 w-[800px] h-[600px] ${isSelected ? 'selected-node ring-2 ring-emerald-500' : ''} ${is3D ? 'pointer-events-none' : 'pointer-events-auto'}`}>
            <OpenGridWorksNodeContent />
          </div>
        );
        break;
      case 'jarvis':
        content = (
          <div className={`p-4 glass-morphism rounded-full w-48 h-48 flex items-center justify-center relative group transition-all duration-700 ${isSelected ? 'ring-4 ring-emerald-500 shadow-[0_0_50px_rgba(16,185,129,0.5)]' : ''} ${is3D ? 'pointer-events-none' : 'pointer-events-auto'}`}>
            <div className="absolute inset-0 rounded-full border-4 border-dashed border-emerald-500/20 animate-spin-slow" />
            <div className="absolute inset-4 rounded-full border-2 border-emerald-500/10 animate-reverse-spin" />
            <div className="relative z-10 flex flex-col items-center">
              <Brain size={48} className={`text-emerald-400 mb-2 ${node.animationState === 'playing' ? 'animate-pulse' : ''}`} />
              <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em]">{node.title}</div>
            </div>
          </div>
        );
        break;
      case 'core':
        content = (
          <div className={`w-32 h-32 rounded-lg glass-morphism cyber-border p-1 shadow-[0_0_50px_rgba(0,210,255,0.4)] transition-all duration-700 hover:scale-110 group ${isSelected ? 'selected-node ring-2 ring-neon-blue' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="w-full h-full rounded-lg bg-space-900/50 flex flex-col items-center justify-center overflow-hidden shimmer-bg relative">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-neon-blue to-transparent filter blur-[2px] opacity-50"></div>
              <Cpu className="text-neon-blue mb-1 opacity-50 group-hover:opacity-100 transition-opacity" size={24} />
              <span className="text-[10px] font-black tracking-[0.2em] text-neon-blue uppercase text-center px-1 drop-shadow-[0_0_5px_rgba(0,210,255,0.8)] glitch-text">{node.title}</span>
            </div>
          </div>
        );
        break;
      case 'image':
        content = (
          <div className={`p-3 glass-morphism cyber-border rounded-lg w-full h-full transition-all hover:border-neon-blue/50 group ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="relative overflow-hidden rounded-md mb-2">
              {node.url ? (
                <img alt={node.title} className="w-full aspect-video object-cover pointer-events-none group-hover:scale-110 transition-transform duration-700" src={node.url} referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full aspect-video bg-white/5 flex items-center justify-center text-gray-500 text-xs">No Image</div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-space-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                <span className="text-[8px] text-white font-black uppercase tracking-widest">Preview</span>
              </div>
            </div>
            <p className="text-[9px] text-gray-400 font-bold px-1 uppercase tracking-wider truncate border-l-2 border-neon-blue/30 pl-2">{node.title}</p>
          </div>
        );
        break;
      case 'video':
        content = (
          <div className={`p-2 w-56 shadow-lg transition-all hover:border-neon-purple ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="relative pointer-events-none">
              {node.url ? (
                <img alt={node.title} className="rounded-lg w-full aspect-video object-cover" src={node.url} referrerPolicy="no-referrer" />
              ) : (
                <div className="rounded-lg w-full aspect-video bg-white/5 flex items-center justify-center text-gray-500 text-xs">No Video</div>
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
                  <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-white border-b-[6px] border-b-transparent ml-1"></div>
                </div>
              </div>
            </div>
            <div className="mt-2 px-1 pointer-events-none">
              <p className="text-[10px] text-white font-bold truncate">{node.title}</p>
              <p className="text-[8px] text-gray-500">YouTube</p>
            </div>
          </div>
        );
        break;
      case 'gif':
        content = (
          <div className={`w-40 h-40 p-1 flex items-center justify-center text-center border-dashed border-neon-pink/50 transition-all ${isSelected ? 'selected-node' : ''} overflow-hidden relative ${is3D ? 'pointer-events-none' : ''}`}>
            {node.url ? (
              <img alt={node.title} className="w-full h-full object-cover rounded-full pointer-events-none" src={node.url} referrerPolicy="no-referrer" />
            ) : (
              <div className="space-y-1 pointer-events-none">
                <div className="text-neon-pink text-xl font-bold">GIF</div>
                <p className="text-[9px] leading-tight text-gray-300 px-2">{node.title}</p>
              </div>
            )}
          </div>
        );
        break;
      case 'code':
        content = (
          <div className={`w-40 h-auto min-h-[8rem] flex flex-col p-3 border-l-4 border-l-neon-blue transition-all ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="flex gap-1 mb-2 pointer-events-none">
              <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
              <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
              <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
            </div>
            <p className="text-[10px] font-mono text-neon-blue leading-relaxed pointer-events-none whitespace-pre-wrap break-words">
              {node.content || '// No code provided'}
            </p>
          </div>
        );
        break;
      case '3d':
        content = (
          <div className={`p-2 w-48 shadow-lg transition-all hover:border-emerald-400 ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="rounded-lg w-full aspect-square bg-space-800 border border-white/10 mb-2 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-emerald-400 font-bold text-xs bg-space-900/80 px-2 py-1 rounded">3D Data Node</span>
              </div>
            </div>
            <p className="text-[10px] text-gray-400 font-medium px-1 truncate">{node.title}</p>
          </div>
        );
        break;
      case 'search':
        content = (
          <div className={`p-3 w-64 ${isMinimized ? 'h-auto' : 'h-72'} shadow-lg transition-all hover:border-neon-blue flex flex-col ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 pointer-events-none">
                <Search size={16} className="text-neon-blue" />
                <h3 className="text-sm font-bold text-white truncate">{node.title || 'Search Node'}</h3>
              </div>
              <div className="flex items-center gap-1">
                <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="text-gray-400 hover:text-white p-1 pointer-events-auto">
                  {isMinimized ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
                </button>
                <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onDelete?.(node.id); }} className="text-gray-400 hover:text-red-500 p-1 pointer-events-auto">
                  <X size={12} />
                </button>
              </div>
            </div>
            {!isMinimized && (
              <div className="pointer-events-auto">
                <SearchNodeContent node={node} nodes={nodes} onCreateAndLink={onCreateAndLink} onLinkExisting={onLinkExisting} />
              </div>
            )}
          </div>
        );
        break;
      case 'pollinations':
        content = (
          <div className={`p-3 w-64 ${isMinimized ? 'h-auto' : 'h-80'} shadow-lg transition-all hover:border-neon-blue flex flex-col ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 pointer-events-none">
                <Zap size={16} className="text-neon-blue" />
                <h3 className="text-sm font-bold text-white truncate">{node.title || 'Pollinations AI'}</h3>
              </div>
              <div className="flex items-center gap-1">
                <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="text-gray-400 hover:text-white p-1 pointer-events-auto">
                  {isMinimized ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
                </button>
                <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onDelete?.(node.id); }} className="text-gray-400 hover:text-red-500 p-1 pointer-events-auto">
                  <X size={12} />
                </button>
              </div>
            </div>
            {!isMinimized && (
              <div className="pointer-events-auto">
                <PollinationsNodeContent node={node} onUpdateNode={onUpdateNode} />
              </div>
            )}
          </div>
        );
        break;
      case 'widget':
        if (node.widgetType?.startsWith('DATA_VIZ_')) {
          content = (
            <div 
              className={`p-3 w-full h-full glass-morphism rounded-xl border border-white/10 hover:border-neon-blue transition-all cursor-pointer group flex flex-col ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}
              onClick={() => setIsExpanded(true)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-neon-blue" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">{node.title}</span>
                </div>
                <Maximize2 size={12} className="text-gray-500 group-hover:text-neon-blue transition-colors" />
              </div>
              <div className="flex-1 min-h-0 pointer-events-none">
                {node.widgetType === 'DATA_VIZ_LINE' && <DataViz.NeonLineChart data={mockLineData} color={theme?.primary} />}
                {node.widgetType === 'DATA_VIZ_BAR' && <DataViz.NeonBarChart data={mockLineData} color={theme?.secondary} />}
                {node.widgetType === 'DATA_VIZ_AREA' && <DataViz.NeonAreaChart data={mockLineData} color={theme?.accent} />}
                {node.widgetType === 'DATA_VIZ_RADAR' && <DataViz.NeonRadarChart data={mockRadarData} color={theme?.primary} />}
              </div>
              <div className="mt-2 flex justify-between items-center text-[8px] text-gray-500 font-mono tracking-widest uppercase">
                <span>Real-time Stream</span>
                <span className="text-emerald-400">Active</span>
              </div>
            </div>
          );
          break;
        }
        // ... existing widget rendering
      case 'webpage': {
        const formattedUrl = formatUrl(node.url);
        const iframeSrc = useProxy && formattedUrl ? `https://corsproxy.io/?${encodeURIComponent(formattedUrl)}` : formattedUrl;
        
        content = (
          <div className={`p-2 w-80 ${isMinimized ? 'h-auto' : 'h-64'} shadow-lg transition-all hover:border-neon-blue flex flex-col ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-2 pointer-events-none">
                <Globe size={12} className="text-neon-blue" />
                <h3 className="text-xs font-bold text-white truncate">{node.title || formattedUrl}</h3>
              </div>
              <div className="flex items-center gap-1">
                {formattedUrl && (
                  <>
                    <button 
                      onPointerDownCapture={(e) => e.stopPropagation()} 
                      onClick={(e) => { e.stopPropagation(); setUseProxy(!useProxy); }} 
                      className={`p-1 pointer-events-auto transition-colors ${useProxy ? 'text-emerald-400 hover:text-emerald-300' : 'text-gray-400 hover:text-emerald-400'}`} 
                      title={useProxy ? "Disable Proxy" : "Try Proxy (if blocked)"}
                    >
                      <RefreshCw size={12} />
                    </button>
                    <a href={formattedUrl} target="_blank" rel="noopener noreferrer" onPointerDownCapture={(e) => e.stopPropagation()} className="text-gray-400 hover:text-neon-blue p-1 pointer-events-auto" title="Open in new tab">
                      <ExternalLink size={12} />
                    </a>
                  </>
                )}
                <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="text-gray-400 hover:text-white p-1 pointer-events-auto" title={isMinimized ? "Maximize" : "Minimize"}>
                  {isMinimized ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
                </button>
                <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onDelete?.(node.id); }} className="text-gray-400 hover:text-red-500 p-1 pointer-events-auto" title="Close">
                  <X size={12} />
                </button>
              </div>
            </div>
            {!isMinimized && (
              <div className="flex-1 bg-space-900 rounded border border-white/10 overflow-hidden relative pointer-events-auto group" onPointerDownCapture={(e) => e.stopPropagation()} onWheelCapture={(e) => e.stopPropagation()}>
                {formattedUrl ? (
                  <>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 text-xs p-4 text-center opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none z-0">
                      <Globe size={24} className="mb-2 opacity-50" />
                      <p>If the website refuses to connect, it may block embedding.</p>
                      <p className="mt-1">Click the <RefreshCw size={10} className="inline" /> icon to try a proxy, or <ExternalLink size={10} className="inline" /> to open in a new tab.</p>
                    </div>
                    <iframe 
                      key={iframeSrc}
                      src={iframeSrc} 
                      title={node.title}
                      className="w-full h-full border-0 relative z-10 bg-white/5"
                      sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                    />
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-xs">No URL provided</div>
                )}
              </div>
            )}
          </div>
        );
        break;
      }
      case 'embed': {
        const embedSrcDoc = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      body { 
        margin: 0; 
        padding: 0; 
        width: 100vw; 
        height: 100vh; 
        display: flex; 
        justify-content: center; 
        align-items: center; 
        overflow: hidden;
        color: white;
        font-family: system-ui, sans-serif;
      }
      body > iframe { 
        width: 100% !important; 
        height: 100% !important; 
        border: none !important; 
        }
    </style>
  </head>
  <body>
    ${node.content || ''}
  </body>
</html>`;

        content = (
          <div className={`p-2 w-80 ${isMinimized ? 'h-auto' : 'h-64'} shadow-lg transition-all hover:border-neon-blue flex flex-col ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-2 pointer-events-none">
                <Code size={12} className="text-neon-blue" />
                <h3 className="text-xs font-bold text-white truncate">{node.title || 'Embed'}</h3>
              </div>
              <div className="flex items-center gap-1">
                <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="text-gray-400 hover:text-white p-1 pointer-events-auto" title={isMinimized ? "Maximize" : "Minimize"}>
                  {isMinimized ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
                </button>
                <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onDelete?.(node.id); }} className="text-gray-400 hover:text-red-500 p-1 pointer-events-auto" title="Close">
                  <X size={12} />
                </button>
              </div>
            </div>
            {!isMinimized && (
              <div className="flex-1 bg-space-900 rounded border border-white/10 overflow-hidden relative pointer-events-auto" onPointerDownCapture={(e) => e.stopPropagation()} onWheelCapture={(e) => e.stopPropagation()}>
                {node.content ? (
                  <iframe 
                    srcDoc={embedSrcDoc}
                    title={node.title || 'Embed'}
                    className="w-full h-full border-0 bg-transparent"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-xs">No embed code provided</div>
                )}
              </div>
            )}
          </div>
        );
        break;
      }
      case 'zim': {
        const zimSrcDoc = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      body { margin: 0; padding: 0; width: 100vw; height: 100vh; overflow: hidden; background: transparent; }
    </style>
    <script src="https://zimjs.org/cdn/nft/016/zim_three.js"></script>
    <script type="module">
      import "https://zimjs.org/cdn/019/zim";
      
      // ZIM Frame initialization
      // We use FIT to make it responsive within the iframe
      const frame = new Frame(FIT, 1024, 768, "transparent", "transparent");
      frame.on("ready", () => {
        const stage = frame.stage;
        const stageW = frame.width;
        const stageH = frame.height;
        
        // Provide shorthands as local variables for the injected code
        const S = stage;
        const W = stageW;
        const H = stageH;
        const F = frame;
        
        // Also provide them globally just in case
        window.S = stage;
        window.W = stageW;
        window.H = stageH;
        window.F = frame;
        
        try {
          // The user's code is injected directly here
          ${node.content || 'new Circle(100, "purple").center().drag();'}
          
          stage.update();
        } catch (e) {
          console.error("ZIM Error:", e);
          const label = new Label("ZIM Error: " + e.message, 20, "Arial", "red");
          label.center();
          stage.update();
        }
      });
    </script>
  </head>
  <body>
  </body>
</html>`;

        content = (
          <div className={`${node.isFrameVisible === false ? '' : 'p-2 w-80'} ${isMinimized ? 'h-auto' : 'h-64'} ${node.isFrameVisible === false ? '' : 'shadow-lg transition-all hover:border-neon-pink flex flex-col'} ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            {node.isFrameVisible !== false && (
              <div className="flex items-center justify-between mb-2 px-1">
                <div className="flex items-center gap-2 pointer-events-none">
                  <Activity size={12} className="text-neon-pink" />
                  <h3 className="text-xs font-bold text-white truncate">{node.title || 'ZIM Interactive'}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { 
                    e.stopPropagation(); 
                    setIsGeneratingZim(true);
                    generateZimCode(`Suggest ZIMjs code for: ${node.title}`).then(code => {
                        onUpdateNode?.(node.id, { content: code });
                        setIsGeneratingZim(false);
                    }).catch(e => {
                        console.error("AI Suggestion failed:", e);
                        setIsGeneratingZim(false);
                    });
                  }} className="text-gray-400 hover:text-neon-pink p-1 pointer-events-auto" title="AI Suggestion">
                    {isGeneratingZim ? <RefreshCw size={12} className="animate-spin" /> : <Sparkles size={12} />}
                  </button>
                  <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setIsZimModalOpen(true); }} className="text-gray-400 hover:text-white p-1 pointer-events-auto" title="Edit Code">
                    <Code size={12} />
                  </button>
                  <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="text-gray-400 hover:text-white p-1 pointer-events-auto" title={isMinimized ? "Maximize" : "Minimize"}>
                    {isMinimized ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
                  </button>
                  <button onPointerDownCapture={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onDelete?.(node.id); }} className="text-gray-400 hover:text-red-500 p-1 pointer-events-auto" title="Close">
                    <X size={12} />
                  </button>
                </div>
              </div>
            )}
            {!isMinimized && (
              <div className={`flex-1 ${node.isFrameVisible === false ? '' : 'bg-space-900/50 rounded border border-white/10'} overflow-hidden relative pointer-events-auto flex flex-col`} onPointerDownCapture={(e) => e.stopPropagation()} onWheelCapture={(e) => e.stopPropagation()}>
                  <MatrixBackground />
                  <iframe 
                    srcDoc={zimSrcDoc}
                    title={node.title || 'ZIM'}
                    className="w-full h-full border-0 bg-transparent absolute inset-0"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  />
              </div>
            )}
          </div>
        );
        break;
      }
      case 'game':
        content = (
          <div className={`p-0 w-80 h-80 shadow-2xl transition-all ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <GameNodeContent node={node} onUpdateNode={onUpdateNode} />
          </div>
        );
        break;
      case 'playcanvas':
        content = (
          <div className={`p-0 w-80 h-80 shadow-2xl transition-all ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <PlayCanvasNodeContent node={node} onUpdateNode={onUpdateNode} />
          </div>
        );
        break;
      case 'jarvis':
        content = (
          <div className={`w-32 h-32 rounded-full border-2 border-neon-blue p-1 shadow-[0_0_30px_rgba(0,210,255,0.3)] transition-all hover:scale-110 ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="w-full h-full rounded-full bg-space-950 flex flex-col items-center justify-center overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,210,255,0.2)_0%,transparent_70%)] animate-pulse"></div>
              <Activity size={32} className="text-neon-blue mb-1 animate-pulse" />
              <span className="text-[10px] font-bold tracking-widest text-neon-blue uppercase text-center px-2 z-10">{node.title || 'JARVIS'}</span>
            </div>
          </div>
        );
        break;
      case 'text':
        content = (
          <div className={`p-4 glass-morphism cyber-border w-full h-full min-h-[100px] transition-all hover:border-neon-blue group relative overflow-hidden ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <div className="absolute inset-0 z-0 opacity-20 pointer-events-none overflow-hidden rounded-lg">
              {node.embedHtml && (
                <div 
                  dangerouslySetInnerHTML={{ __html: node.embedHtml }} 
                  className="w-full h-full scale-150 origin-center"
                />
              )}
            </div>
            <div className="scanline"></div>
            <div className="flex items-center gap-2 mb-3 border-b border-white/5 pb-2">
              <div className="w-2 h-2 rounded-full bg-neon-blue animate-pulse"></div>
              <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em] truncate">{node.title || 'Data Node'}</h3>
            </div>
            <div className="text-[11px] text-gray-400 leading-relaxed font-medium shimmer-bg p-2 rounded border border-white/5 italic">
              {node.content || 'Decrypting neural pathways...'}
            </div>
            <div className="absolute bottom-1 right-2 opacity-50 group-hover:opacity-100 transition-opacity flex items-center gap-2">
              {node.ctaText && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (node.ctaUrl) window.open(node.ctaUrl, '_blank');
                  }}
                  className="px-2 py-0.5 bg-neon-blue/20 hover:bg-neon-blue/40 text-neon-blue text-[8px] font-black uppercase rounded border border-neon-blue/30"
                >
                  {node.ctaText}
                </button>
              )}
              {node.allowCopyCode && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(JSON.stringify(node, null, 2));
                    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10);
                  }}
                  className="p-1 hover:bg-white/10 rounded text-neon-purple"
                  title="Copy Node Data"
                >
                  <Code size={10} />
                </button>
              )}
              <Activity size={10} className="text-neon-blue" />
            </div>
          </div>
        );
        break;
      case 'widget':
        const widgetData: DashboardWidget = {
          id: node.id,
          type: node.widgetType || 'METRIC',
          title: node.title,
          sourceUrl: node.url,
          refreshRate: 1000,
        };
        content = (
          <div className={`w-full h-full bg-space-900/80 border border-white/10 rounded-xl overflow-hidden ${is3D ? 'pointer-events-none' : 'pointer-events-auto'}`}>
            <div className="bg-white/5 px-3 py-1.5 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2">
                <Layout size={12} className="text-neon-blue" />
                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">{node.title}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[8px] text-gray-500 font-mono">ACTIVE</span>
              </div>
            </div>
            <div className={`flex-1 h-[calc(100%-28px)] relative ${is3D ? 'pointer-events-auto' : ''}`}>
              {(() => {
                const type = node.widgetType || 'METRIC';
                const componentName = type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('') + 'Widget';
                
                // Try to find the component in all available widget modules
                const WidgetComponent = 
                  (Widgets as any)[componentName] || 
                  (MoreWidgets as any)[componentName] || 
                  (AdvancedWidgets as any)[componentName] || 
                  (DataViz as any)[componentName];
                
                if (WidgetComponent) {
                  return <WidgetComponent widget={widgetData} />;
                }

                // Fallback for known generic types that might not follow the convention
                if (type === 'EMBED' && (Widgets as any).EmbedWidget) {
                   const Embed = (Widgets as any).EmbedWidget;
                   return <Embed widget={widgetData} />;
                }
                if (type === 'VIDEO' && (Widgets as any).VideoWidget) {
                   const Video = (Widgets as any).VideoWidget;
                   return <Video widget={widgetData} />;
                }
                
                return (
                  <div className="p-4 h-full flex flex-col items-center justify-center text-center space-y-2 bg-red-900/10 border border-red-500/20 m-2 rounded-lg">
                    <AlertTriangle className="text-red-500" size={24} />
                    <div className="text-[10px] font-bold text-red-500 font-mono uppercase">Resolution Error</div>
                    <div className="text-[10px] text-white/70 italic">Component: {componentName}</div>
                    <div className="text-[8px] text-gray-500 font-mono bg-black/40 p-1 rounded">TYPE: {type}</div>
                  </div>
                );
              })()}
            </div>
          </div>
        );
        break;
      default:
        content = (
          <div className={`p-4 w-48 shadow-lg transition-all hover:border-white/30 ${isSelected ? 'selected-node' : ''} ${is3D ? 'pointer-events-none' : ''}`}>
            <h3 className="text-sm font-bold text-white mb-2 truncate">{node.title}</h3>
            <p className="text-[10px] text-gray-400 line-clamp-4">{node.content}</p>
          </div>
        );
        break;
    }

    return content;
  };

  const getAnimationProps = () => {
    const baseAnimate: any = { 
      x: node.x, 
      y: node.y, 
      z: node.z || 0,
      scale: node.scale || 1,
      opacity: node.opacity ?? 1,
      rotateX: node.rotationX || 0,
      rotateY: node.rotationY || 0,
      rotateZ: node.rotationZ || 0,
    };

    if (node.animationState === 'playing') {
      switch (node.animation) {
        case 'spin':
          baseAnimate.rotateY = [node.rotationY || 0, (node.rotationY || 0) + 360];
          break;
        case 'shake':
          baseAnimate.x = [node.x, node.x - 10, node.x + 10, node.x - 10, node.x + 10, node.x];
          break;
        case 'wobble':
          baseAnimate.rotateZ = [node.rotationZ || 0, (node.rotationZ || 0) - 15, (node.rotationZ || 0) + 15, (node.rotationZ || 0) - 15, (node.rotationZ || 0) + 15, node.rotationZ || 0];
          break;
        case 'pulse':
          baseAnimate.scale = [node.scale || 1, (node.scale || 1) * 1.1, node.scale || 1];
          break;
        case 'float':
          baseAnimate.y = [node.y, node.y - 20, node.y];
          break;
      }
    }
    return baseAnimate;
  };

  const getTransitionProps = () => {
    if (node.animationState === 'playing' && node.animation && node.animation !== 'none') {
      return {
        duration: node.animation === 'spin' ? 2 : 1,
        repeat: Infinity,
        ease: "easeInOut" as any
      };
    }
    return { type: "spring", stiffness: 300, damping: 30 } as any;
  };

  return (
    <motion.div
      drag={!is3D && !disableDrag}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      onMouseEnter={(e) => {
        setIsHovered(true);
        onMouseEnter?.();
      }}
      onMouseLeave={(e) => {
        setIsHovered(false);
        onMouseLeave?.();
      }}
      onPointerDown={(e) => {
        if (is3D) return; // Let 3D scene handle selection and dragging
        e.stopPropagation();
        onSelect(node.id);
        setShowMenu(true);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (node.type === 'zim') {
          setIsZimModalOpen(true);
        }
      }}
      initial={disableDrag ? {} : { x: node.x, y: node.y, z: node.z || 0, scale: node.scale || 1, opacity: node.opacity ?? 1, rotateX: node.rotationX || 0, rotateY: node.rotationY || 0, rotateZ: node.rotationZ || 0 }}
      animate={disableDrag ? {} : getAnimationProps()}
      transition={getTransitionProps()}
      className={`absolute cursor-grab active:cursor-grabbing ${is3D ? 'pointer-events-none' : 'pointer-events-auto'} 
        ${isSelected ? 'ring-2 ring-neon-blue rounded-xl shadow-[0_0_20px_rgba(0,210,255,0.4)]' : ''} 
        ${isConnectingTarget ? 'ring-2 ring-emerald-400 rounded-xl shadow-[0_0_20px_rgba(52,211,153,0.4)] animate-pulse' : ''}
        ${isMatch ? 'ring-2 ring-neon-purple rounded-xl shadow-[0_0_20px_rgba(157,80,187,0.4)]' : ''}`}
      style={{ 
        left: is3D ? 0 : node.x, 
        top: is3D ? 0 : node.y,
        width: node.width || 200,
        height: node.height || 'auto',
        rotateZ: node.rotationZ || 0,
        rotateY: node.rotationY || 0,
        rotateX: node.rotationX || 0,
        opacity: node.opacity ?? 1,
        scale: node.scale ?? 1,
        zIndex: isSelected || isMatch ? 50 : 10,
        transformStyle: 'preserve-3d'
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onConnectStart(node.id, e);
      }}
    >
      {isZimModalOpen && (
        <ZimEditorModal 
          node={node} 
          isOpen={isZimModalOpen} 
          onClose={() => setIsZimModalOpen(false)} 
          onUpdateNode={onUpdateNode!} 
        />
      )}
      {renderContent()}

      {/* Reasoning Chain Visualization */}
      <AnimatePresence>
        {reasoningSteps.length > 0 && currentReasoningIndex >= 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: -40, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute -top-24 left-1/2 -translate-x-1/2 z-[200] pointer-events-none"
          >
            <div className="glass-morphism border-emerald-500/50 p-4 rounded-xl min-w-[250px] shadow-[0_0_30px_rgba(16,185,129,0.3)] backdrop-blur-xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                  <Cpu size={14} className="text-emerald-400 animate-spin-slow" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-tighter">CLAW REASONING LINK</span>
                  <span className="text-[8px] text-emerald-500/70 font-mono">STEP {currentReasoningIndex + 1} OF {reasoningSteps.length}</span>
                </div>
              </div>
              <motion.p 
                key={currentReasoningIndex}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-xs text-white font-medium italic leading-relaxed"
              >
                {reasoningSteps[currentReasoningIndex]}
              </motion.p>
              
              <div className="mt-3 h-0.5 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-emerald-500"
                  initial={{ width: "0%" }}
                  animate={{ width: `${((currentReasoningIndex + 1) / reasoningSteps.length) * 100}%` }}
                />
              </div>
            </div>
            
            {/* Visual connector to node */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0.5 h-10 bg-gradient-to-b from-emerald-500/50 to-transparent" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Embedded Orb when reasoning */}
      <AnimatePresence>
        {isReasoning && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className="absolute -right-24 top-0 w-20 h-20 pointer-events-none z-[150]"
          >
            {/* We'll use a CSS-based orb here since we're in DOM space, 
                but we can also use the Three.js one if we're in 3D 
                by passing isThinking to the node if it's type 'jarvis' */}
            <div className="w-full h-full rounded-full bg-emerald-500/10 border border-emerald-500/30 shadow-[0_0_40px_rgba(16,185,129,0.4)] flex items-center justify-center overflow-hidden">
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent animate-pulse" />
               <Brain size={32} className="text-emerald-400 animate-pulse" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isSelected && !is3D && (
        <>
          {/* Top Left */}
          <motion.div 
            onPan={(e, info) => handleResizeDrag(e, info, 'tl')}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute -top-2 -left-2 w-6 h-6 bg-white/10 border border-neon-blue cursor-nwse-resize z-50 rounded-full hover:bg-neon-blue hover:scale-125 transition-all shadow-[0_0_15px_rgba(0,210,255,0.6)] pointer-events-auto flex items-center justify-center group"
          >
            <div className="w-1 h-1 bg-neon-blue rounded-full group-hover:bg-white animate-pulse" />
          </motion.div>
          {/* Top Right */}
          <motion.div 
            onPan={(e, info) => handleResizeDrag(e, info, 'tr')}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute -top-2 -right-2 w-6 h-6 bg-white/10 border border-neon-blue cursor-nesw-resize z-50 rounded-full hover:bg-neon-blue hover:scale-125 transition-all shadow-[0_0_15px_rgba(0,210,255,0.6)] pointer-events-auto flex items-center justify-center group"
          >
             <div className="w-1 h-1 bg-neon-blue rounded-full group-hover:bg-white animate-pulse" />
          </motion.div>
          {/* Bottom Left */}
          <motion.div 
            onPan={(e, info) => handleResizeDrag(e, info, 'bl')}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute -bottom-2 -left-2 w-6 h-6 bg-white/10 border border-neon-blue cursor-nesw-resize z-50 rounded-full hover:bg-neon-blue hover:scale-125 transition-all shadow-[0_0_15px_rgba(0,210,255,0.6)] pointer-events-auto flex items-center justify-center group"
          >
             <div className="w-1 h-1 bg-neon-blue rounded-full group-hover:bg-white animate-pulse" />
          </motion.div>
          {/* Bottom Right */}
          <motion.div 
            onPan={(e, info) => handleResizeDrag(e, info, 'br')}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute -bottom-2 -right-2 w-6 h-6 bg-white/10 border border-neon-blue cursor-nwse-resize z-50 rounded-full hover:bg-neon-blue hover:scale-125 transition-all shadow-[0_0_15px_rgba(0,210,255,0.6)] pointer-events-auto flex items-center justify-center group"
          >
             <div className="w-1 h-1 bg-neon-blue rounded-full group-hover:bg-white animate-pulse" />
          </motion.div>
          {/* Rotate Handle */}
          <motion.div 
            onPan={handleRotateDrag}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute -top-12 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white/10 border border-neon-purple cursor-ew-resize z-50 hover:bg-neon-purple hover:scale-110 transition-transform flex items-center justify-center shadow-[0_0_15px_rgba(157,80,187,0.4)] pointer-events-auto"
          >
            <RotateCw size={14} className="text-white" />
          </motion.div>
          {/* Tilt Handle */}
          <motion.div 
            onPan={handleTiltDrag}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white/10 border border-neon-pink cursor-move z-50 hover:bg-neon-pink hover:scale-110 transition-transform flex items-center justify-center shadow-[0_0_15px_rgba(255,0,255,0.4)] pointer-events-auto"
          >
            <Layout size={14} className="text-white" />
          </motion.div>
        </>
      )}

      {isSelected && showMenu && (
        <motion.div 
          drag
          dragMomentum={false}
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="absolute -bottom-16 left-1/2 -translate-x-1/2 z-[100] pointer-events-auto cursor-move"
        >
          <div 
            className="glass-morphism rounded-xl p-2 flex flex-col items-center gap-2 min-w-[200px]"
            style={{ transform: `rotateX(${- (node.rotationX || 0)}deg) rotateY(${- (node.rotationY || 0)}deg) rotateZ(${- (node.rotationZ || 0)}deg)` }}
          >
            {menuTab === 'main' && (
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); onConnectStart(node.id, e); }} className="p-1.5 hover:bg-white/10 rounded text-neon-blue" title="Connect">
                  <Link2 size={16} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDeepReason(); }} 
                  className={`p-1.5 hover:bg-white/10 rounded ${isReasoning ? 'text-neon-blue animate-pulse' : 'text-emerald-400'}`} 
                  title="Deep Reason with Gemini"
                  disabled={isReasoning}
                >
                  <Brain size={16} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); setMenuTab('animate'); }} className="p-1.5 hover:bg-white/10 rounded text-neon-purple" title="Animate">
                  <Activity size={16} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); setMenuTab('transform'); }} className="p-1.5 hover:bg-white/10 rounded text-neon-pink" title="Transform">
                  <Settings2 size={16} />
                </button>
                {is3D && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onFollow?.(isFollowing ? null : node.id); }} 
                    className={`p-1.5 hover:bg-white/10 rounded ${isFollowing ? 'text-emerald-400 bg-emerald-400/10' : 'text-gray-400'}`} 
                    title={isFollowing ? "Stop Following" : "Follow with Camera"}
                  >
                    <Activity size={16} />
                  </button>
                )}
                <button onClick={(e) => { e.stopPropagation(); setMenuTab('actions'); }} className="p-1.5 hover:bg-white/10 rounded text-emerald-400" title="Actions">
                  <Zap size={16} />
                </button>
                <div className="w-px h-4 bg-white/20 mx-1" />
                <button onClick={(e) => { e.stopPropagation(); setShowMenu(false); }} className="p-1.5 hover:bg-white/10 rounded text-gray-400" title="Close Menu">
                  <X size={16} />
                </button>
              </div>
            )}

            {menuTab === 'animate' && (
              <div className="flex flex-col gap-2 w-full">
                <div className="flex items-center justify-between w-full gap-1">
                  <button onClick={() => setMenuTab('main')} className="text-gray-400 hover:text-white"><X size={12} /></button>
                  <span className="text-[10px] font-bold text-gray-300 uppercase">Animate</span>
                  <div className="flex gap-1">
                    <button onClick={() => onUpdateNode?.(node.id, { animationState: 'playing' })} className={`p-1 rounded ${node.animationState === 'playing' ? 'bg-green-500/20 text-green-400' : 'hover:bg-white/10 text-gray-400'}`}><Play size={12} /></button>
                    <button onClick={() => onUpdateNode?.(node.id, { animationState: 'paused' })} className={`p-1 rounded ${node.animationState === 'paused' ? 'bg-yellow-500/20 text-yellow-400' : 'hover:bg-white/10 text-gray-400'}`}><Pause size={12} /></button>
                    <button onClick={() => onUpdateNode?.(node.id, { animationState: 'stopped', animation: 'none' })} className={`p-1 rounded ${node.animationState === 'stopped' ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10 text-gray-400'}`}><Square size={12} /></button>
                  </div>
                </div>
                <div className="flex gap-1 justify-center flex-wrap">
                  {(['spin', 'shake', 'wobble', 'pulse', 'float', 'orbit', 'dance', 'jiggle', 'bounce', 'rocket', 'explode'] as const).map(anim => (
                    <button 
                      key={`anim-${node.id}-${anim}`}
                      onClick={() => onUpdateNode?.(node.id, { animation: anim, animationState: 'playing' })}
                      className={`px-2 py-1 text-[10px] rounded ${node.animation === anim ? 'bg-neon-purple/30 text-neon-purple' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                    >
                      {anim}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {menuTab === 'transform' && (
              <div className="flex flex-col gap-2 w-full">
                <div className="flex items-center justify-between w-full">
                  <button onClick={() => setMenuTab('main')} className="text-gray-400 hover:text-white"><X size={12} /></button>
                  <span className="text-[10px] font-bold text-gray-300 uppercase">Transform</span>
                  <button onClick={() => onUpdateNode?.(node.id, { rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1 })} className="text-[10px] text-neon-blue hover:underline">Reset</button>
                </div>
                <div className="grid grid-cols-[auto_1fr] gap-2 items-center text-[10px] text-gray-400 max-h-48 overflow-y-auto pr-2">
                  <span>X (L/R)</span>
                  <input type="range" min="-2000" max="2000" value={node.x} onChange={(e) => onUpdateNode?.(node.id, { x: parseInt(e.target.value) })} className="w-full accent-white" />
                  <span>Y (U/D)</span>
                  <input type="range" min="-2000" max="2000" value={node.y} onChange={(e) => onUpdateNode?.(node.id, { y: parseInt(e.target.value) })} className="w-full accent-white" />
                  <span>Z (F/B)</span>
                  <input type="range" min="-2000" max="2000" value={node.z || 0} onChange={(e) => onUpdateNode?.(node.id, { z: parseInt(e.target.value) })} className="w-full accent-white" />
                  
                  <div className="col-span-2 h-px bg-white/10 my-1" />
                  
                  <span>Size</span>
                  <input type="range" min="0.2" max="5" step="0.1" value={node.scale || 1} onChange={(e) => onUpdateNode?.(node.id, { scale: parseFloat(e.target.value) })} className="w-full accent-white" />
                  <span>Tilt X</span>
                  <input type="range" min="-180" max="180" value={node.rotationX || 0} onChange={(e) => onUpdateNode?.(node.id, { rotationX: parseInt(e.target.value) })} className="w-full accent-neon-pink" />
                  <span>Tilt Y</span>
                  <input type="range" min="-180" max="180" value={node.rotationY || 0} onChange={(e) => onUpdateNode?.(node.id, { rotationY: parseInt(e.target.value) })} className="w-full accent-neon-blue" />
                  <span>Tilt Z</span>
                  <input type="range" min="-180" max="180" value={node.rotationZ || 0} onChange={(e) => onUpdateNode?.(node.id, { rotationZ: parseInt(e.target.value) })} className="w-full accent-neon-purple" />
                  
                  <div className="col-span-2 h-px bg-white/10 my-1" />
                  
                  <span>Shape</span>
                  <select value={node.shape || 'sphere'} onChange={(e) => onUpdateNode?.(node.id, { shape: e.target.value as any })} className="bg-black/50 border border-white/10 rounded text-[10px] p-1 text-white">
                    <option value="sphere">Sphere</option>
                    <option value="box">Box</option>
                    <option value="cylinder">Cylinder</option>
                    <option value="torus">Torus</option>
                    <option value="cone">Cone</option>
                  </select>
                  <span>Color</span>
                  <input type="color" value={node.color || '#10b981'} onChange={(e) => onUpdateNode?.(node.id, { color: e.target.value })} className="w-full h-4 bg-transparent border-0 cursor-pointer" />
                </div>
              </div>
            )}

            {menuTab === 'actions' && (
              <div className="flex flex-col gap-3 w-full max-h-64 overflow-y-auto pr-2">
                <div className="flex items-center justify-between w-full">
                  <button onClick={() => setMenuTab('main')} className="text-gray-400 hover:text-white"><X size={12} /></button>
                  <span className="text-[10px] font-bold text-gray-300 uppercase italic tracking-tighter">Neural Actions</span>
                  <div className="w-4" />
                </div>

                <div className="space-y-4">
                  {/* Webhook Section */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[9px] text-emerald-400 font-bold uppercase tracking-widest">
                      <ExternalLink size={10} /> Webhook Callback
                    </div>
                    <input 
                      type="text" 
                      placeholder="https://api.example.com/webhook"
                      value={node.webhookUrl || ''} 
                      onChange={(e) => onUpdateNode?.(node.id, { webhookUrl: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-[10px] text-white focus:border-emerald-500 outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] text-gray-500">DELAY (MS)</span>
                      <input 
                        type="number" 
                        value={node.triggerDelay || 0} 
                        onChange={(e) => onUpdateNode?.(node.id, { triggerDelay: parseInt(e.target.value) })}
                        className="w-20 bg-white/5 border border-white/10 rounded px-1 text-[10px] text-white"
                      />
                    </div>
                    <button 
                      onClick={async () => {
                        if (!node.webhookUrl) return;
                        if (node.triggerDelay) await new Promise(r => setTimeout(r, node.triggerDelay));
                        try {
                          await fetch(node.webhookUrl, { method: 'POST', body: JSON.stringify({ nodeId: node.id, time: Date.now() }) });
                          alert('Webhook executed successfully');
                        } catch (e) {
                          alert('Webhook failed: ' + e);
                        }
                      }}
                      className="w-full py-1.5 bg-emerald-500/20 hover:bg-emerald-500/40 border border-emerald-500/30 text-emerald-400 text-[9px] font-bold uppercase rounded transition-colors"
                    >
                      Test Trigger
                    </button>
                  </div>

                  {/* CTA Section */}
                  <div className="space-y-1 pb-2 border-b border-white/5">
                    <div className="flex items-center gap-2 text-[9px] text-neon-blue font-bold uppercase tracking-widest">
                      <Zap size={10} /> Call to Action
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input 
                        type="text" 
                        placeholder="Button Text"
                        value={node.ctaText || ''} 
                        onChange={(e) => onUpdateNode?.(node.id, { ctaText: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-[10px] text-white"
                      />
                      <input 
                        type="text" 
                        placeholder="Link URL"
                        value={node.ctaUrl || ''} 
                        onChange={(e) => onUpdateNode?.(node.id, { ctaUrl: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-[10px] text-white"
                      />
                    </div>
                  </div>

                  {/* Copy Code / Export */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2 text-[9px] text-neon-purple font-bold uppercase tracking-widest">
                        <Code size={10} /> Export & Embed
                      </div>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={node.allowCopyCode} 
                          onChange={(e) => onUpdateNode?.(node.id, { allowCopyCode: e.target.checked })}
                          className="w-3 h-3 rounded bg-white/5"
                        />
                        <span className="text-[8px] text-gray-500">ENABLE COPY</span>
                      </label>
                    </div>
                    
                    {node.allowCopyCode && (
                       <button 
                        onClick={() => {
                          const json = JSON.stringify(node, null, 2);
                          navigator.clipboard.writeText(json);
                          if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(20);
                        }}
                        className="w-full py-1.5 bg-neon-purple/20 hover:bg-neon-purple/40 border border-neon-purple/30 text-neon-purple text-[9px] font-bold uppercase rounded"
                      >
                        Copy Node JSON
                      </button>
                    )}

                    <div className="space-y-1">
                       <span className="text-[8px] text-gray-600">EMBED HTML</span>
                       <textarea 
                        value={node.embedHtml || ''} 
                        onChange={(e) => onUpdateNode?.(node.id, { embedHtml: e.target.value })}
                        placeholder="<iframe...>"
                        className="w-full h-12 bg-black/40 border border-white/10 rounded p-1 text-[8px] font-mono text-gray-400 outline-none focus:border-neon-purple"
                       />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Hover Info Card */}
      <AnimatePresence>
        {isHovered && !isSelected && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-4 z-[90] pointer-events-none"
          >
            <div className="bg-black/90 border border-neon-blue p-4 rounded-xl shadow-[0_0_20px_rgba(0,243,255,0.4)] backdrop-blur-xl min-w-[200px] border-t-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={14} className="text-neon-blue" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">{node.title}</h4>
              </div>
              <p className="text-[10px] text-gray-400 mb-3 leading-relaxed line-clamp-3">
                {node.content || "Neural data node containing encrypted information clusters. Direct connection recommended for deep analysis."}
              </p>
              <div className="flex flex-col gap-1.5 border-t border-white/10 pt-2">
                <div className="flex justify-between items-center text-[8px] font-mono">
                  <span className="text-gray-500 uppercase">IDENTIFIER</span>
                  <span className="text-neon-blue">{node.id.split('-')[0].toUpperCase()}</span>
                </div>
                <div className="flex justify-between items-center text-[8px] font-mono">
                  <span className="text-gray-500 uppercase">SIGNAL_STRENGTH</span>
                  <span className="text-emerald-400">98.4%</span>
                </div>
                <div className="flex justify-between items-center text-[8px] font-mono">
                  <span className="text-gray-500 uppercase">INTEGRITY</span>
                  <span className="text-neon-pink">OPTIMAL</span>
                </div>
              </div>
            </div>
            {/* Pointer arrow */}
            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-neon-blue rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Data Viz Modal */}
      <AnimatePresence>
        {isExpanded && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-20 pointer-events-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsExpanded(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="w-full max-w-4xl glass-morphism rounded-3xl border border-neon-blue/30 overflow-hidden relative flex flex-col h-[70vh] shadow-[0_0_50px_rgba(0,243,255,0.2)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between bg-black/40">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-neon-blue/20">
                    <Activity size={24} className="text-neon-blue" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight">{node.title}</h2>
                    <p className="text-xs text-gray-400 uppercase tracking-[0.2em]">Detailed Analytics Visualization</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsExpanded(false)}
                  className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="flex-1 p-8 min-h-0 bg-space-950/80">
                {node.widgetType === 'DATA_VIZ_LINE' && <DataViz.NeonLineChart data={mockLineData} color={theme?.primary || "#00f3ff"} />}
                {node.widgetType === 'DATA_VIZ_BAR' && <DataViz.NeonBarChart data={mockLineData} color={theme?.secondary || "#ffea00"} />}
                {node.widgetType === 'DATA_VIZ_AREA' && <DataViz.NeonAreaChart data={mockLineData} color={theme?.accent || "#ff00ff"} />}
                {node.widgetType === 'DATA_VIZ_RADAR' && <DataViz.NeonRadarChart data={mockRadarData} color={theme?.primary || "#00ff9d"} />}
                
                {/* Fallback to mock data if path fails */}
                {!node.widgetType && (
                   <div className="w-full h-full flex items-center justify-center text-gray-500">
                     No visualization data available for this node type.
                   </div>
                )}
              </div>

              <div className="p-6 bg-black/40 border-t border-white/10 grid grid-cols-3 gap-6">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Latency</span>
                  <div className="text-lg font-mono text-emerald-400">12ms <span className="text-[10px] text-gray-600">±2ms</span></div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Throughput</span>
                  <div className="text-lg font-mono text-neon-blue">1.2GB/s</div>
                </div>
                <div className="space-y-1 border-l border-white/10 pl-6">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Last Sync</span>
                  <div className="text-lg font-mono text-gray-300">Just Now</div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {isZimModalOpen && (
        <ZimEditorModal 
          node={node} 
          isOpen={isZimModalOpen} 
          onClose={() => setIsZimModalOpen(false)} 
          onUpdateNode={onUpdateNode!} 
        />
      )}
    </motion.div>
  );
}
