import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { OpenClawAgent } from '../types';

interface TopologyGraphProps {
  agents: OpenClawAgent[];
  primaryColor: string;
}

export const TopologyGraph: React.FC<TopologyGraphProps> = ({ agents, primaryColor }) => {
  const nodes = useMemo(() => {
    const centerX = 150;
    const centerY = 150;
    const radius = 100;
    
    return agents.map((agent, i) => {
      const angle = (i / agents.length) * Math.PI * 2;
      return {
        ...agent,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });
  }, [agents]);

  return (
    <div className="w-full h-full relative overflow-hidden bg-black/20 rounded-lg border border-white/5">
      <svg viewBox="0 0 300 300" className="w-full h-full">
        {/* Mesh Connections with Throughput Animation */}
        {nodes.map((node, i) => (
          nodes.slice(i + 1).map((target, j) => {
            const avgThroughput = (node.throughput + target.throughput) / 2;
            const isActive = avgThroughput > 0;
            
            return (
              <g key={`${node.id}-${target.id}`}>
                <motion.line
                  x1={node.x}
                  y1={node.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={primaryColor}
                  strokeWidth={isActive ? "0.8" : "0.3"}
                  initial={{ opacity: 0.1 }}
                  animate={{ 
                    opacity: isActive ? [0.1, 0.4, 0.1] : 0.05,
                    strokeDashoffset: isActive ? [0, -10] : 0
                  }}
                  transition={{ 
                    opacity: { duration: 3, repeat: Infinity, delay: (i + j) * 0.2 },
                    strokeDashoffset: { duration: 2, repeat: Infinity, ease: "linear" }
                  }}
                  strokeDasharray="4 6"
                />
                
                {/* Data Packets on Mesh */}
                {isActive && Math.random() > 0.5 && (
                  <motion.circle
                    r={0.5 + Math.min(1, avgThroughput / 2000)}
                    fill={primaryColor}
                    animate={{
                      cx: [node.x, target.x],
                      cy: [node.y, target.y],
                      opacity: [0, Math.min(1, 0.2 + avgThroughput / 2000), 0]
                    }}
                    transition={{
                      duration: 3 / (avgThroughput / 500 + 1),
                      repeat: Infinity,
                      ease: "linear",
                      delay: Math.random() * 2
                    }}
                  />
                )}
              </g>
            );
          })
        ))}

        {/* Central Hub */}
        <circle cx="150" cy="150" r="5" fill={primaryColor} className="animate-pulse opacity-40" />
        {nodes.map((node) => (
          <line 
            key={`hub-${node.id}`} 
            x1="150" y1="150" x2={node.x} y2={node.y} 
            stroke={primaryColor} 
            strokeWidth="0.5" 
            strokeDasharray="2 2"
            opacity="0.1" 
          />
        ))}

        {/* Nodes */}
        {nodes.map((node) => {
          const statusColor = 
            node.status === 'healthy' ? '#22c55e' : 
            node.status === 'processing' ? '#06b6d4' : 
            node.status === 'stalled' ? '#eab308' : '#ef4444';
            
          return (
            <g key={node.id}>
              {/* Outer Ring */}
              <motion.circle
                cx={node.x}
                cy={node.y}
                r="7"
                stroke={statusColor}
                strokeWidth="1"
                fill="none"
                opacity="0.3"
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              
              <motion.circle
                cx={node.x}
                cy={node.y}
                r="4"
                fill={statusColor}
                animate={{ 
                  r: node.status === 'processing' ? [4, 5, 4] : 4,
                  opacity: node.status === 'critical' ? [1, 0.5, 1] : 1
                }}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
              <text 
                x={node.x} 
                y={node.y + 16} 
                textAnchor="middle" 
                fill={primaryColor} 
                fontSize="6" 
                className="font-black opacity-80 uppercase tracking-widest"
              >
                {node.name.split('_')[0]}
              </text>
              
              {/* Pulsing Data Packets on Hub Lines */}
              <motion.circle
                r={1 + Math.min(1, node.throughput / 2000)}
                fill={primaryColor}
                animate={{
                  cx: [150, node.x],
                  cy: [150, node.y],
                  opacity: [0, Math.min(1, 0.3 + node.throughput / 2000), 0]
                }}
                transition={{
                  duration: 1.5 / (node.throughput / 500 + 1),
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </g>
          );
        })}
      </svg>
      
      {/* Legend overlay */}
      <div className="absolute bottom-2 left-2 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
          <span className="text-[7px] uppercase font-black opacity-60">Node: Healthy</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
          <span className="text-[7px] uppercase font-black opacity-60">Active Stream</span>
        </div>
      </div>
    </div>
  );
};
