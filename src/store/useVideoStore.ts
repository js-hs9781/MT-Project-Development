import { create } from 'zustand';
import type {
  Video,
  InteractiveNode,
  VideoPlayerState,
  NodeEditorState,
  ChatMessage,
  UserProgress,
  NodeResult,
} from '@/types';

interface VideoStore {
  // Video State
  currentVideo: Video | null;
  videos: Video[];
  setCurrentVideo: (video: Video | null) => void;
  setVideos: (videos: Video[]) => void;
  addVideo: (video: Video) => void;
  updateVideo: (id: string, updates: Partial<Video>) => void;
  deleteVideo: (id: string) => void;

  // Player State
  playerState: VideoPlayerState;
  setPlayerState: (state: Partial<VideoPlayerState>) => void;
  setCurrentTime: (time: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setActiveNode: (node: InteractiveNode | null) => void;
  setShowActivity: (show: boolean) => void;

  // Node Management
  addNode: (videoId: string, node: InteractiveNode) => void;
  updateNode: (videoId: string, nodeId: string, updates: Partial<InteractiveNode>) => void;
  deleteNode: (videoId: string, nodeId: string) => void;

  // Node Editor State
  editorState: NodeEditorState;
  setEditorState: (state: Partial<NodeEditorState>) => void;
  openEditor: (mode: 'create' | 'edit', node?: Partial<InteractiveNode>) => void;
  closeEditor: () => void;

  // Chat State (for AI discussions)
  chatMessages: ChatMessage[];
  addChatMessage: (message: ChatMessage) => void;
  clearChatMessages: () => void;

  // User Progress
  userProgress: UserProgress | null;
  setUserProgress: (progress: UserProgress | null) => void;
  markNodeComplete: (nodeId: string, result: NodeResult) => void;

  // UI State
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  isWebcamActive: boolean;
  setIsWebcamActive: (active: boolean) => void;
}

export const useVideoStore = create<VideoStore>((set, get) => ({
  // Initial Video State
  currentVideo: null,
  videos: [],

  setCurrentVideo: (video) => set({ currentVideo: video }),
  setVideos: (videos) => set({ videos }),
  addVideo: (video) => set((state) => ({ videos: [...state.videos, video] })),
  updateVideo: (id, updates) =>
    set((state) => ({
      videos: state.videos.map((v) => (v.id === id ? { ...v, ...updates } : v)),
      currentVideo:
        state.currentVideo?.id === id
          ? { ...state.currentVideo, ...updates }
          : state.currentVideo,
    })),
  deleteVideo: (id) =>
    set((state) => ({
      videos: state.videos.filter((v) => v.id !== id),
      currentVideo: state.currentVideo?.id === id ? null : state.currentVideo,
    })),

  // Initial Player State
  playerState: {
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    playbackRate: 1,
    isPaused: false,
    activeNode: null,
    showActivity: false,
  },

  setPlayerState: (updates) =>
    set((state) => ({
      playerState: { ...state.playerState, ...updates },
    })),
  setCurrentTime: (time) =>
    set((state) => ({
      playerState: { ...state.playerState, currentTime: time },
    })),
  setIsPlaying: (isPlaying) =>
    set((state) => ({
      playerState: { ...state.playerState, isPlaying },
    })),
  setActiveNode: (node) =>
    set((state) => ({
      playerState: { ...state.playerState, activeNode: node },
    })),
  setShowActivity: (show) =>
    set((state) => ({
      playerState: { ...state.playerState, showActivity: show },
    })),

  // Node Management
  addNode: (videoId, node) =>
    set((state) => ({
      videos: state.videos.map((v) =>
        v.id === videoId ? { ...v, nodes: [...v.nodes, node] } : v
      ),
      currentVideo:
        state.currentVideo?.id === videoId
          ? { ...state.currentVideo, nodes: [...state.currentVideo.nodes, node] }
          : state.currentVideo,
    })),

  updateNode: (videoId, nodeId, updates) =>
    set((state) => {
      const updateNodes = (nodes: InteractiveNode[]) =>
        nodes.map((n) => (n.id === nodeId ? { ...n, ...updates } : n));

      return {
        videos: state.videos.map((v) =>
          v.id === videoId ? { ...v, nodes: updateNodes(v.nodes) } : v
        ),
        currentVideo:
          state.currentVideo?.id === videoId
            ? { ...state.currentVideo, nodes: updateNodes(state.currentVideo.nodes) }
            : state.currentVideo,
      };
    }),

  deleteNode: (videoId, nodeId) =>
    set((state) => {
      const filterNodes = (nodes: InteractiveNode[]) =>
        nodes.filter((n) => n.id !== nodeId);

      return {
        videos: state.videos.map((v) =>
          v.id === videoId ? { ...v, nodes: filterNodes(v.nodes) } : v
        ),
        currentVideo:
          state.currentVideo?.id === videoId
            ? { ...state.currentVideo, nodes: filterNodes(state.currentVideo.nodes) }
            : state.currentVideo,
      };
    }),

  // Editor State
  editorState: {
    isOpen: false,
    mode: 'create',
    currentNode: null,
    selectedTimestamp: 0,
  },

  setEditorState: (updates) =>
    set((state) => ({
      editorState: { ...state.editorState, ...updates },
    })),

  openEditor: (mode, node) =>
    set((state) => ({
      editorState: {
        isOpen: true,
        mode,
        currentNode: node || null,
        selectedTimestamp: node?.timestamp || state.playerState.currentTime,
      },
    })),

  closeEditor: () =>
    set({
      editorState: {
        isOpen: false,
        mode: 'create',
        currentNode: null,
        selectedTimestamp: 0,
      },
    }),

  // Chat State
  chatMessages: [],
  addChatMessage: (message) =>
    set((state) => ({
      chatMessages: [...state.chatMessages, message],
    })),
  clearChatMessages: () => set({ chatMessages: [] }),

  // User Progress
  userProgress: null,
  setUserProgress: (progress) => set({ userProgress: progress }),
  markNodeComplete: (nodeId, result) =>
    set((state) => {
      if (!state.userProgress) return state;

      const completedNodes = state.userProgress.completedNodes.includes(nodeId)
        ? state.userProgress.completedNodes
        : [...state.userProgress.completedNodes, nodeId];

      const nodeResults = state.userProgress.nodeResults.filter(
        (r) => r.nodeId !== nodeId
      );
      nodeResults.push(result);

      const totalNodes = state.currentVideo?.nodes.length || 1;
      const overallProgress = Math.round(
        (completedNodes.length / totalNodes) * 100
      );

      return {
        userProgress: {
          ...state.userProgress,
          completedNodes,
          nodeResults,
          overallProgress,
          lastAccessedAt: new Date(),
        },
      };
    }),

  // UI State
  isChatOpen: false,
  setIsChatOpen: (open) => set({ isChatOpen: open }),
  isWebcamActive: false,
  setIsWebcamActive: (active) => set({ isWebcamActive: active }),
}));
