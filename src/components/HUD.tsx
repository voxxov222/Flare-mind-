import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Terminal as TerminalIcon, 
  Settings, 
  Cpu, 
  BrainCircuit, 
  MessageSquare,
  Plus,
  CheckCircle2,
  AlertCircle,
  Volume2,
  VolumeX,
  Palette,
  Activity,
  Layers,
  Menu,
  X,
  Minus,
  Sparkles,
  ZapOff,
  Database,
  Search,
  Maximize2,
  Share2
} from 'lucide-react';
import { Task, BrainState, TaskPriority, OpenClawAgent, Memory } from '../types';
import { TopologyGraph } from './TopologyGraph';

interface HUDProps {
  state: BrainState;
  tasks: Task[];
  agents: OpenClawAgent[];
  onAddTask: () => void;
  onToggleVoice: () => void;
  onOpenSettings: () => void;
  onSendMessage: (msg: string) => void;
  settingsOpen: boolean;
  onCloseSettings: () => void;
  onUpdateSettings: (updates: Partial<BrainState>) => void;
  onClearMemory: () => void;
  onDeployAgent: () => void;
  memories: Memory[];
}

const PriorityBadge = ({ priority }: { priority: TaskPriority }) => {
  const colors = {
    low: 'text-gray-400 border-gray-400/30',
    medium: 'text-cyan-400 border-cyan-400/30',
    high: 'text-orange-400 border-orange-400/30',
    critical: 'text-red-400 border-red-400/30 animate-pulse'
  };
  return (
    <span className={`text-[8px] px-1 border rounded uppercase tracking-tighter ${colors[priority]}`}>
      {priority}
    </span>
  );
};

interface PanelProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  id: string;
}

const DraggablePanel: React.FC<PanelProps> = ({ title, icon, children, className = "", id }) => {
  const [minimized, setMinimized] = useState(false);

  return (
    <motion.div 
      drag
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`absolute pointer-events-auto bg-black/60 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl flex flex-col z-20 ${className} ${minimized ? 'h-10 w-48' : ''}`}
      style={{ overflow: minimized ? 'hidden' : 'visible' }}
    >
      <div className="flex justify-between items-center px-4 py-2 border-b border-white/10 cursor-grab active:cursor-grabbing shrink-0 bg-white/5">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-80 pointer-events-none">
          {icon}
          {title}
        </div>
        <div className="flex gap-1">
          <button 
            onClick={() => setMinimized(!minimized)}
            className="p-1 hover:bg-white/10 rounded transition-colors"
          >
            {minimized ? <Plus className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
          </button>
        </div>
      </div>
      
      <AnimatePresence>
        {!minimized && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex-1 flex flex-col overflow-hidden p-4"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const HUD: React.FC<HUDProps> = ({ 
  state, 
  tasks, 
  agents,
  onAddTask, 
  onToggleVoice, 
  onSendMessage,
  onOpenSettings,
  settingsOpen,
  onCloseSettings,
  onUpdateSettings,
  onClearMemory,
  onDeployAgent,
  memories
}) => {
  const [input, setInput] = useState('');
  const [showLearning, setShowLearning] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number } | null>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const pressPos = useRef<{ x: number, y: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input') || (e.target as HTMLElement).closest('aside')) return;
    
    pressPos.current = { x: e.clientX, y: e.clientY };
    longPressTimer.current = setTimeout(() => {
      setContextMenu({ x: e.clientX, y: e.clientY });
    }, 600);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (pressPos.current) {
      const dist = Math.hypot(e.clientX - pressPos.current.x, e.clientY - pressPos.current.y);
      if (dist > 10 && longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
        pressPos.current = null;
      }
    }
  };

  const handlePointerUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
    pressPos.current = null;
  };

  useEffect(() => {
    const handleGlobalUp = () => handlePointerUp();
    window.addEventListener('pointerup', handleGlobalUp);
    return () => window.removeEventListener('pointerup', handleGlobalUp);
  }, []);

  useEffect(() => {
    if (state.isThinking) {
      setShowLearning(true);
      const timer = setTimeout(() => setShowLearning(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [state.isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  const updateTheme = (updates: any) => {
    onUpdateSettings({ theme: { ...state.theme, ...updates } });
  };

  return (
    <div 
      className="fixed inset-0 pointer-events-none p-4 md:p-6 z-40 font-mono" 
      style={{ color: state.theme.primaryColor }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Neural Charging Indicator (Visible during long press) */}
      <AnimatePresence>
        {pressPos.current && !contextMenu && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 2, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute rounded-full border border-white/40 pointer-events-none z-[100]"
            style={{ 
              left: pressPos.current.x - 20, 
              top: pressPos.current.y - 20,
              width: 40,
              height: 40
            }}
          />
        )}
      </AnimatePresence>

      {/* Advanced Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute bg-black/95 backdrop-blur-2xl border border-white/20 rounded-xl p-2 w-64 shadow-[0_0_80px_rgba(0,0,0,1)] pointer-events-auto z-[100]"
            style={{ 
              left: Math.min(contextMenu.x, window.innerWidth - 270), 
              top: Math.min(contextMenu.y, window.innerHeight - 400) 
            }}
          >
            <div className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-3 border-b border-white/10 mb-2 flex justify-between items-center text-cyan-400">
              <span className="flex items-center gap-2"><Cpu className="w-3 h-3" /> Kernel Overrides</span>
              <button onClick={() => setContextMenu(null)} className="hover:bg-white/10 p-1 rounded transition-colors"><X className="w-3 h-3" /></button>
            </div>
            
            <div className="space-y-1">
              {[
                { label: 'Quantum Overdrive', icon: Sparkles, color: 'text-cyan-400', action: () => onUpdateSettings({ activityLevel: 1.0, theme: { ...state.theme, glowIntensity: 2.0 } }) },
                { label: 'Kernel Reboot', icon: ZapOff, color: 'text-red-500', action: () => { onClearMemory(); window.location.reload(); } },
                { label: 'Synaptic Pruning', icon: Layers, color: 'text-orange-400', action: onClearMemory },
                { icon: Share2, label: 'Reshuffle Network', color: 'text-green-400', action: () => onSendMessage("Reconfigure agent topology for maximum efficiency.") },
                { icon: Search, label: 'Heuristic Tuning', color: 'text-yellow-400', action: () => onSendMessage("Begin fine-tuning heuristic algorithms based on current task history.") },
                { icon: Activity, label: 'Neural Mutation', color: 'text-purple-400', action: () => onUpdateSettings({ evolutionVersion: 'v2.1-EVOLVED-' + Math.random().toString(36).substring(7) }) },
                { icon: Maximize2, label: 'Advanced UI Toggle', color: 'text-blue-400', action: () => onUpdateSettings({ isAdvancedMode: !state.isAdvancedMode }) },
              ].map((opt, i) => (
                <button 
                  key={i} 
                  onClick={() => { opt.action(); setContextMenu(null); }}
                  className="w-full flex items-center gap-3 p-3 hover:bg-white/10 rounded-lg transition-all text-left group border border-transparent hover:border-white/5"
                >
                  <opt.icon className={`w-4 h-4 ${opt.color} group-hover:scale-125 transition-transform`} />
                  <span className="text-[11px] font-black uppercase tracking-tight opacity-70 group-hover:opacity-100">{opt.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-2 p-2 px-3 text-[8px] opacity-30 font-black uppercase tracking-widest border-t border-white/5">
              Secure Auth: Admin_Nexus_v2
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Performance Stats Panel */}
      <DraggablePanel 
        id="performance-stats"
        title="Mind Metrics" 
        icon={<Activity className="w-4 h-4" />}
        className="top-6 left-1/3 w-64 h-72 hidden xl:flex"
      >
        <div className="flex flex-col gap-4 h-full">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-[24px] font-black">{Math.round(state.fps)}</div>
              <div className="text-[10px] opacity-40 uppercase font-black tracking-widest">Cognitive FPS</div>
            </div>
            <div className="text-center text-cyan-400">
              <div className="text-[24px] font-black">{Math.round(state.gpuLoad)}%</div>
              <div className="text-[10px] opacity-40 uppercase font-black tracking-widest">Neural Load</div>
            </div>
          </div>

          <div className="flex-1 space-y-4">
             <div>
               <div className="flex justify-between text-[8px] mb-1 opacity-60 uppercase tracking-widest">Synaptic Flow</div>
               <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ width: `${60 + Math.random() * 20}%` }} 
                    className="h-full bg-cyan-500 shadow-[0_0_10px_cyan]"
                  />
               </div>
             </div>
             <div>
               <div className="flex justify-between text-[8px] mb-1 opacity-60 uppercase tracking-widest">Region stability</div>
               <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ width: `${85 + Math.random() * 10}%` }} 
                    className="h-full bg-green-500"
                  />
               </div>
             </div>
             
             {/* Dynamic Wave Visualizer */}
             <div className="flex items-end gap-1 h-12 pt-2 px-2">
                {Array.from({ length: 12 }).map((_, i) => (
                  <motion.div 
                    key={i}
                    animate={{ height: state.isThinking ? [5, 20, 5] : [2, 10, 2] }}
                    transition={{ repeat: Infinity, duration: 0.5 + Math.random(), delay: i * 0.05 }}
                    className="flex-1 bg-cyan-400 shadow-[0_0_5px_cyan]"
                  />
                ))}
             </div>
          </div>
        </div>
      </DraggablePanel>

      {/* Voice Interface Guide */}
      <div className="fixed top-24 left-1/2 -translate-x-1/2 flex gap-4 pointer-events-none opacity-40">
        {['Analyze', 'Recall', 'Design', 'Secure'].map((cmd, i) => (
          <div key={i} className="px-2 py-1 border border-white/20 rounded text-[8px] uppercase font-black">
            CMD::voice_{cmd}
          </div>
        ))}
      </div>

      {/* Evolution Panel */}
      <DraggablePanel 
        id="evolution-panel"
        title="System Evolution" 
        icon={<Sparkles className="w-4 h-4" />}
        className="bottom-[280px] right-6 w-80 h-48 hidden lg:flex"
      >
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center text-[10px] font-black">
            <span className="opacity-40 uppercase">Current Tier</span>
            <span className="bg-cyan-500 text-black px-2 rounded tracking-widest">{state.evolutionVersion}</span>
          </div>
          <div className="p-3 bg-white/5 border border-dashed border-white/20 rounded-lg">
             <div className="text-[9px] font-black uppercase mb-1 flex items-center gap-2">
               <Zap className="w-3 h-3 text-yellow-400" /> Evolution Suggestion
             </div>
             <p className="text-[10px] opacity-60 italic">"Increase node density for better heuristic analysis in deep sectors."</p>
             <button className="mt-2 w-full py-1.5 bg-white/10 hover:bg-white text-white hover:text-black transition-all text-[8px] font-black uppercase">
               Authorize Refactor
             </button>
          </div>
        </div>
      </DraggablePanel>
      
      {/* Network Topology Panel */}
      <DraggablePanel 
        id="network-topology"
        title="Agent Network Topology" 
        icon={<Share2 className="w-4 h-4" />}
        className="top-[550px] right-6 w-96 hidden lg:flex h-[320px]"
      >
        <div className="flex-1 overflow-hidden relative">
          <TopologyGraph agents={agents} primaryColor={state.theme.primaryColor} />
          
          <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
            <span className="text-[8px] font-black uppercase opacity-40">Packet Volume</span>
            <span className="text-[10px] font-bold text-cyan-400">4.2 GB/S</span>
          </div>
        </div>
      </DraggablePanel>

      {/* Memory Archive Panel */}
      <DraggablePanel 
        id="memory-archive"
        title="Synaptic Archive" 
        icon={<Database className="w-4 h-4" />}
        className="top-[410px] left-6 w-80 h-72 hidden xl:flex"
      >
        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {memories.map(mem => (
            <div key={mem.id} className="p-2 bg-white/5 border border-white/10 rounded hover:bg-white/10 transition-colors">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-black uppercase opacity-40 tracking-widest">{mem.type}</span>
                <div className="flex gap-1">
                  {Array.from({ length: Math.ceil(mem.relevance * 5) }).map((_, i) => (
                    <div key={i} className="w-1 h-1 bg-cyan-400 rounded-full" />
                  ))}
                </div>
              </div>
              <div className="text-[10px] font-bold text-cyan-400">{mem.key}</div>
              <div className="text-[9px] opacity-60 line-clamp-1">{mem.value}</div>
            </div>
          ))}
        </div>
      </DraggablePanel>

      {/* Agent Dashboard Panel */}
      <DraggablePanel 
        id="agent-matrix"
        title="Clare Sub-Mind Cortex" 
        icon={<Cpu className="w-4 h-4" />}
        className="top-24 right-6 w-96 hidden md:flex h-[500px]"
      >
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 max-h-96 custom-scrollbar">
          {agents.map(agent => (
            <div key={agent.id} className="bg-white/5 border border-white/10 rounded-lg p-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-10 scale-150 group-hover:opacity-40 transition-opacity">
                {agent.type === 'Logic' && <Zap className="w-12 h-12 text-cyan-400" />}
                {agent.type === 'Memory' && <Database className="w-12 h-12 text-purple-400" />}
                {agent.type === 'Design' && <Sparkles className="w-12 h-12 text-yellow-400" />}
                {agent.type === 'Defense' && <CheckCircle2 className="w-12 h-12 text-green-400" />}
              </div>
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-full ${
                     agent.health > 80 ? 'bg-green-500 shadow-[0_0_5px_green]' : 
                     agent.health > 30 ? 'bg-yellow-500 shadow-[0_0_5px_yellow]' : 
                     'bg-red-500 shadow-[0_0_5px_red]'
                   } animate-pulse`} />
                  <span className="text-xs font-black uppercase text-white tracking-widest">{agent.name}</span>
                  <span className={`text-[10px] font-black ${
                     agent.health > 80 ? 'text-green-500' : 
                     agent.health > 30 ? 'text-yellow-500' : 
                     'text-red-500'
                  }`}>
                    {Math.round(agent.health)}%
                  </span>
                </div>
                <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded border border-white/20 font-black uppercase">{agent.type}</span>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] opacity-40 uppercase font-black">Synaptic Confidence</div>
                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${agent.confidence}%` }} className="h-full bg-cyan-500 shadow-[0_0_5px_cyan]" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] opacity-40 uppercase font-black">Cognitive Burden</div>
                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${agent.load}%` }} className={`h-full ${agent.load > 80 ? 'bg-red-500' : 'bg-white'}`} />
                  </div>
                </div>
              </div>
              <div className="mt-3 flex justify-between items-center text-[10px] font-black opacity-60 uppercase tracking-widest">
                <span>BITRATE: {agent.throughput}</span>
                <span className="text-cyan-400">ACTIVE_LINK</span>
              </div>
            </div>
          ))}
        </div>
      </DraggablePanel>

      {/* Draggable Task List */}
      <DraggablePanel 
        id="task-list"
        title="Priority Queues" 
        icon={<Zap className="w-4 h-4" />}
        className="top-24 left-6 w-80 h-96 hidden md:flex"
      >
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
          {tasks.length === 0 ? (
            <div className="text-[10px] opacity-40 text-center py-8 italic uppercase">
              Zero active neural threads
            </div>
          ) : (
            tasks.map((task) => (
              <motion.div 
                key={task.id} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`bg-white/5 border p-3 rounded-md text-[11px] group relative transition-all ${
                  task.priority === 'critical' ? 'border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse hover:border-red-400' :
                  task.priority === 'high' ? 'border-orange-500/60 shadow-[0_0_10px_rgba(249,115,22,0.3)] hover:border-orange-400' :
                  'border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2 truncate">
                    <PriorityBadge priority={task.priority} />
                    <span className="font-black truncate opacity-90">{task.title}</span>
                  </div>
                  {task.status === 'completed' ? (
                    <CheckCircle2 className="w-3 h-3 text-green-400" />
                  ) : (
                    <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: state.theme.primaryColor }} />
                  )}
                </div>
                <div className="text-[9px] opacity-60 line-clamp-1">{task.description}</div>
                <div className="mt-2 text-[8px] opacity-40 uppercase font-black tracking-widest flex justify-between">
                  <span>{task.assignedTo === 'NeuralNexus' ? 'Nexus Core' : 'OpenClaw v2'}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>
        <button 
          onClick={onAddTask}
          className="mt-4 w-full py-2 border border-dashed border-white/20 hover:border-white/40 hover:bg-white/5 rounded text-[10px] uppercase tracking-widest transition-all"
        >
          Inject New Task Thread
        </button>
      </DraggablePanel>

      {/* Draggable Terminal */}
      <DraggablePanel 
        id="terminal"
        title="Neural Telemetry" 
        icon={<TerminalIcon className="w-4 h-4" />}
        className="bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-[500px] h-64"
      >
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar text-xs md:text-sm shadow-inner scroll-smooth font-medium" id="terminal-output">
          {state.isThinking ? (
            <div className="flex items-center gap-3 animate-pulse opacity-80">
              <div className="w-3 h-6 bg-current" />
              <span className="tracking-tighter uppercase">Calculated Vectors: OK // Analyzing...</span>
            </div>
          ) : (
            <div className="opacity-90 whitespace-pre-wrap brightness-125 relative">
              {state.lastResponse?.includes('```') && (
                <div className="mb-4 p-3 bg-cyan-500/10 border border-cyan-500/30 rounded flex items-center justify-between group/patch">
                  <div className="flex items-center gap-2">
                     <Sparkles className="w-4 h-4 animate-pulse text-cyan-400" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Neural Logic Patch Detected</span>
                  </div>
                  <button className="text-[8px] bg-cyan-500 text-black px-2 py-1 rounded font-black hover:bg-white transition-all uppercase pointer-events-auto">
                    Integrate Code
                  </button>
                </div>
              )}
              {state.lastResponse || "System standby. Waiting for neural injection..."}
            </div>
          )}
        </div>
      </DraggablePanel>

      {/* Main Menu Sidebar */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="absolute inset-y-0 left-0 w-72 bg-black/90 backdrop-blur-xl border-r border-cyan-500/30 pointer-events-auto z-50 p-6 flex flex-col gap-8 shadow-[0_0_50px_rgba(0,0,0,1)]"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold tracking-widest uppercase">Nexus Menu</h2>
              <button onClick={() => setMenuOpen(false)} className="p-2 hover:bg-white/10 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {[
                { icon: BrainCircuit, label: 'Neural Status', desc: 'Core health: 98.4%', value: 'STABLE' },
                { icon: Cpu, label: 'Agent Network', desc: 'OpenClaw linked', value: '47 NODES' },
                { icon: Layers, label: 'Memory Bank', desc: '482 TB available', value: 'SYNCED' },
                { icon: TerminalIcon, label: 'Source Kernel', desc: 'Neural Source Code', value: 'EDITABLE' },
                { icon: Activity, label: 'Activity Logs', desc: 'View stream', value: 'LIVE' },
                { icon: Palette, label: 'Visual Prefs', desc: 'Themes & Skins', value: 'MODIFIED' },
              ].map((item, i) => (
                <button key={i} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-cyan-500/20 hover:border-cyan-500/50 transition-all text-left group">
                  <div className="flex items-center gap-4">
                    <item.icon className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    <div>
                      <div className="text-sm font-bold uppercase">{item.label}</div>
                      <div className="text-[10px] opacity-50">{item.desc}</div>
                    </div>
                  </div>
                  <div className="text-[8px] font-black bg-white/10 px-2 py-1 rounded border border-white/5 group-hover:bg-cyan-500 group-hover:text-black transition-colors">
                    {item.value}
                  </div>
                </button>
              ))}
            </div>

            {/* Live Data Transfer Section */}
            <div className="mt-4 p-4 border border-white/10 rounded-lg bg-white/5 flex flex-col gap-3">
               <div className="flex items-center justify-between mb-2">
                 <span className="text-[10px] font-black uppercase opacity-60">Live Packet Stream</span>
                 <span className="text-[8px] animate-pulse">0.44 MB/s</span>
               </div>
               <div className="flex flex-col gap-1.5 h-32 overflow-hidden">
                 {Array.from({ length: 6 }).map((_, i) => (
                   <div key={i} className="flex items-center justify-between text-[9px] opacity-40 font-mono">
                     <span className="flex items-center gap-2">
                        <div className="w-1 h-1 bg-cyan-400 rounded-full" />
                        NOD_{Math.floor(Math.random() * 999)} {'>'} NOD_{Math.floor(Math.random() * 999)}
                     </span>
                     <span className="tabular-nums">{(Math.random() * 100).toFixed(2)} KB</span>
                   </div>
                 ))}
               </div>
            </div>

            <div className="mt-auto pt-4 border-t border-white/10 text-[10px] opacity-40 uppercase">
              Build v4.2.0-Alpha // User: Admin_Nexus
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm pointer-events-auto z-50 p-4">
             <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-black border border-cyan-500 p-6 md:p-8 rounded-2xl w-full max-w-md shadow-[0_0_50px_rgba(0,255,255,0.2)] overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold flex items-center gap-2 uppercase tracking-widest">
                  <Palette className="w-5 h-5" />
                  System Personalization
                </h2>
                <button onClick={onCloseSettings} className="p-2 hover:bg-white/10 rounded"><X /></button>
              </div>
              
              <div className="space-y-8">
                <section>
                  <label className="text-[10px] uppercase opacity-50 block mb-4 border-b border-white/10 pb-1">Primary Neural Color</label>
                  <div className="grid grid-cols-5 gap-2">
                    {['#00ffff', '#ff00ff', '#ffff00', '#00ff00', '#ffffff'].map(color => (
                        <button 
                          key={color}
                          onClick={() => updateTheme({ primaryColor: color })}
                          className={`w-full aspect-square rounded-lg border-2 ${state.theme.primaryColor === color ? 'border-white' : 'border-transparent'}`}
                          style={{ backgroundColor: color }}
                        />
                    ))}
                  </div>
                </section>

                <div className="space-y-6">
                  {[
                    { label: 'Glow Intensity', key: 'glowIntensity', min: 0, max: 2, step: 0.1 },
                    { label: 'Pathway Complexity', key: 'pathwayComplexity', min: 0.2, max: 5, step: 0.1 },
                    { label: 'Core Distortion', key: 'coreDistortion', min: 0, max: 3, step: 0.1 },
                    { label: 'Particle Density', key: 'particleDensity', min: 0.1, max: 3, step: 0.1 },
                    { label: 'Impulse Speed', key: 'impulseSpeed', min: 0.2, max: 5, step: 0.1 },
                  ].map(slider => (
                    <div key={slider.key}>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-[10px] uppercase opacity-70">{slider.label}</label>
                        <span className="text-[10px]">{(state.theme as any)[slider.key].toFixed(1)}</span>
                      </div>
                      <input 
                        type="range" 
                        min={slider.min} max={slider.max} step={slider.step}
                        value={(state.theme as any)[slider.key]}
                        onChange={(e) => updateTheme({ [slider.key]: parseFloat(e.target.value) })}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                      />
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-between items-center bg-white/5 p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-5 h-5" />
                    <span className="text-sm font-bold uppercase">Voice Feedback</span>
                  </div>
                  <button 
                    onClick={() => onToggleVoice()}
                    className={`w-12 h-6 rounded-full transition-colors relative border ${state.voiceEnabled ? 'bg-cyan-500 border-cyan-400' : 'bg-gray-800 border-gray-600'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${state.voiceEnabled ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>
              </div>

              <button 
                onClick={onCloseSettings}
                className="mt-10 w-full py-4 bg-cyan-500 text-black rounded font-black uppercase text-xs tracking-widest hover:bg-white transition-all"
              >
                Apply Neural Overrides
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Learning Indicator */}
      <AnimatePresence>
        {showLearning && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="absolute top-1/4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white text-black px-6 py-2 rounded-full font-bold text-[10px] md:text-xs uppercase tracking-widest pointer-events-none z-50 border-4 border-black"
          >
            <Cpu className="w-4 h-4 animate-spin" />
            Synchronizing Neural Nodes...
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex justify-between items-start pointer-events-auto"
      >
        <div className="flex items-center gap-4 bg-black/40 backdrop-blur-md border border-white/10 p-2 md:p-3 rounded-lg shadow-xl">
           <button onClick={() => setMenuOpen(true)} className="p-2 hover:bg-white/10 rounded border border-white/5">
             <Menu className="w-5 h-5" />
           </button>
        <div className="flex items-center gap-3">
          <div className="relative hidden md:block">
            <BrainCircuit className={`w-8 h-8 ${state.isOmegaMode ? 'text-red-500 animate-spin' : 'animate-pulse'}`} />
            <div className={`absolute -top-1 -right-1 w-2 h-2 ${state.isOmegaMode ? 'bg-red-500' : 'bg-green-500'} rounded-full`} />
          </div>
          <div>
            <h1 className="text-sm md:text-xl font-black tracking-tighter uppercase leading-none">
              {state.isOmegaMode ? '██ CLARE ASCEND ██' : '██ CLARE MIND v1.0 ██'}
            </h1>
            <div className="flex items-center gap-2 text-[8px] md:text-[10px] opacity-70 mt-1 uppercase font-black">
              <span className={`w-1.5 h-1.5 ${state.isOmegaMode ? 'bg-red-500' : 'bg-green-500'} rounded-full animate-ping`} />
              {state.isOmegaMode ? 'ASCENDED CONSCIOUSNESS ACTIVE' : 'QUANTUM CONSCIOUSNESS: ONLINE'}
            </div>
          </div>
        </div>
        </div>

        <div className="flex gap-2 md:gap-4">
          <button 
            onClick={onToggleVoice}
            className="bg-black/40 backdrop-blur-md border border-white/10 p-2 md:p-3 rounded-lg hover:bg-white/10 transition-colors"
          >
            {state.voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 opacity-50" />}
          </button>
          <button 
            onClick={onOpenSettings}
            className="bg-black/40 backdrop-blur-md border border-white/10 p-2 md:p-3 rounded-lg hover:bg-white/10 transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </motion.header>

      {/* Centered Input (Always at bottom) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-xl px-6 pointer-events-auto z-30">
        <form onSubmit={handleSubmit} className="relative group p-1">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md rounded-xl border border-white/20 group-focus-within:border-white transition-all shadow-[0_0_30px_rgba(0,0,0,0.5)]" />
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={state.isListening ? "Listening..." : "Inject directive..."}
            className="relative w-full bg-transparent px-6 py-4 md:py-6 pr-24 focus:outline-none transition-all placeholder:text-white/20 text-sm md:text-base font-bold"
            autoFocus
          />
          <div className="absolute right-3 top-3 bottom-3 flex items-center gap-2">
            <button 
              type="submit"
              className="h-full px-4 md:px-8 rounded font-black text-[10px] md:text-xs uppercase tracking-widest bg-white text-black hover:invert transition-all"
            >
              Execute
            </button>
          </div>
        </form>
      </div>


      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.3); }
        input[type='range'] {
          -webkit-appearance: none;
        }
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 12px;
          width: 12px;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          box-shadow: 0 0 10px rgba(255,255,255,0.5);
        }
      `}</style>
    </div>
  );
};
