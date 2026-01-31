'use client';

import React, { useState } from 'react';
import type { InteractiveNode } from '@/types';
import { MessageSquare, HelpCircle, Hand, Mic, Layers } from 'lucide-react';

interface NodeMarkerProps {
  node: InteractiveNode;
  duration: number;
  onClick: () => void;
  isCompleted?: boolean;
}

export function NodeMarker({ node, duration, onClick, isCompleted }: NodeMarkerProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const position = (node.timestamp / duration) * 100;

  const getActivityIcon = () => {
    switch (node.activity.type) {
      case 'quiz':
        return <HelpCircle className="w-3 h-3" />;
      case 'discussion':
        return <MessageSquare className="w-3 h-3" />;
      case 'gesture':
        return <Hand className="w-3 h-3" />;
      case 'speech':
        return <Mic className="w-3 h-3" />;
      case 'combined':
        return <Layers className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={`node-marker ${isCompleted ? 'bg-green-500' : ''}`}
      style={{ left: `${position}%`, top: '50%' }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div className="absolute inset-0 flex items-center justify-center text-white">
        {getActivityIcon()}
      </div>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 rounded-lg shadow-lg z-50 text-xs">
          <div className="font-semibold text-white mb-1">{node.title}</div>
          <div className="text-gray-400 mb-1">{formatTime(node.timestamp)}</div>
          <div className="text-gray-300 text-[10px]">{node.description}</div>
          <div className="mt-1 flex items-center gap-1">
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] ${
                node.isRequired
                  ? 'bg-ted-red text-white'
                  : 'bg-gray-700 text-gray-300'
              }`}
            >
              {node.isRequired ? 'Required' : 'Optional'}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-gray-700 text-gray-300 text-[10px] capitalize">
              {node.activity.type}
            </span>
          </div>
          {/* Tooltip arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-gray-900" />
        </div>
      )}
    </div>
  );
}
