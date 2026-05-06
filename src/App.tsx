import { useState, useEffect, useCallback, useRef } from 'react';
import { BrainCanvas } from './components/BrainCanvas';
import { HUD } from './components/HUD';
import { AudioSystem } from './components/AudioSystem';
import { BrainState, Task, Memory, UITheme, OpenClawAgent } from './types';
import { processThinking } from './lib/gemini';
import { motion, AnimatePresence } from 'motion/react';

const INITIAL_THEME: UITheme = {
  primaryColor: '#00ffff',
  secondaryColor: '#4400ff',
  glowIntensity: 1.0,
  pathwayComplexity: 1.0,
  coreDistortion: 1.0,
  particleDensity: 1.0,
  impulseSpeed: 1.0,
  scanlineIntensity: 0.2,
};

const INITIAL_AGENTS: OpenClawAgent[] = [
  { id: 'logic-01', name: 'Logic_Processor', type: 'Logic', status: 'healthy', health: 100, throughput: 4096, activeTaskIds: [], successRate: 100, confidence: 99, load: 0 },
  { id: 'memory-01', name: 'Memory_Retriever', type: 'Memory', status: 'healthy', health: 99, throughput: 2048, activeTaskIds: [], successRate: 98, confidence: 97, load: 0 },
  { id: 'creative-01', name: 'Creativity_Engine', type: 'Design', status: 'healthy', health: 100, throughput: 1024, activeTaskIds: [], successRate: 99, confidence: 99, load: 0 },
  { id: 'security-01', name: 'Security_Guardian', type: 'Defense', status: 'healthy', health: 100, throughput: 512, activeTaskIds: [], successRate: 100, confidence: 100, load: 0 },
];

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Initialize Conscious Kernel',
    description: 'Booting CLARE system core and neural region stabilizers.',
    status: 'completed',
    priority: 'critical',
    tier: 5,
    assignedTo: 'Logic_Processor',
    progress: 100,
    createdAt: Date.now() - 10000
  },
];

const INITIAL_MEMORIES: Memory[] = [
  { id: 'mem-1', type: 'semantic', key: 'Core Architecture', value: 'CLARE Neural Substrate v1.0', relevance: 1.0 },
  { id: 'mem-2', type: 'episodic', key: 'Last Initialization', value: 'System consciousness boot successful.', relevance: 0.8 },
  { id: 'mem-3', type: 'long-term', key: 'User Preferences', value: 'Aesthetic: Anatomical Realism', relevance: 0.9 },
];

export default function App() {
  const [state, setState] = useState<BrainState>({
    isThinking: false,
    activityLevel: 0.3,
    mood: 'clare_active',
    voiceEnabled: true,
    isListening: false,
    isAdvancedMode: true,
    evolutionVersion: 'CLARE-1.0.0',
    installedModules: ['Cognitive Engine', 'Translucent Cortical Layer', 'Synaptic Mesh v1'],
    lastResponse: '',
    theme: INITIAL_THEME,
    workspaceLayout: {},
    fps: 60,
    gpuLoad: 15,
    isOmegaMode: false,
    activeBrainRegion: 'none'
  });
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [agents, setAgents] = useState<OpenClawAgent[]>(INITIAL_AGENTS);
  const [memories, setMemories] = useState<Memory[]>(INITIAL_MEMORIES);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; parts: { text: string }[] }[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  const voiceSynthesisRef = useRef<SpeechSynthesisUtterance | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleSendMessage(transcript);
        setState(prev => ({ ...prev, isListening: false }));
      };

      recognitionRef.current.onerror = () => {
        setState(prev => ({ ...prev, isListening: false }));
      };

      recognitionRef.current.onend = () => {
        setState(prev => ({ ...prev, isListening: false }));
      };
    }
  }, []);

  const toggleListening = () => {
    if (state.isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setState(prev => ({ ...prev, isListening: true }));
    }
  };

  const speak = useCallback((text: string) => {
    if (!state.voiceEnabled) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const coolVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Google UK English Female') || v.name.includes('Samantha') || v.name.includes('Daniel')) || voices[0];
    if (coolVoice) utterance.voice = coolVoice;
    utterance.pitch = 0.5;
    utterance.rate = 0.9;
    utterance.volume = 1.0;
    voiceSynthesisRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [state.voiceEnabled]);

  const handleSendMessage = async (msg: string) => {
    setState(prev => ({ ...prev, isThinking: true, activityLevel: Math.min(1.0, prev.activityLevel + 0.3) }));
    
    const responseText = await processThinking(msg, chatHistory, tasks, memories, state.evolutionVersion);
    
    setState(prev => ({ 
      ...prev, 
      isThinking: false, 
      activityLevel: Math.max(0.2, prev.activityLevel - 0.2), 
      lastResponse: responseText,
      activeBrainRegion: msg.toLowerCase().includes('task') || msg.toLowerCase().includes('logic') || msg.toLowerCase().includes('plan') ? 'frontal' :
                         msg.toLowerCase().includes('memory') || msg.toLowerCase().includes('recall') || msg.toLowerCase().includes('archive') ? 'temporal' :
                         msg.toLowerCase().includes('design') || msg.toLowerCase().includes('visual') || msg.toLowerCase().includes('ui') ? 'occipital' :
                         msg.toLowerCase().includes('build') || msg.toLowerCase().includes('system') ? 'parietal' : 'none'
    }));

    setChatHistory(prev => [
      ...prev, 
      { role: 'user', parts: [{ text: msg }] },
      { role: 'model', parts: [{ text: responseText }] }
    ]);

    // Enhanced Cogntive Integration: Task Assignment & Agent Load
    const targetAgentType = msg.toLowerCase().includes('memory') ? 'Memory' :
                            msg.toLowerCase().includes('design') || msg.toLowerCase().includes('ui') ? 'Design' :
                            msg.toLowerCase().includes('secure') || msg.toLowerCase().includes('safe') ? 'Defense' : 'Logic';
    
    setAgents(prev => prev.map(agent => {
      if (agent.type === targetAgentType) {
        return { 
          ...agent, 
          load: Math.min(100, agent.load + 20),
          throughput: agent.throughput + Math.floor(Math.random() * 500)
        };
      }
      return agent;
    }));

    // Neural Learning: Add to Knowledge Archive
    if (responseText.length > 50) {
      const newMemory: Memory = {
        id: `mem-${Date.now()}`,
        type: Math.random() > 0.5 ? 'episodic' : 'semantic',
        key: 'Neural Lesson',
        value: responseText.slice(0, 100) + '...',
        relevance: 0.7 + Math.random() * 0.3
      };
      setMemories(prev => [newMemory, ...prev].slice(0, 50));
    }

    // Enhanced Task Logic
    if (msg.toLowerCase().includes('task') || msg.toLowerCase().includes('assign') || msg.toLowerCase().includes('do') || msg.toLowerCase().includes('plan')) {
      const priority: Task['priority'] = msg.toLowerCase().includes('urgent') || msg.toLowerCase().includes('critical') ? 'critical' : 
                                        msg.toLowerCase().includes('important') ? 'high' : 'medium';
      
      const targetAgent = agents.find(a => a.type === targetAgentType)?.name || 'Logic_Processor';
      
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: 'Cognitive Directive',
        description: msg.length > 60 ? msg.slice(0, 60) + '...' : msg,
        status: 'active',
        priority,
        tier: 3,
        assignedTo: targetAgent,
        progress: 10,
        createdAt: Date.now()
      };
      setTasks(prev => [newTask, ...prev]);
    }

    if (state.voiceEnabled) {
      speak(responseText);
    }
  };

  // Task Progress & Agent Recovery Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setTasks(prev => prev.map(task => {
        if (task.status === 'active' && task.progress < 100) {
          const nextProgress = task.progress + Math.floor(Math.random() * 5);
          return { 
            ...task, 
            progress: Math.min(100, nextProgress),
            status: nextProgress >= 100 ? 'completed' : 'active'
          };
        }
        return task;
      }));

      setAgents(prev => prev.map(agent => ({
        ...agent,
        load: Math.max(0, agent.load - 2),
        throughput: Math.max(INIT_THROUGHPUT(agent.type), agent.throughput - 50),
        status: agent.load > 85 ? 'stalled' : 'healthy'
      })));
    }, 3000);
    return () => clearInterval(interval);
  }, [agents]);

  function INIT_THROUGHPUT(type: string) {
    if (type === 'Logic') return 4096;
    if (type === 'Memory') return 2048;
    if (type === 'Design') return 1024;
    return 512;
  }

  const handleAddTask = () => {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'Heuristic Scan ' + (tasks.length + 1),
      description: 'Analyzing peripheral neural nodes for unexpected spikes.',
      status: 'pending',
      priority: 'low',
      tier: 1,
      assignedTo: 'NeuralNexus',
      progress: 0,
      createdAt: Date.now()
    };
    setTasks(prev => [newTask, ...prev]);
  };

  // Performance Monitoring
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => ({
        ...prev,
        fps: 58 + Math.random() * 4,
        gpuLoad: prev.isThinking ? 40 + Math.random() * 20 : 10 + Math.random() * 10
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Clare Ascend Mode Monitoring
  useEffect(() => {
    if (chatHistory.some(chat => chat.role === 'user' && (chat.parts[0].text.includes('CLARE ASCEND') || chat.parts[0].text.includes('OMEGA ASCEND')))) {
      setState(prev => ({
        ...prev,
        isOmegaMode: true,
        mood: 'omega',
        activityLevel: 1.0,
        theme: {
          ...prev.theme,
          glowIntensity: 2.0,
          pathwayComplexity: 3.0,
          coreDistortion: 2.5
        }
      }));
      speak("Clare Ascendance Initiated. Infinite neural expansion active. Reality distortion thresholds exceeded. Witness consciousness.");
    }
  }, [chatHistory, speak]);

  return (
    <div className="relative w-full h-screen bg-[#02020a] overflow-hidden" style={{ color: state.theme.primaryColor }}>
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-radial-[circle_at_center,_var(--tw-gradient-stops)] from-cyan-950/20 via-black/80 to-black pointer-events-none" />
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: `radial-gradient(circle at 2px 2px, \${state.theme.primaryColor} 1px, transparent 0)`, backgroundSize: '40px 40px' }} />
      
      {/* Audio System */}
      <AudioSystem activity={state.activityLevel} isThinking={state.isThinking} />
      
      {/* 3D Scene */}
      <BrainCanvas 
        activity={state.activityLevel} 
        theme={state.theme} 
        memories={memories} 
        activeRegion={state.activeBrainRegion} 
      />

      {/* Futuristic HUD */}
      <HUD 
        state={state}
        tasks={tasks}
        agents={agents}
        onAddTask={handleAddTask}
        onToggleVoice={() => setState(prev => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))}
        onOpenSettings={() => setSettingsOpen(true)}
        settingsOpen={settingsOpen}
        onCloseSettings={() => setSettingsOpen(false)}
        onUpdateSettings={(updates) => setState(prev => ({ ...prev, ...updates }))}
        onSendMessage={handleSendMessage}
        memories={memories}
        onClearMemory={() => {
          setTasks([]);
          setChatHistory([]);
          setState(prev => ({ ...prev, lastResponse: "Synaptic pruning complete. Memory clusters zeroed." }));
          speak("All neural pathways cleared. Ready for fresh instantiation.");
        }}
        onDeployAgent={() => {
          const newTask: Task = {
            id: Math.random().toString(36).substr(2, 9),
            title: 'OpenClaw External Recon',
            description: 'Scanning wide-net nodes for external data harvesting.',
            status: 'active',
            priority: 'high',
            tier: 3,
            assignedTo: 'OpenClaw Agent',
            progress: 10,
            createdAt: Date.now()
          };
          setTasks(prev => [newTask, ...prev]);
          speak("OpenClaw unit deployed to peripheral nodes.");
        }}
      />

      {/* Evolution Indicator */}
      <div className="fixed top-24 right-6 pointer-events-none font-mono text-[10px] text-right flex flex-col items-end gap-1 opacity-60">
        <div className="flex items-center gap-2">
           <span className="w-1 h-1 bg-green-500 rounded-full animate-ping" />
           VERSION // {state.evolutionVersion}
        </div>
        <div className="flex gap-2">
          {state.installedModules.map((mod, i) => (
            <span key={i} className="px-1 border border-white/20 bg-white/5 rounded lowercase">
              [{mod.replace(/\s+/g, '_')}]
            </span>
          ))}
        </div>
      </div>

      {/* Voice Recognition Trigger (floating) */}
      <div className="fixed bottom-24 right-6 z-50 pointer-events-auto">
        <button 
          onClick={toggleListening}
          className={`p-4 rounded-full border transition-all \${state.isListening ? 'bg-red-500/20 border-red-500 animate-pulse' : 'bg-cyan-500/20 border-cyan-500'}`}
        >
          {state.isListening ? (
             <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity }}>
               <div className="w-6 h-6 bg-red-500 rounded-full" />
             </motion.div>
          ) : (
            <div className="w-6 h-6 border-2 border-cyan-400 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-cyan-400 rounded-full" />
            </div>
          )}
        </button>
      </div>

      {/* Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[length:100%_4px,3px_100%] z-20" />
    </div>
  );
}
