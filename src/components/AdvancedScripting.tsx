import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Code2, Save, Terminal, Info, Zap, Trash2, Copy, Sparkles } from 'lucide-react';
import { NodeData } from './NodeElement';
import { generateScriptCode } from '../services/geminiService';

interface AdvancedScriptingProps {
  onClose: () => void;
  nodes: NodeData[];
  onUpdateNode: (id: string, updates: Partial<NodeData>) => void;
  onAddNode: (node: NodeData) => void;
  onSetEnvironment: (updates: any) => void;
  onExecuteScript: (code: string) => Promise<any>;
}

export const AdvancedScripting: React.FC<AdvancedScriptingProps> = ({ 
  onClose, nodes, onUpdateNode, onAddNode, onSetEnvironment, onExecuteScript 
}) => {
  const [code, setCode] = useState(`// Advanced UI / Scene Logic Script
// Available globals: app, nodes, scene, camera

async function buildScene() {
  // Example: Create a grid of satellites
  const core = nodes.find(n => n.type === 'core');
  if (!core) return;

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const radius = 400;
    
    app.spawn('3d', {
      title: 'Satellite ' + (i + 1),
      position: {
        x: core.x + Math.cos(angle) * radius,
        y: core.y + Math.sin(angle) * radius,
        z: Math.sin(i * 0.5) * 200
      },
      shape: 'sphere',
      color: '#00d2ff'
    });
  }
}

// buildScene();`);

  const [output, setOutput ] = useState<string[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const log = (msg: string) => setOutput(prev => [...prev.slice(-19), `> ${msg}`]);

  const handleRun = async () => {
    setIsExecuting(true);
    log('Executing script...');
    try {
      const result = await onExecuteScript(code);
      log('Execution complete.');
      if (result) log('Result: ' + JSON.stringify(result).substring(0, 50) + '...');
    } catch (err: any) {
      log('ERROR: ' + err.message);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleAiGen = async () => {
    const prompt = window.prompt("What should the script do?");
    if (!prompt) return;
    
    setIsGenerating(true);
    log('AI: Generating script for "' + prompt + '"...');
    try {
      const gencode = await generateScriptCode(prompt, nodes);
      setCode(gencode);
      log('AI: Generation complete.');
    } catch (err: any) {
      log('AI ERROR: ' + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 pointer-events-none"
    >
      <div className="w-full max-w-4xl h-[80vh] glass-morphism rounded-2xl overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.8)] pointer-events-auto flex flex-col">
        {/* Header */}
        <div className="bg-space-900/80 p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-neon-blue/20 p-2 rounded-lg">
              <Code2 size={20} className="text-neon-blue" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-widest text-white uppercase italic">Advanced Spatial Programming</h2>
              <p className="text-[10px] text-gray-500 uppercase">Clare Canvas Developer Console</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleRun}
              disabled={isExecuting}
              className="bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-400 px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)] disabled:opacity-50"
            >
              {isExecuting ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
              RUN SCRIPT
            </button>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Editor */}
          <div className="flex-1 flex flex-col bg-black/40">
            <div className="bg-white/5 px-4 py-2 flex items-center justify-between border-b border-white/10">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Main.js</span>
              <div className="flex gap-2">
                <button className="text-gray-500 hover:text-white transition-colors" title="Save Script"><Save size={14} /></button>
                <button className="text-gray-500 hover:text-white transition-colors" title="Copy Script"><Copy size={14} /></button>
              </div>
            </div>
            <textarea 
              value={code}
              onChange={e => setCode(e.target.value)}
              className="flex-1 bg-transparent p-4 text-emerald-400 font-mono text-sm resize-none focus:outline-none custom-scrollbar"
              spellCheck={false}
            />
          </div>

          {/* Sidebar / Info */}
          <div className="w-64 bg-space-950 border-l border-white/10 flex flex-col">
            <div className="p-4 flex-1 space-y-6 overflow-y-auto custom-scrollbar">
              <div>
                <h3 className="text-[10px] font-bold text-neon-blue uppercase mb-2 flex items-center gap-1">
                  <Terminal size={12} /> Console Output
                </h3>
                <div className="bg-black/60 rounded-lg p-2 h-48 overflow-y-auto font-mono text-[9px] space-y-1 text-gray-400 border border-white/5">
                  {output.length === 0 && <span className="opacity-30 italic">No output...</span>}
                  {output.map((line, i) => (
                    <div key={i} className="break-all">{line}</div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[10px] font-bold text-white uppercase mb-2 flex items-center gap-1">
                  <Info size={12} /> Reference
                </h3>
                <div className="space-y-4">
                  <div className="bg-white/5 p-2 rounded border border-white/10">
                    <p className="text-[9px] text-neon-blue font-bold mb-1">app.spawn(type, props)</p>
                    <p className="text-[8px] text-gray-500">Create new node in scene.</p>
                  </div>
                  <div className="bg-white/5 p-2 rounded border border-white/10">
                    <p className="text-[9px] text-neon-purple font-bold mb-1">app.update(id, data)</p>
                    <p className="text-[8px] text-gray-500">Update existing node state.</p>
                  </div>
                  <div className="bg-white/5 p-2 rounded border border-white/10">
                    <p className="text-[9px] text-emerald-500 font-bold mb-1">app.env(settings)</p>
                    <p className="text-[8px] text-gray-500">Set world parameters.</p>
                  </div>
                  <div className="bg-white/5 p-2 rounded border border-white/10 text-[9px] text-gray-400 leading-relaxed italic">
                    All operations are asynchronous and sync across the neural network instantly.
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/10">
              <button 
                onClick={handleAiGen}
                disabled={isGenerating}
                className="w-full bg-neon-purple/20 hover:bg-neon-purple/40 text-neon-purple border border-neon-purple/50 py-2 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-2"
              >
                {isGenerating ? <RefreshCw size={12} className="animate-spin" /> : <Sparkles size={12} />}
                ASK AI TO GEN CODE
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Internal icon for the RefreshCw which was missing in the top imports
const RefreshCw = ({ size, className }: { size: number, className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/>
  </svg>
);
