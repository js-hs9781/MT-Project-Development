'use client';

import React, { useRef, useEffect, useCallback, useState } from 'react';
import ReactPlayer from 'react-player';
import { Play, Pause, Volume2, VolumeX, Maximize, Settings } from 'lucide-react';
import { useVideoStore } from '@/store/useVideoStore';
import type { InteractiveNode } from '@/types';
import { NodeMarker } from './NodeMarker';
import { ActivityOverlay } from '../Activities/ActivityOverlay';

interface InteractiveVideoPlayerProps {
  videoUrl: string;
  onNodeTrigger?: (node: InteractiveNode) => void;
}

export function InteractiveVideoPlayer({
  videoUrl,
  onNodeTrigger,
}: InteractiveVideoPlayerProps) {
  const playerRef = useRef<ReactPlayer>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout>();

  const {
    currentVideo,
    playerState,
    setPlayerState,
    setCurrentTime,
    setIsPlaying,
    setActiveNode,
    setShowActivity,
  } = useVideoStore();

  const { isPlaying, currentTime, duration, volume, activeNode, showActivity } =
    playerState;

  // Check for nodes when time updates
  const checkForNodes = useCallback(
    (time: number) => {
      if (!currentVideo || showActivity) return;

      const nodes = currentVideo.nodes;
      const triggeredNode = nodes.find(
        (node) =>
          Math.abs(node.timestamp - time) < 0.5 && // Within 0.5 seconds
          !playerState.activeNode // Not already showing an activity
      );

      if (triggeredNode) {
        setIsPlaying(false);
        setActiveNode(triggeredNode);
        setShowActivity(true);
        onNodeTrigger?.(triggeredNode);
      }
    },
    [currentVideo, showActivity, playerState.activeNode, setIsPlaying, setActiveNode, setShowActivity, onNodeTrigger]
  );

  // Handle progress updates
  const handleProgress = useCallback(
    (state: { played: number; playedSeconds: number; loaded: number }) => {
      if (!showActivity) {
        setCurrentTime(state.playedSeconds);
        checkForNodes(state.playedSeconds);
      }
    },
    [setCurrentTime, checkForNodes, showActivity]
  );

  // Handle duration
  const handleDuration = useCallback(
    (dur: number) => {
      setPlayerState({ duration: dur });
    },
    [setPlayerState]
  );

  // Toggle play/pause
  const togglePlay = useCallback(() => {
    if (showActivity) return;
    setIsPlaying(!isPlaying);
  }, [isPlaying, showActivity, setIsPlaying]);

  // Seek to position
  const handleSeek = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!progressBarRef.current || !playerRef.current || showActivity) return;

      const rect = progressBarRef.current.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      const seekTime = pos * duration;

      playerRef.current.seekTo(seekTime, 'seconds');
      setCurrentTime(seekTime);
    },
    [duration, showActivity, setCurrentTime]
  );

  // Handle volume
  const toggleMute = useCallback(() => {
    setPlayerState({ volume: volume === 0 ? 1 : 0 });
  }, [volume, setPlayerState]);

  // Handle fullscreen
  const toggleFullscreen = useCallback(() => {
    const container = document.querySelector('.video-container');
    if (container) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        container.requestFullscreen();
      }
    }
  }, []);

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle activity completion
  const handleActivityComplete = useCallback(() => {
    setShowActivity(false);
    setActiveNode(null);
    setIsPlaying(true);
  }, [setShowActivity, setActiveNode, setIsPlaying]);

  // Auto-hide controls
  useEffect(() => {
    const handleMouseMove = () => {
      setShowControls(true);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      controlsTimeoutRef.current = setTimeout(() => {
        if (isPlaying && !showActivity) {
          setShowControls(false);
        }
      }, 3000);
    };

    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying, showActivity]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showActivity) return;

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          playerRef.current?.seekTo(Math.max(0, currentTime - 10), 'seconds');
          break;
        case 'ArrowRight':
          e.preventDefault();
          playerRef.current?.seekTo(Math.min(duration, currentTime + 10), 'seconds');
          break;
        case 'm':
          toggleMute();
          break;
        case 'f':
          toggleFullscreen();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTime, duration, showActivity, togglePlay, toggleMute, toggleFullscreen]);

  return (
    <div
      className="video-container relative"
      onMouseMove={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Video Player */}
      <ReactPlayer
        ref={playerRef}
        url={videoUrl}
        playing={isPlaying && !showActivity}
        volume={volume}
        width="100%"
        height="100%"
        onProgress={handleProgress}
        onDuration={handleDuration}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        progressInterval={100}
        config={{
          youtube: {
            playerVars: {
              modestbranding: 1,
              rel: 0,
            },
          },
        }}
      />

      {/* Activity Overlay */}
      {showActivity && activeNode && (
        <ActivityOverlay
          node={activeNode}
          onComplete={handleActivityComplete}
          onSkip={handleActivityComplete}
        />
      )}

      {/* Controls Overlay */}
      <div
        className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Center Play Button */}
        {!isPlaying && !showActivity && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="w-20 h-20 bg-ted-red rounded-full flex items-center justify-center hover:bg-red-700 transition-colors">
              <Play className="w-10 h-10 text-white ml-1" fill="white" />
            </div>
          </button>
        )}

        {/* Bottom Controls */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          {/* Progress Bar with Node Markers */}
          <div className="relative mb-3">
            <div
              ref={progressBarRef}
              className="timeline group"
              onClick={handleSeek}
            >
              <div
                className="timeline-progress"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />

              {/* Node Markers */}
              {currentVideo?.nodes.map((node) => (
                <NodeMarker
                  key={node.id}
                  node={node}
                  duration={duration}
                  onClick={() => {
                    if (!showActivity) {
                      playerRef.current?.seekTo(node.timestamp, 'seconds');
                    }
                  }}
                />
              ))}
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={togglePlay}
                className="hover:text-ted-red transition-colors"
                disabled={showActivity}
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6" />
                )}
              </button>

              <button
                onClick={toggleMute}
                className="hover:text-ted-red transition-colors"
              >
                {volume === 0 ? (
                  <VolumeX className="w-6 h-6" />
                ) : (
                  <Volume2 className="w-6 h-6" />
                )}
              </button>

              <span className="text-sm">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button className="hover:text-ted-red transition-colors">
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={toggleFullscreen}
                className="hover:text-ted-red transition-colors"
              >
                <Maximize className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
