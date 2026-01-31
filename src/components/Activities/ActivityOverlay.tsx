'use client';

import React from 'react';
import { X, SkipForward } from 'lucide-react';
import type { InteractiveNode } from '@/types';
import { QuizActivity } from './QuizActivity';
import { DiscussionActivity } from './DiscussionActivity';
import { GestureActivity } from './GestureActivity';
import { SpeechActivity } from './SpeechActivity';
import { ReflectionActivity } from './ReflectionActivity';

interface ActivityOverlayProps {
  node: InteractiveNode;
  onComplete: (result?: Record<string, unknown>) => void;
  onSkip?: () => void;
}

export function ActivityOverlay({ node, onComplete, onSkip }: ActivityOverlayProps) {
  const renderActivity = () => {
    const { activity } = node;

    switch (activity.type) {
      case 'quiz':
        return (
          <QuizActivity
            config={activity.config as any}
            onComplete={onComplete}
          />
        );
      case 'discussion':
        return (
          <DiscussionActivity
            config={activity.config as any}
            videoContext={node.description}
            onComplete={onComplete}
          />
        );
      case 'gesture':
        return (
          <GestureActivity
            config={activity.config as any}
            onComplete={onComplete}
          />
        );
      case 'speech':
        return (
          <SpeechActivity
            config={activity.config as any}
            onComplete={onComplete}
          />
        );
      case 'reflection':
        return (
          <ReflectionActivity
            config={activity.config as any}
            onComplete={onComplete}
          />
        );
      case 'combined':
        // For combined activities, we could implement a stepper
        return (
          <div className="text-center">
            <p className="text-gray-400">Combined activity coming soon</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="activity-overlay">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">{node.title}</h2>
            <p className="text-gray-400 mt-1">{node.description}</p>
          </div>
          <div className="flex items-center gap-2">
            {!node.isRequired && onSkip && (
              <button
                onClick={onSkip}
                className="flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-white transition-colors"
              >
                <SkipForward className="w-4 h-4" />
                Skip
              </button>
            )}
            {!node.isRequired && (
              <button
                onClick={() => onComplete()}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Activity Content */}
        <div className="card">{renderActivity()}</div>

        {/* Required Badge */}
        {node.isRequired && (
          <div className="mt-4 text-center text-sm text-gray-500">
            This activity is required to continue watching
          </div>
        )}
      </div>
    </div>
  );
}
