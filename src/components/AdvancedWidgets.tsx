import React, { useState, useEffect, useRef } from 'react';
import { DashboardWidget } from '../canvas-types';
import { Cpu, Zap, Activity, Shield, Brain, Globe, Satellite, Dna, Atom, Wind, Layers, Radar, Navigation2, RotateCw, Sun } from 'lucide-react';

const AdvancedBaseWidget = ({ title, icon: Icon, children, color = "neon-blue" }: any) => (
  <div className="h-full flex flex-col bg-space-950/80 rounded-xl p-3 overflow-hidden border border-white/10 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
    <div className="flex items-center justify-between mb-2">
      <div className={`flex items-center gap-1.5 text-${color}`}>
        {Icon && <Icon size={12} />}
        <span className="text-[9px] font-black uppercase tracking-[0.2em]">{title}</span>
      </div>
      <div className="w-1 h-1 rounded-full bg-neon-blue animate-ping" />
    </div>
    <div className="flex-1 relative flex items-center justify-center overflow-hidden">
      {children}
    </div>
  </div>
);

export const QuantumEntanglementWidget = ({ widget }: { widget: DashboardWidget }) => {
  return (
    <AdvancedBaseWidget title="Quantum Link" icon={Atom} color="emerald-400">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 border-2 border-emerald-500/20 rounded-full animate-spin-slow" />
        <div className="absolute inset-2 border border-emerald-500/10 rounded-full animate-reverse-spin" />
        <div className="absolute top-1/2 left-0 w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
        <div className="absolute top-1/2 right-0 w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
        <svg className="absolute inset-0 w-full h-full">
           <line x1="20%" y1="50%" x2="80%" y2="50%" stroke="#10b981" strokeWidth="1" strokeDasharray="4 2" className="animate-pulse" />
        </svg>
      </div>
    </AdvancedBaseWidget>
  );
};

export const NeuralSynaLinkWidget = ({ widget }: { widget: DashboardWidget }) => {
  return (
    <AdvancedBaseWidget title="Neural Sync" icon={Brain} color="neon-purple">
      <div className="flex flex-col items-center gap-1">
        <div className="text-xl font-bold text-white animate-pulse">98.2%</div>
        <div className="text-[8px] text-neon-purple uppercase font-mono">Synaptic Integrity</div>
        <div className="flex gap-0.5 mt-2">
          {Array(10).fill(0).map((_, i) => (
            <div key={i} className="w-1 h-3 bg-neon-purple/20 rounded-full overflow-hidden">
              <div className="w-full bg-neon-purple animate-bounce" style={{ height: `${Math.random()*100}%`, animationDelay: `${i*0.1}s` }} />
            </div>
          ))}
        </div>
      </div>
    </AdvancedBaseWidget>
  );
};

export const DarkMatterDensityWidget = ({ widget }: { widget: DashboardWidget }) => {
  return (
    <AdvancedBaseWidget title="Dark Matter" icon={Activity} color="white">
      <div className="w-full h-full flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0%,transparent_70%)]">
        <div className="text-2xl font-mono text-gray-400">4.2×10⁻²⁷ <span className="text-[10px]">kg/m³</span></div>
      </div>
    </AdvancedBaseWidget>
  );
};

export const WarpDriveStatusWidget = ({ widget }: { widget: DashboardWidget }) => {
  return (
    <AdvancedBaseWidget title="Warp Core" icon={Zap} color="neon-blue">
      <div className="w-full px-4 space-y-2">
        <div className="h-6 bg-black/40 rounded border border-white/5 relative overflow-hidden flex items-center justify-center">
          <div className="absolute inset-0 bg-neon-blue/20 animate-pulse" />
          <span className="text-[10px] font-bold text-white relative z-10 uppercase italic">Stable @ Warp 9.5</span>
        </div>
        <div className="grid grid-cols-2 gap-1">
          <div className="h-1 bg-neon-blue/30 rounded-full" />
          <div className="h-1 bg-neon-blue rounded-full" />
        </div>
      </div>
    </AdvancedBaseWidget>
  );
};

export const BiometricIdentityWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Identity Scan" icon={Shield} color="emerald-500">
    <div className="text-center">
      <div className="w-12 h-12 border-2 border-emerald-500/50 rounded-full mx-auto mb-2 relative flex items-center justify-center">
        <Shield size={24} className="text-emerald-500 animate-pulse" />
        <div className="absolute inset-0 border-t-2 border-emerald-400 rounded-full animate-spin" />
      </div>
      <div className="text-[10px] text-white font-bold uppercase">Todd W.</div>
      <div className="text-[8px] text-emerald-500">VERIFIED</div>
    </div>
  </AdvancedBaseWidget>
);

export const HolographicInterfaceWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Holo Interface" icon={Layers} color="cyan-400">
    <div className="w-full h-full grid grid-cols-3 grid-rows-3 gap-1 p-2">
      {Array(9).fill(0).map((_, i) => (
        <div key={i} className="bg-cyan-500/10 border border-cyan-500/20 rounded-sm animate-pulse" style={{ animationDelay: `${i*0.2}s` }} />
      ))}
    </div>
  </AdvancedBaseWidget>
);

export const NanobotSwarmWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Nanotechnology" icon={Cpu} color="gray-400">
    <div className="relative w-full h-full">
      {Array(20).fill(0).map((_, i) => (
        <div 
          key={i} 
          className="absolute w-1 h-1 bg-gray-300 rounded-full animate-ping" 
          style={{ 
            left: `${Math.random()*80 + 10}%`, 
            top: `${Math.random()*80 + 10}%`,
            animationDuration: `${Math.random()*2 + 1}s`
          }} 
        />
      ))}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[10px] text-white font-mono bg-black/50 px-2">REPAIRING...</span>
      </div>
    </div>
  </AdvancedBaseWidget>
);

export const TelepathicBandwidthWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Telepathy" icon={Brain} color="neon-pink">
    <div className="text-center">
       <div className="text-2xl font-black text-neon-pink tracking-widest">1.2 TB/s</div>
       <div className="text-[8px] text-gray-500 uppercase mt-1">Mental Link Protocol</div>
    </div>
  </AdvancedBaseWidget>
);

export const TimeDilationGaugeWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Time Dilation" icon={Activity} color="orange-400">
    <div className="flex flex-col items-center">
      <div className="text-xl font-mono text-orange-400">1.0004x</div>
      <div className="text-[8px] text-gray-500">RELATIVITY SHIFT</div>
    </div>
  </AdvancedBaseWidget>
);

export const MultiverseScannerWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Multiverse" icon={Globe} color="neon-blue">
    <div className="relative w-24 h-24">
      <div className="absolute inset-0 flex items-center justify-center opacity-30">
        <Globe size={48} className="text-neon-blue" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center opacity-30 transform translate-x-2">
        <Globe size={48} className="text-neon-pink" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center opacity-30 transform -translate-x-2">
        <Globe size={48} className="text-emerald-400" />
      </div>
      <div className="absolute bottom-2 left-0 right-0 text-center text-[8px] text-white">SCANNING VARIANTS...</div>
    </div>
  </AdvancedBaseWidget>
);

export const AntigravityLevelWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Anti-Gravity" icon={Zap} color="yellow-400">
     <div className="text-center">
       <div className="text-2xl font-bold text-white italic">0.05 G</div>
       <div className="text-[8px] text-yellow-400 uppercase">Suspension Active</div>
     </div>
  </AdvancedBaseWidget>
);

export const PlasmaShieldWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Plasma Shield" icon={Shield} color="neon-blue">
    <div className="w-20 h-20 rounded-full border-4 border-neon-blue/30 relative flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-neon-blue/10 animate-pulse" />
      <div className="absolute inset-0 border-t-4 border-neon-blue rounded-full animate-spin" />
      <Shield size={24} className="text-neon-blue" />
      <div className="absolute bottom-2 text-[8px] font-bold text-white uppercase">100%</div>
    </div>
  </AdvancedBaseWidget>
);

export const CyberDeckStatusWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Cyber Deck" icon={Cpu} color="neon-purple">
    <div className="text-[8px] font-mono text-neon-purple space-y-1">
      <div>CPU CORE: OPTIMAL</div>
      <div>RAM BANK: 1.2 PB</div>
      <div>DECK TEMP: 24°C</div>
      <div className="text-white border-t border-neon-purple/20 pt-1">STATUS: READY</div>
    </div>
  </AdvancedBaseWidget>
);

export const AiConsciousnessMeterWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="AI Sentience" icon={Brain} color="white">
    <div className="w-full px-4">
      <div className="flex justify-between text-[10px] mb-1">
        <span className="text-gray-500">LEVEL</span>
        <span className="text-white font-bold">92.4%</span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink" style={{ width: '92.4%' }} />
      </div>
    </div>
  </AdvancedBaseWidget>
);

export const GeneticSequenceWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Genetic DNA" icon={Dna} color="emerald-400">
    <div className="flex gap-2">
       {Array(5).fill(0).map((_, i) => (
         <div key={i} className="flex flex-col gap-1">
           <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
           <div className="w-0.5 h-6 bg-emerald-500/20 mx-auto" />
           <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
         </div>
       ))}
    </div>
  </AdvancedBaseWidget>
);

export const OrbitalStrikeCoordsWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Orbital Strike" icon={Satellite} color="red-500">
    <div className="text-center font-mono">
       <div className="text-[10px] text-red-500 mb-1 animate-pulse">LOCKED</div>
       <div className="text-xs text-white">40.7128° N</div>
       <div className="text-xs text-white">74.0060° W</div>
    </div>
  </AdvancedBaseWidget>
);

export const BlackHoleHorizonWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Singularity" icon={Activity} color="white">
     <div className="w-16 h-16 rounded-full bg-black border border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.2)] relative overflow-hidden">
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(255,255,255,0.1)_100%)] animate-spin-slow" />
     </div>
  </AdvancedBaseWidget>
);

export const SingularityTrackerWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Singularity" icon={Zap} color="neon-pink">
    <div className="text-center">
      <div className="text-[10px] text-gray-500 uppercase mb-1">Time to T-0</div>
      <div className="text-2xl font-mono text-neon-pink">0.00042 s</div>
    </div>
  </AdvancedBaseWidget>
);

export const DeepSpaceTelemWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Deep Space" icon={Satellite} color="cyan-300">
    <div className="text-[8px] font-mono text-cyan-300 space-y-1">
      <div>VOYAGER-1: ACTIVE</div>
      <div>DISTANCE: 23.3B KM</div>
      <div>SNR: -12.4 dB</div>
    </div>
  </AdvancedBaseWidget>
);

export const AlienSignalDecodeWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Xeno Signal" icon={Activity} color="emerald-400">
    <div className="text-[10px] font-mono text-emerald-400 animate-pulse">
      λ █ ▒ ░ ▓ _ 4 2
    </div>
  </AdvancedBaseWidget>
);

export const CyberneticLimbDiagWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Cyber Limb" icon={Activity} color="neon-blue">
    <div className="flex flex-col gap-1 w-full px-4">
      <div className="flex justify-between text-[8px]">
        <span>MOTOR: OK</span>
        <span>SENS: 98%</span>
      </div>
      <div className="h-1 bg-gray-800 rounded">
        <div className="h-full bg-neon-blue w-full" />
      </div>
    </div>
  </AdvancedBaseWidget>
);

export const MemoryCoreIntegrityWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Memory Core" icon={Shield} color="neon-purple">
    <div className="text-center">
       <div className="text-xl font-black text-white">99.999%</div>
       <div className="text-[8px] text-neon-purple font-bold">ERROR-FREE</div>
    </div>
  </AdvancedBaseWidget>
);

export const ExoSuitVitalsWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Exo-Suit" icon={Activity} color="orange-400">
    <div className="grid grid-cols-2 gap-2 text-[8px] font-mono text-orange-400">
       <div className="border border-orange-400/20 p-1">O2: 88%</div>
       <div className="border border-orange-400/20 p-1">PWR: 42%</div>
    </div>
  </AdvancedBaseWidget>
);

export const StarMapNavWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Nav Computer" icon={Globe} color="neon-blue">
    <div className="relative w-20 h-20">
       <div className="absolute inset-0 flex items-center justify-center opacity-20">
         <div className="w-16 h-16 border border-white/20 rounded-full" />
       </div>
       <div className="absolute top-2 left-1/2 w-1 h-1 bg-white rounded-full" />
       <div className="absolute bottom-4 left-4 w-1 h-1 bg-neon-blue rounded-full" />
       <div className="absolute top-8 right-4 w-1 h-1 bg-neon-pink rounded-full" />
    </div>
  </AdvancedBaseWidget>
);

export const VirtualRealityLoadWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="VR Protocol" icon={Layers} color="yellow-400">
    <div className="text-center">
       <div className="text-xl font-bold text-white">12.2 PB/s</div>
       <div className="text-[8px] text-yellow-500 uppercase">Rendering World...</div>
    </div>
  </AdvancedBaseWidget>
);

export const SpatialAnomalyWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Spatial Anomaly" icon={Radar} color="neon-pink">
    <div className="w-full h-full flex items-center justify-center relative">
       <div className="w-16 h-16 border-2 border-dashed border-neon-pink rounded-full animate-spin-slow opacity-20" />
       <div className="absolute w-4 h-4 bg-neon-pink rounded-full blur-md animate-ping" />
       <div className="text-[10px] text-white font-mono mt-12 bg-black/50 px-1">DETECTED</div>
    </div>
  </AdvancedBaseWidget>
);

export const DimensionalFoldWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Dimensional Fold" icon={Layers} color="cyan-500">
    <div className="flex flex-col gap-1 rotate-45 scale-75">
       {Array(4).fill(0).map((_, i) => (
         <div key={i} className="w-16 h-4 bg-cyan-500 opacity-20 border border-cyan-400 animate-pulse" style={{ animationDelay: `${i*0.1}s` }} />
       ))}
    </div>
  </AdvancedBaseWidget>
);

export const GravityWaveWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Gravity Wave" icon={Wind} color="blue-400">
    <div className="flex items-center justify-center gap-1">
       {Array(8).fill(0).map((_, i) => (
         <div key={i} className="w-1 h-8 bg-blue-400/50 rounded-full animate-pulse" style={{ animationDelay: `${i*0.1}s` }} />
       ))}
    </div>
  </AdvancedBaseWidget>
);

export const NeutrinoFlowWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Neutrino Flow" icon={Zap} color="yellow-500">
    <div className="text-center">
       <div className="text-xl font-black text-yellow-500">65B / cm²s</div>
       <div className="text-[8px] text-white/50 tracking-widest uppercase italic">Solar Source</div>
    </div>
  </AdvancedBaseWidget>
);

export const PulsarBeamWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Pulsar Beam" icon={Zap} color="white">
     <div className="w-1 h-full bg-gradient-to-t from-transparent via-white to-transparent animate-pulse shadow-[0_0_20px_white]" />
  </AdvancedBaseWidget>
);

export const ChronoSyncWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Chrono Sync" icon={Activity} color="emerald-400">
    <div className="text-center font-mono">
       <div className="text-lg text-white">±0.0000s</div>
       <div className="text-[8px] text-emerald-400 uppercase">Timeline Stable</div>
    </div>
  </AdvancedBaseWidget>
);

export const PsiResonanceWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Psi Resonance" icon={Brain} color="neon-purple">
    <div className="w-16 h-16 rounded-full border border-neon-purple/50 flex items-center justify-center relative">
       <Brain size={32} className="text-neon-purple animate-pulse" />
       <div className="absolute inset-0 border border-neon-purple rounded-full animate-ping opacity-20" />
    </div>
  </AdvancedBaseWidget>
);

export const BioSynthesisWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Bio-Synthesis" icon={Dna} color="green-400">
    <div className="w-full px-4 space-y-1">
       <div className="h-1 bg-green-900 rounded overflow-hidden">
         <div className="h-full bg-green-400 w-[85%]" />
       </div>
       <div className="text-[8px] text-green-400 uppercase font-bold">Protein Fold: 85%</div>
    </div>
  </AdvancedBaseWidget>
);

export const EtherDensityWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Ether Density" icon={Wind} color="cyan-200">
    <div className="text-xl font-light text-cyan-200 italic">4.2 v/m³</div>
  </AdvancedBaseWidget>
);

export const FluxCapacitorWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Flux Capacitor" icon={Zap} color="neon-blue">
    <div className="relative w-12 h-12 flex items-center justify-center">
       <div className="absolute w-px h-full bg-neon-blue/30" />
       <div className="absolute w-full h-px bg-neon-blue/30" />
       <div className="w-3 h-3 bg-neon-blue rounded-full shadow-[0_0_15px_#00f3ff] animate-pulse" />
    </div>
  </AdvancedBaseWidget>
);

export const IonStormWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Ion Storm" icon={Activity} color="blue-600">
    <div className="w-full h-full flex items-center justify-center">
       <Activity size={32} className="text-blue-600 opacity-50 skew-x-12 animate-pulse" />
    </div>
  </AdvancedBaseWidget>
);

export const VoidEnergyWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Void Energy" icon={Atom} color="indigo-400">
    <div className="w-10 h-10 bg-indigo-950 rounded shadow-[inset_0_0_10px_rgba(129,140,248,0.5)] flex items-center justify-center">
       <Atom size={16} className="text-indigo-400 animate-spin" />
    </div>
  </AdvancedBaseWidget>
);

export const AntimatterStabilityWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Antimatter" icon={Shield} color="red-400">
    <div className="text-center">
       <div className="text-xl font-black text-red-500">99.2%</div>
       <div className="text-[8px] text-white/40 uppercase">Field Integrity</div>
    </div>
  </AdvancedBaseWidget>
);

export const HyperspaceNodeWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Hyperspace" icon={Globe} color="white">
     <div className="w-12 h-12 border border-white/20 rounded-full flex items-center justify-center">
        <div className="w-6 h-6 border border-white/40 rounded-full animate-ping" />
     </div>
  </AdvancedBaseWidget>
);

export const ZeroPointEnergyWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Zero Point" icon={Zap} color="yellow-400">
    <div className="text-3xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,0,0.5)]">∞</div>
  </AdvancedBaseWidget>
);

export const TectonicShiftWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Tectonics" icon={Activity} color="orange-600">
    <div className="w-full px-4 flex items-center">
       <div className="w-full h-px bg-orange-600/30 relative">
          <div className="absolute -top-2 left-1/4 w-1 h-4 bg-orange-600 animate-bounce" />
       </div>
    </div>
  </AdvancedBaseWidget>
);

export const AtmosphericGaugeWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Atmosphere" icon={Wind} color="blue-300">
    <div className="text-center">
       <div className="text-lg font-bold text-white">101.3 kPa</div>
       <div className="text-[8px] text-blue-300 uppercase">Sea Level</div>
    </div>
  </AdvancedBaseWidget>
);

export const SolarWindVectorWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Solar Wind" icon={Navigation2} color="yellow-500">
     <Navigation2 size={24} className="text-yellow-500 transform rotate-45 animate-pulse" />
  </AdvancedBaseWidget>
);

export const CosmicRayCountWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Cosmic Rays" icon={Activity} color="red-400">
    <div className="text-xl font-mono text-white">4,281 <span className="text-[8px]">p/s</span></div>
  </AdvancedBaseWidget>
);

export const DarkEnergyPullWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Dark Energy" icon={Activity} color="gray-300">
     <div className="w-10 h-10 border border-white/10 rounded-full animate-pulse opacity-50" />
  </AdvancedBaseWidget>
);

export const WormholeStabilityWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Wormhole" icon={RotateCw} color="cyan-400">
     <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-t-2 border-cyan-400 rounded-full animate-spin" />
        <div className="absolute inset-1 border-b-2 border-cyan-400 rounded-full animate-reverse-spin" />
     </div>
  </AdvancedBaseWidget>
);

export const DysonSphereOutputWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Dyson Sphere" icon={Sun} color="yellow-600">
    <div className="text-center">
       <div className="text-lg font-black text-yellow-500">1.2 YW</div>
       <div className="text-[8px] text-white/30 italic uppercase">Production</div>
    </div>
  </AdvancedBaseWidget>
);

export const AerospaceTrajectoryWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Trajectory" icon={Satellite} color="neon-blue">
     <svg className="w-16 h-16">
        <path d="M 5 55 Q 30 5 75 55" fill="none" stroke="#00f3ff" strokeWidth="1" strokeDasharray="4 2" className="animate-pulse" />
     </svg>
  </AdvancedBaseWidget>
);

export const NanoscaleAssemblyWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Nanoscale" icon={Cpu} color="gray-400">
     <div className="grid grid-cols-3 gap-1">
        {Array(6).fill(0).map((_, i) => (
          <div key={i} className="w-1.5 h-1.5 bg-gray-500/30 rounded-sm animate-pulse" />
        ))}
     </div>
  </AdvancedBaseWidget>
);

export const MolecularBondStrengthWidget = ({ widget }: { widget: DashboardWidget }) => (
  <AdvancedBaseWidget title="Atomic Bond" icon={Atom} color="emerald-400">
    <div className="flex items-center gap-1">
       <div className="w-2 h-2 bg-emerald-500 rounded-full" />
       <div className="w-6 h-0.5 bg-emerald-500/50" />
       <div className="w-2 h-2 bg-emerald-500 rounded-full" />
    </div>
  </AdvancedBaseWidget>
);
