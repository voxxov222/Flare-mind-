import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { NeonTheme } from '../canvas-types';
import { Activity, Shield, Cpu, Zap, Database, Globe, AlertCircle, CheckCircle2 } from 'lucide-react';

interface SystemMetric {
  label: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

interface SystemNode {
  id: string;
  name: string;
  status: 'online' | 'warning' | 'critical' | 'offline';
  details: string;
  type: 'core' | 'network' | 'storage' | 'security' | 'processor';
  metrics?: SystemMetric[];
  children?: SystemNode[];
}

const initialData: SystemNode = {
  id: 'root',
  name: 'NEON CORE',
  status: 'online',
  type: 'core',
  details: 'Primary intelligence matrix and system governor.',
  metrics: [
    { label: 'Uptime', value: 99.98, unit: '%', trend: 'stable' },
    { label: 'Load', value: 42, unit: '%', trend: 'up' }
  ],
  children: [
    {
      id: 'sub1',
      name: 'NEURAL PROC',
      status: 'online',
      type: 'processor',
      details: 'High-density computational unit for pattern recognition.',
      metrics: [
        { label: 'Freq', value: 5.4, unit: 'GHz', trend: 'up' },
        { label: 'Temp', value: 48, unit: '°C', trend: 'stable' }
      ],
      children: [
        { id: 'leaf1', name: 'L1 CACHE', status: 'online', type: 'storage', details: 'Ultra-low latency data buffer.' },
        { id: 'leaf2', name: 'AI CORES', status: 'warning', type: 'processor', details: 'Predictive modeling engines.', metrics: [{ label: 'Error Rate', value: 0.04, unit: '%', trend: 'up' }] }
      ]
    },
    {
      id: 'sub2',
      name: 'COMMS ARRAY',
      status: 'online',
      type: 'network',
      details: 'Deep-space communication and local network mesh.',
      metrics: [
        { label: 'Latency', value: 12, unit: 'ms', trend: 'down' },
        { label: 'Packet Loss', value: 0.001, unit: '%', trend: 'stable' }
      ],
    },
    {
      id: 'sub3',
      name: 'CYBER SHIELD',
      status: 'online',
      type: 'security',
      details: 'Real-time threat detection and mitigation system.',
      metrics: [
        { label: 'Threats', value: 0, unit: 'active', trend: 'stable' },
        { label: 'Integrity', value: 100, unit: '%', trend: 'stable' }
      ],
    }
  ]
};

interface Props {
  theme?: NeonTheme;
}

export const SystemStatusMindMap: React.FC<Props> = ({ theme }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [systemData, setSystemData] = useState<SystemNode>(initialData);

  const primaryColor = theme?.primary || '#00d2ff';
  const secondaryColor = theme?.secondary || '#00f3ff';

  // Simulate live metrics
  useEffect(() => {
    const interval = setInterval(() => {
      setSystemData(prev => {
        const updateNode = (node: SystemNode): SystemNode => {
          if (node.metrics) {
            return {
              ...node,
              metrics: node.metrics.map(m => ({
                ...m,
                value: m.value + (Math.random() - 0.5) * (m.value * 0.05)
              })),
              children: node.children?.map(updateNode)
            };
          }
          return { ...node, children: node.children?.map(updateNode) };
        };
        return updateNode(prev);
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const findNodeById = (node: SystemNode, id: string): SystemNode | null => {
    if (node.id === id) return node;
    if (node.children) {
      for (const child of node.children) {
        const found = findNodeById(child, id);
        if (found) return found;
      }
    }
    return null;
  };

  const selectedNode = selectedNodeId ? findNodeById(systemData, selectedNodeId) : null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return primaryColor;
      case 'warning': return '#ffea00';
      case 'critical': return '#ff0055';
      case 'offline': return '#666';
      default: return primaryColor;
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'core': return <Zap size={20} />;
      case 'network': return <Globe size={20} />;
      case 'storage': return <Database size={20} />;
      case 'security': return <Shield size={20} />;
      case 'processor': return <Cpu size={20} />;
      default: return <Activity size={20} />;
    }
  };

  const renderLines = (node: SystemNode, depth = 0) => {
    if (!node.children || node.children.length === 0) return null;
    return (
      <svg className="absolute inset-0 pointer-events-none w-full h-full">
        {/* Lines would be complex to coordinate in pure CSS/React layout without refs/coords */}
      </svg>
    );
  };

  const renderTree = (node: SystemNode, depth = 0) => (
    <div key={node.id} className="flex flex-col items-center relative">
      <motion.div
        layout
        onMouseEnter={() => setHoveredNodeId(node.id)}
        onMouseLeave={() => setHoveredNodeId(null)}
        onClick={() => setSelectedNodeId(node.id === selectedNodeId ? null : node.id)}
        className={`relative z-10 cursor-pointer p-4 rounded-xl border transition-all duration-500 flex flex-col items-center gap-2 group backdrop-blur-md ${
          selectedNodeId === node.id 
            ? 'scale-110 shadow-[0_0_30px_rgba(var(--theme-rgb),0.4)]' 
            : 'hover:scale-105'
        }`}
        style={{
          borderColor: hoveredNodeId === node.id || selectedNodeId === node.id ? getStatusColor(node.status) : 'rgba(255,255,255,0.1)',
          backgroundColor: selectedNodeId === node.id ? `${getStatusColor(node.status)}15` : 'rgba(0,0,0,0.4)',
          // @ts-ignore
          '--theme-rgb': hoveredNodeId === node.id ? primaryColor : '255,255,255'
        } as any}
      >
        <div 
          className="w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-500 shadow-inner"
          style={{ 
            backgroundColor: `${getStatusColor(node.status)}20`,
            color: getStatusColor(node.status),
            boxShadow: `0 0 15px ${getStatusColor(node.status)}40`
          }}
        >
          {getIcon(node.type)}
        </div>
        
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white leading-none mb-1">{node.name}</p>
          <div className="flex items-center justify-center gap-1">
             <div className="w-1 h-1 rounded-full animate-pulse" style={{ backgroundColor: getStatusColor(node.status) }} />
             <span className="text-[8px] uppercase tracking-tighter" style={{ color: getStatusColor(node.status) }}>{node.status}</span>
          </div>
        </div>

        {/* Hover metrics preview */}
        <AnimatePresence>
          {hoveredNodeId === node.id && node.metrics && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-32 bg-black/80 border border-white/10 p-2 rounded-lg z-50 backdrop-blur-xl"
            >
              {node.metrics.map((m, i) => (
                <div key={i} className="flex justify-between items-center text-[8px] font-mono">
                  <span className="text-gray-400">{m.label}</span>
                  <span className="text-white">{m.value.toFixed(1)}{m.unit}</span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {node.children && (
        <div className="flex gap-8 mt-12 relative pt-2">
          {/* Connector line div */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-10 bg-gradient-to-b from-white/10 to-transparent" />
          {node.children.map(child => renderTree(child, depth + 1))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-w-[800px] p-12 bg-transparent text-white font-sans selection:bg-neon-blue/30 overflow-visible">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h2 className="text-3xl font-black italic tracking-tighter uppercase mb-1" style={{ color: primaryColor, textShadow: `0 0 20px ${primaryColor}50` }}>
            System Topology
          </h2>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Quantum Core Integrity Visualization</p>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
            <p className="text-[8px] text-gray-400 uppercase font-bold mb-1">Global Health</p>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span className="text-xs font-mono font-bold text-white tracking-tighter">OPTIMAL (99.1%)</span>
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
            <p className="text-[8px] text-gray-400 uppercase font-bold mb-1">Active Threads</p>
            <div className="flex items-center gap-2">
              <Activity size={14} style={{ color: secondaryColor }} />
              <span className="text-xs font-mono font-bold text-white tracking-tighter">1,402.8 TPS</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center">
        {renderTree(systemData)}
      </div>

      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed right-8 top-1/2 -translate-y-1/2 w-80 bg-space-900 shadow-2xl border-l-4 border rounded-2xl p-6 backdrop-blur-3xl z-50 overflow-hidden"
            style={{ 
              borderColor: getStatusColor(selectedNode.status),
              boxShadow: `-20px 0 50px rgba(0,0,0,0.5), inset 0 0 20px ${getStatusColor(selectedNode.status)}10` 
            }}
          >
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5 pointer-events-none">
              <div className="h-full w-full" style={{ backgroundImage: `radial-gradient(circle at 2px 2px, ${primaryColor} 1px, transparent 0)`, backgroundSize: '24px 24px' }} />
            </div>

            <button 
              onClick={() => setSelectedNodeId(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white"
            >
              ×
            </button>

            <div className="relative mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-white/5" style={{ color: getStatusColor(selectedNode.status) }}>
                  {getIcon(selectedNode.type)}
                </div>
                <h3 className="text-xl font-black italic uppercase tracking-tighter text-white">{selectedNode.name}</h3>
              </div>
              <div className="flex gap-2">
                <span className="px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest bg-white/5 text-gray-400">ID: {selectedNode.id}</span>
                <span className="px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest" style={{ backgroundColor: `${getStatusColor(selectedNode.status)}20`, color: getStatusColor(selectedNode.status) }}>{selectedNode.type}</span>
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed mb-8 border-l-2 border-white/10 pl-4 italic">
              {selectedNode.details}
            </p>

            {selectedNode.metrics && (
              <div className="space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Live Telemetry</p>
                <div className="grid grid-cols-2 gap-3">
                  {selectedNode.metrics.map((metric, i) => (
                    <div key={i} className="bg-white/5 p-3 rounded-xl border border-white/5 hover:border-white/20 transition-colors">
                      <p className="text-[8px] text-gray-500 uppercase font-bold mb-1">{metric.label}</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-mono font-black text-white">{metric.value.toFixed(metric.unit === '%' ? 1 : 2)}</span>
                        <span className="text-[8px] text-gray-400">{metric.unit}</span>
                      </div>
                      <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full" 
                          style={{ backgroundColor: primaryColor }}
                          animate={{ width: `${(metric.value / (metric.unit === '%' ? 1 : 10)) * 10}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-white/10">
              <button 
                className="w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{ backgroundColor: primaryColor, color: '#000', boxShadow: `0 10px 20px ${primaryColor}40` }}
              >
                Execute Diagnostics
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
