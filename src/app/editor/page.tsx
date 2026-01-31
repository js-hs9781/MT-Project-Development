'use client';

import React, { useState, useRef, useCallback } from 'react';
import ReactPlayer from 'react-player';
import {
  Plus,
  Trash2,
  Save,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  HelpCircle,
  MessageSquare,
  Hand,
  Mic,
  PenLine,
  Clock,
  Settings,
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import type { InteractiveNode, ActivityType, Activity } from '@/types';

interface NodeDraft {
  id: string;
  timestamp: number;
  title: string;
  description: string;
  activityType: ActivityType;
  isRequired: boolean;
}

export default function EditorPage() {
  const playerRef = useRef<ReactPlayer>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [nodes, setNodes] = useState<NodeDraft[]>([]);
  const [selectedNode, setSelectedNode] = useState<NodeDraft | null>(null);
  const [showNodeEditor, setShowNodeEditor] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const handleLoadVideo = () => {
    if (videoUrl && ReactPlayer.canPlay(videoUrl)) {
      setIsVideoLoaded(true);
    }
  };

  const handleProgress = useCallback((state: { playedSeconds: number }) => {
    setCurrentTime(state.playedSeconds);
  }, []);

  const handleDuration = useCallback((dur: number) => {
    setDuration(dur);
  }, []);

  const seekTo = (seconds: number) => {
    playerRef.current?.seekTo(seconds, 'seconds');
  };

  const addNode = () => {
    const newNode: NodeDraft = {
      id: uuidv4(),
      timestamp: currentTime,
      title: '',
      description: '',
      activityType: 'quiz',
      isRequired: false,
    };
    setNodes([...nodes, newNode]);
    setSelectedNode(newNode);
    setShowNodeEditor(true);
  };

  const updateNode = (id: string, updates: Partial<NodeDraft>) => {
    setNodes(nodes.map((n) => (n.id === id ? { ...n, ...updates } : n)));
    if (selectedNode?.id === id) {
      setSelectedNode({ ...selectedNode, ...updates });
    }
  };

  const deleteNode = (id: string) => {
    setNodes(nodes.filter((n) => n.id !== id));
    if (selectedNode?.id === id) {
      setSelectedNode(null);
      setShowNodeEditor(false);
    }
  };

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'quiz':
        return <HelpCircle className="w-4 h-4" />;
      case 'discussion':
        return <MessageSquare className="w-4 h-4" />;
      case 'gesture':
        return <Hand className="w-4 h-4" />;
      case 'speech':
        return <Mic className="w-4 h-4" />;
      case 'reflection':
        return <PenLine className="w-4 h-4" />;
      default:
        return <HelpCircle className="w-4 h-4" />;
    }
  };

  const exportConfig = () => {
    const config = {
      videoUrl,
      nodes: nodes.map((node) => ({
        ...node,
        activity: {
          id: uuidv4(),
          type: node.activityType,
          config: getDefaultActivityConfig(node.activityType),
        },
      })),
    };
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'video-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const getDefaultActivityConfig = (type: ActivityType) => {
    switch (type) {
      case 'quiz':
        return {
          type: 'quiz',
          questions: [],
          passingScore: 70,
          showFeedback: true,
        };
      case 'discussion':
        return {
          type: 'discussion',
          prompt: '',
          systemContext: '',
          suggestedTopics: [],
          minExchanges: 3,
          aiPersonality: 'supportive',
        };
      case 'gesture':
        return {
          type: 'gesture',
          instruction: '',
          targetGestures: [],
          timeLimit: 30,
          showGuidance: true,
        };
      case 'speech':
        return {
          type: 'speech',
          prompt: '',
          expectedKeywords: [],
          minDuration: 30,
          useAIAnalysis: true,
          language: 'en-US',
        };
      case 'reflection':
        return {
          type: 'reflection',
          prompt: '',
          minWords: 50,
          guidingQuestions: [],
          useAIFeedback: true,
        };
      default:
        return {};
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Interactive Video Editor</h1>
          <p className="text-gray-400">
            Add interactive learning activities to any video
          </p>
        </div>

        {/* Video URL Input */}
        {!isVideoLoaded && (
          <div className="card max-w-2xl mx-auto">
            <h2 className="text-xl font-semibold mb-4">Load a Video</h2>
            <p className="text-gray-400 text-sm mb-4">
              Enter a YouTube URL or direct video link to get started
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="flex-1 px-4 py-3 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-ted-red"
              />
              <button
                onClick={handleLoadVideo}
                disabled={!videoUrl}
                className="btn-primary disabled:opacity-50"
              >
                Load Video
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Supports: YouTube, Vimeo, Facebook, SoundCloud, and direct video
              files
            </p>
          </div>
        )}

        {/* Editor Interface */}
        {isVideoLoaded && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Video Player Section */}
            <div className="lg:col-span-2 space-y-4">
              {/* Player */}
              <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                <ReactPlayer
                  ref={playerRef}
                  url={videoUrl}
                  playing={isPlaying}
                  width="100%"
                  height="100%"
                  onProgress={handleProgress}
                  onDuration={handleDuration}
                  progressInterval={100}
                />

                {/* Node markers on timeline preview */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
                  {nodes.map((node) => (
                    <div
                      key={node.id}
                      className="absolute top-0 w-2 h-2 bg-ted-red rounded-full -translate-y-1/2"
                      style={{
                        left: `${(node.timestamp / duration) * 100}%`,
                      }}
                      title={`${node.title || 'Untitled'} @ ${formatTime(node.timestamp)}`}
                    />
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-4">
                <button
                  onClick={() => seekTo(Math.max(0, currentTime - 10))}
                  className="p-2 hover:bg-gray-800 rounded"
                >
                  <SkipBack className="w-5 h-5" />
                </button>

                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-3 bg-ted-red rounded-full hover:bg-red-700"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6" />
                  )}
                </button>

                <button
                  onClick={() => seekTo(Math.min(duration, currentTime + 10))}
                  className="p-2 hover:bg-gray-800 rounded"
                >
                  <SkipForward className="w-5 h-5" />
                </button>

                <div className="flex-1">
                  <input
                    type="range"
                    min={0}
                    max={duration}
                    value={currentTime}
                    onChange={(e) => seekTo(Number(e.target.value))}
                    className="w-full accent-ted-red"
                  />
                </div>

                <span className="text-sm tabular-nums">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>

                <button
                  onClick={addNode}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Node Here
                </button>
              </div>

              {/* Timeline with nodes */}
              <div className="card">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-ted-red" />
                  Timeline
                </h3>
                <div className="relative h-16 bg-gray-800 rounded-lg">
                  {/* Time markers */}
                  <div className="absolute inset-x-0 top-0 flex justify-between px-2 text-xs text-gray-500">
                    <span>0:00</span>
                    <span>{formatTime(duration / 4)}</span>
                    <span>{formatTime(duration / 2)}</span>
                    <span>{formatTime((duration * 3) / 4)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>

                  {/* Playhead */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white"
                    style={{ left: `${(currentTime / duration) * 100}%` }}
                  />

                  {/* Nodes */}
                  {nodes.map((node) => (
                    <button
                      key={node.id}
                      onClick={() => {
                        setSelectedNode(node);
                        setShowNodeEditor(true);
                        seekTo(node.timestamp);
                      }}
                      className={`absolute top-8 transform -translate-x-1/2 p-1.5 rounded-full transition-all ${
                        selectedNode?.id === node.id
                          ? 'bg-ted-red scale-125'
                          : 'bg-gray-600 hover:bg-gray-500'
                      }`}
                      style={{
                        left: `${(node.timestamp / duration) * 100}%`,
                      }}
                    >
                      {getActivityIcon(node.activityType)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Node Editor Sidebar */}
            <div className="space-y-4">
              {/* Nodes List */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Interaction Nodes</h3>
                  <span className="text-sm text-gray-400">
                    {nodes.length} node{nodes.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {nodes.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Plus className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No nodes yet</p>
                    <p className="text-sm">
                      Click "Add Node Here" to create one
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {nodes
                      .sort((a, b) => a.timestamp - b.timestamp)
                      .map((node) => (
                        <button
                          key={node.id}
                          onClick={() => {
                            setSelectedNode(node);
                            setShowNodeEditor(true);
                            seekTo(node.timestamp);
                          }}
                          className={`w-full p-3 rounded-lg text-left transition-all ${
                            selectedNode?.id === node.id
                              ? 'bg-ted-red/20 border border-ted-red'
                              : 'bg-gray-800 hover:bg-gray-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {getActivityIcon(node.activityType)}
                            <span className="text-sm font-medium truncate">
                              {node.title || 'Untitled Node'}
                            </span>
                            <span className="text-xs text-gray-500 ml-auto">
                              {formatTime(node.timestamp)}
                            </span>
                          </div>
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {/* Node Editor Form */}
              {showNodeEditor && selectedNode && (
                <div className="card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Settings className="w-5 h-5 text-ted-red" />
                      Edit Node
                    </h3>
                    <button
                      onClick={() => deleteNode(selectedNode.id)}
                      className="p-2 text-red-500 hover:bg-red-500/20 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Title */}
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        value={selectedNode.title}
                        onChange={(e) =>
                          updateNode(selectedNode.id, { title: e.target.value })
                        }
                        placeholder="Activity title"
                        className="w-full px-3 py-2 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-ted-red"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Description
                      </label>
                      <textarea
                        value={selectedNode.description}
                        onChange={(e) =>
                          updateNode(selectedNode.id, {
                            description: e.target.value,
                          })
                        }
                        placeholder="Brief description of this activity"
                        rows={2}
                        className="w-full px-3 py-2 bg-gray-800 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ted-red"
                      />
                    </div>

                    {/* Activity Type */}
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Activity Type
                      </label>
                      <select
                        value={selectedNode.activityType}
                        onChange={(e) =>
                          updateNode(selectedNode.id, {
                            activityType: e.target.value as ActivityType,
                          })
                        }
                        className="w-full px-3 py-2 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-ted-red"
                      >
                        <option value="quiz">Quiz</option>
                        <option value="discussion">AI Discussion</option>
                        <option value="gesture">Gesture Recognition</option>
                        <option value="speech">Speech Activity</option>
                        <option value="reflection">Written Reflection</option>
                      </select>
                    </div>

                    {/* Timestamp */}
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Timestamp
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={Math.floor(selectedNode.timestamp)}
                          onChange={(e) =>
                            updateNode(selectedNode.id, {
                              timestamp: Number(e.target.value),
                            })
                          }
                          min={0}
                          max={duration}
                          className="flex-1 px-3 py-2 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-ted-red"
                        />
                        <span className="text-gray-400 text-sm">
                          {formatTime(selectedNode.timestamp)}
                        </span>
                      </div>
                    </div>

                    {/* Required */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedNode.isRequired}
                        onChange={(e) =>
                          updateNode(selectedNode.id, {
                            isRequired: e.target.checked,
                          })
                        }
                        className="w-4 h-4 accent-ted-red"
                      />
                      <span className="text-sm">
                        Required to complete video
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Export */}
              <button
                onClick={exportConfig}
                disabled={nodes.length === 0}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                Export Configuration
              </button>

              {/* Change Video */}
              <button
                onClick={() => {
                  setIsVideoLoaded(false);
                  setNodes([]);
                  setSelectedNode(null);
                }}
                className="btn-secondary w-full"
              >
                Change Video
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
