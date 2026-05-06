export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'queued' | 'validated' | 'assigned' | 'executing' | 'monitoring' | 'completed' | 'failed' | 'analyzed' | 'feedback_loop';
export type AgentType = 'Recon' | 'Build' | 'Design' | 'Logic' | 'Search' | 'Memory' | 'Defense' | 'Optimization';

export interface OpenClawAgent {
  id: string;
  name: string;
  type: AgentType;
  status: 'healthy' | 'processing' | 'stalled' | 'critical';
  health: number; 
  throughput: number;
  activeTaskIds: string[];
  successRate: number;
  confidence: number;
  load: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus | 'pending' | 'active' | 'completed' | 'failed';
  priority: TaskPriority;
  tier: 1 | 2 | 3 | 4 | 5;
  assignedTo: string;
  progress: number;
  createdAt: number;
  dependencies?: string[];
}

export interface UITheme {
  primaryColor: string;
  secondaryColor: string;
  glowIntensity: number;
  pathwayComplexity: number;
  coreDistortion: number;
  particleDensity: number;
  impulseSpeed: number;
  scanlineIntensity: number;
}

export interface BrainState {
  isThinking: boolean;
  activityLevel: number; // 0 to 1
  mood: 'analytical' | 'creative' | 'efficient' | 'learning' | 'omega' | 'clare_active';
  lastResponse?: string;
  voiceEnabled: boolean;
  isListening: boolean;
  isAdvancedMode: boolean;
  evolutionVersion: string;
  installedModules: string[];
  theme: UITheme;
  workspaceLayout: Record<string, { x: number, y: number, minimized: boolean }>;
  fps: number;
  gpuLoad: number;
  isOmegaMode: boolean;
  activeBrainRegion: 'frontal' | 'parietal' | 'occipital' | 'temporal' | 'none';
}

export interface Memory {
  id: string;
  type: 'short-term' | 'long-term' | 'episodic' | 'semantic';
  key: string;
  value: string;
  relevance: number;
}
