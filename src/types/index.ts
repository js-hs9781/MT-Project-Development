// Core types for the Interactive TED Video Platform

export interface Video {
  id: string;
  title: string;
  description: string;
  url: string; // YouTube or direct video URL
  thumbnailUrl: string;
  duration: number; // in seconds
  speaker: string;
  tags: string[];
  nodes: InteractiveNode[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InteractiveNode {
  id: string;
  videoId: string;
  timestamp: number; // in seconds - when to pause
  title: string;
  description: string;
  activity: Activity;
  isRequired: boolean;
  completionCriteria?: CompletionCriteria;
}

export type ActivityType =
  | 'quiz'
  | 'discussion'
  | 'reflection'
  | 'gesture'
  | 'speech'
  | 'combined';

export interface Activity {
  id: string;
  type: ActivityType;
  config: ActivityConfig;
}

export type ActivityConfig =
  | QuizConfig
  | DiscussionConfig
  | ReflectionConfig
  | GestureConfig
  | SpeechConfig
  | CombinedConfig;

// Quiz Activity
export interface QuizConfig {
  type: 'quiz';
  questions: QuizQuestion[];
  passingScore: number;
  showFeedback: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // index of correct option
  explanation?: string;
}

// AI Discussion Activity
export interface DiscussionConfig {
  type: 'discussion';
  prompt: string;
  systemContext: string; // Context for AI about the video content
  suggestedTopics: string[];
  minExchanges: number; // Minimum back-and-forth exchanges required
  aiPersonality: 'socratic' | 'supportive' | 'challenging' | 'neutral';
}

// Reflection Activity (text-based)
export interface ReflectionConfig {
  type: 'reflection';
  prompt: string;
  minWords: number;
  guidingQuestions: string[];
  useAIFeedback: boolean;
}

// Gesture Recognition Activity
export interface GestureConfig {
  type: 'gesture';
  instruction: string;
  targetGestures: GestureTarget[];
  timeLimit: number; // seconds
  showGuidance: boolean;
}

export interface GestureTarget {
  id: string;
  name: string;
  description: string;
  gestureType: 'thumbs_up' | 'wave' | 'point' | 'raise_hand' | 'custom';
  holdDuration?: number; // How long to hold the gesture
}

// Speech Recognition Activity
export interface SpeechConfig {
  type: 'speech';
  prompt: string;
  expectedKeywords?: string[]; // Optional keywords to detect
  minDuration: number; // Minimum speaking duration in seconds
  useAIAnalysis: boolean; // Use AI to analyze speech content
  language: string;
}

// Combined Activity (multiple interaction types)
export interface CombinedConfig {
  type: 'combined';
  activities: Activity[];
  sequence: 'sequential' | 'parallel';
}

// Completion Criteria
export interface CompletionCriteria {
  minScore?: number; // For quizzes
  minExchanges?: number; // For discussions
  requiredGestures?: string[]; // For gesture activities
  minSpeechDuration?: number; // For speech activities
}

// User Progress
export interface UserProgress {
  odId: string;
  videoId: string;
  completedNodes: string[];
  nodeResults: NodeResult[];
  overallProgress: number; // 0-100
  startedAt: Date;
  lastAccessedAt: Date;
}

export interface NodeResult {
  nodeId: string;
  completed: boolean;
  score?: number;
  attempts: number;
  responses: ActivityResponse[];
  completedAt?: Date;
}

export interface ActivityResponse {
  timestamp: Date;
  type: ActivityType;
  data: Record<string, unknown>;
}

// Chat Messages for AI Discussion
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

// Gesture Detection Result
export interface GestureDetectionResult {
  detected: boolean;
  gesture: string;
  confidence: number;
  landmarks?: HandLandmark[];
}

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

// Speech Recognition Result
export interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
  duration: number;
}

// Video Player State
export interface VideoPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackRate: number;
  isPaused: boolean;
  activeNode: InteractiveNode | null;
  showActivity: boolean;
}

// Editor State for creating/editing nodes
export interface NodeEditorState {
  isOpen: boolean;
  mode: 'create' | 'edit';
  currentNode: Partial<InteractiveNode> | null;
  selectedTimestamp: number;
}
