export interface ComponentDetail {
  id: string;
  name: string;
  layer: 'hardware' | 'kernel' | 'system' | 'user' | 'network' | 'distro' | 'firmware';
  whatItDoes: string;
  whyNeeded: string;
  realWorldExample: string;
  keySpecs?: string[];
  diagnosticCommand?: string;
}

export interface AnimationStep {
  stepNumber: number;
  title: string;
  badge?: string;
  shortDesc: string;
  explanation: string;
  realWorldExample: string;
  technicalDetails: string[];
  commands?: { cmd: string; explanation: string; output?: string }[];
  activeComponentIds: string[];
  activeConnectionIds: string[];
  flowPackets?: { from: string; to: string; label: string }[];
  stateData?: any;
}

export interface AnimationScene {
  id: string;
  sceneNumber: number;
  title: string;
  subtitle: string;
  steps: AnimationStep[];
}

export interface KnowledgeCheckQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SubtopicData {
  id: string;
  number: number;
  title: string;
  tagline: string;
  learningObjectives: string[];
  scenes: AnimationScene[];
  commonMistakes: { mistake: string; correction: string; why: string }[];
  knowledgeCheck: KnowledgeCheckQuestion[];
  practicalAssignment: {
    title: string;
    scenario: string;
    tasks: string[];
    deliverable: string;
    expectedCommand: string;
  };
}
