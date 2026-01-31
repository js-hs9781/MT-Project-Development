'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  User,
  BookOpen,
  CheckCircle,
  Circle,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';
import { InteractiveVideoPlayer } from '@/components/VideoPlayer/InteractiveVideoPlayer';
import { useVideoStore } from '@/store/useVideoStore';
import { sampleVideos, getVideoById } from '@/data/sampleVideos';
import type { InteractiveNode } from '@/types';

export default function WatchPage() {
  const params = useParams();
  const router = useRouter();
  const videoId = params.id as string;

  const {
    currentVideo,
    setCurrentVideo,
    playerState,
    userProgress,
    setUserProgress,
    isChatOpen,
    setIsChatOpen,
  } = useVideoStore();

  const [showSidebar, setShowSidebar] = useState(true);

  // Load video on mount
  useEffect(() => {
    const video = getVideoById(videoId);
    if (video) {
      setCurrentVideo(video);
      // Initialize user progress
      setUserProgress({
        odId: 'user-1', // Would come from auth in real app
        videoId: video.id,
        completedNodes: [],
        nodeResults: [],
        overallProgress: 0,
        startedAt: new Date(),
        lastAccessedAt: new Date(),
      });
    } else {
      router.push('/library');
    }
  }, [videoId, setCurrentVideo, setUserProgress, router]);

  if (!currentVideo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading video...</div>
      </div>
    );
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const formatTimestamp = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'quiz':
        return '📝';
      case 'discussion':
        return '💬';
      case 'gesture':
        return '🖐️';
      case 'speech':
        return '🎤';
      case 'reflection':
        return '✍️';
      default:
        return '📌';
    }
  };

  const isNodeCompleted = (nodeId: string) => {
    return userProgress?.completedNodes.includes(nodeId) || false;
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Top Navigation */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-3">
        <div className="container mx-auto flex items-center justify-between">
          <Link
            href="/library"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Library</span>
          </Link>

          <div className="flex items-center gap-4">
            {/* Progress indicator */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-400">Progress:</span>
              <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-ted-red transition-all"
                  style={{ width: `${userProgress?.overallProgress || 0}%` }}
                />
              </div>
              <span className="text-white font-medium">
                {userProgress?.overallProgress || 0}%
              </span>
            </div>

            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="btn-secondary text-sm"
            >
              {showSidebar ? 'Hide' : 'Show'} Activities
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex">
        {/* Video Section */}
        <div className={`flex-1 transition-all ${showSidebar ? 'mr-80' : ''}`}>
          <div className="p-4">
            {/* Video Player */}
            <div className="max-w-5xl mx-auto">
              <InteractiveVideoPlayer
                videoUrl={currentVideo.url}
                onNodeTrigger={(node) => {
                  console.log('Node triggered:', node);
                }}
              />

              {/* Video Info */}
              <div className="mt-6">
                <h1 className="text-2xl font-bold mb-2">{currentVideo.title}</h1>

                <div className="flex flex-wrap items-center gap-4 text-gray-400 text-sm mb-4">
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>{currentVideo.speaker}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatDuration(currentVideo.duration)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{currentVideo.nodes.length} interactive activities</span>
                  </div>
                </div>

                <p className="text-gray-300 mb-4">{currentVideo.description}</p>

                <div className="flex flex-wrap gap-2">
                  {currentVideo.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Activities List */}
        {showSidebar && (
          <div className="fixed right-0 top-[57px] bottom-0 w-80 bg-gray-900 border-l border-gray-800 overflow-y-auto">
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-ted-red" />
                Interactive Activities
              </h2>

              <div className="space-y-3">
                {currentVideo.nodes
                  .sort((a, b) => a.timestamp - b.timestamp)
                  .map((node, index) => (
                    <ActivityItem
                      key={node.id}
                      node={node}
                      index={index + 1}
                      isCompleted={isNodeCompleted(node.id)}
                      isActive={playerState.activeNode?.id === node.id}
                      currentTime={playerState.currentTime}
                      formatTimestamp={formatTimestamp}
                      getActivityIcon={getActivityIcon}
                    />
                  ))}
              </div>

              {/* Legend */}
              <div className="mt-6 pt-4 border-t border-gray-800">
                <h3 className="text-sm font-medium text-gray-400 mb-3">
                  Activity Types
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <span>📝</span> Quiz
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <span>💬</span> AI Discussion
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <span>🖐️</span> Gesture Recognition
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <span>🎤</span> Speech Activity
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <span>✍️</span> Written Reflection
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityItem({
  node,
  index,
  isCompleted,
  isActive,
  currentTime,
  formatTimestamp,
  getActivityIcon,
}: {
  node: InteractiveNode;
  index: number;
  isCompleted: boolean;
  isActive: boolean;
  currentTime: number;
  formatTimestamp: (seconds: number) => string;
  getActivityIcon: (type: string) => string;
}) {
  const isPast = currentTime > node.timestamp;
  const isUpcoming = !isPast && !isActive;

  return (
    <div
      className={`p-3 rounded-lg border transition-all ${
        isActive
          ? 'bg-ted-red/20 border-ted-red'
          : isCompleted
          ? 'bg-green-500/10 border-green-500/30'
          : isPast
          ? 'bg-gray-800/50 border-gray-700'
          : 'bg-gray-800 border-gray-700 hover:border-gray-600'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Status icon */}
        <div className="flex-shrink-0 mt-0.5">
          {isCompleted ? (
            <CheckCircle className="w-5 h-5 text-green-500" />
          ) : isActive ? (
            <div className="w-5 h-5 bg-ted-red rounded-full animate-pulse" />
          ) : (
            <Circle className="w-5 h-5 text-gray-500" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{getActivityIcon(node.activity.type)}</span>
            <span className="text-xs text-gray-500">
              {formatTimestamp(node.timestamp)}
            </span>
            {node.isRequired && (
              <span className="px-1.5 py-0.5 bg-ted-red/20 text-ted-red text-[10px] rounded">
                Required
              </span>
            )}
          </div>

          <h4 className="font-medium text-sm mb-1 truncate">{node.title}</h4>
          <p className="text-xs text-gray-400 line-clamp-2">{node.description}</p>
        </div>

        <ChevronRight className="w-4 h-4 text-gray-500 flex-shrink-0" />
      </div>
    </div>
  );
}
