'use client';

import React, { useState, useEffect } from 'react';
import { PenLine, Lightbulb, CheckCircle, Sparkles } from 'lucide-react';
import type { ReflectionConfig } from '@/types';

interface ReflectionActivityProps {
  config: ReflectionConfig;
  onComplete: (result?: Record<string, unknown>) => void;
}

export function ReflectionActivity({ config, onComplete }: ReflectionActivityProps) {
  const [text, setText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [isGettingFeedback, setIsGettingFeedback] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [showQuestions, setShowQuestions] = useState(true);

  const canComplete = wordCount >= config.minWords;

  // Count words
  useEffect(() => {
    const words = text.trim().split(/\s+/).filter((w) => w.length > 0);
    setWordCount(words.length);
  }, [text]);

  const getAIFeedback = async () => {
    if (!config.useAIFeedback || !text.trim()) return;

    setIsGettingFeedback(true);
    try {
      const response = await fetch('/api/reflection-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reflection: text,
          prompt: config.prompt,
          guidingQuestions: config.guidingQuestions,
        }),
      });

      if (!response.ok) throw new Error('Feedback request failed');

      const data = await response.json();
      setAiFeedback(data.feedback);
    } catch (err) {
      console.error('AI feedback error:', err);
      setAiFeedback('Unable to get feedback at this time. Your reflection has been saved.');
    } finally {
      setIsGettingFeedback(false);
    }
  };

  const insertQuestion = (question: string) => {
    setText((prev) => {
      const newText = prev.trim();
      return newText ? `${newText}\n\n${question}\n` : `${question}\n`;
    });
    setShowQuestions(false);
  };

  const handleComplete = () => {
    onComplete({
      type: 'reflection',
      text,
      wordCount,
      feedback: aiFeedback,
      completed: true,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <PenLine className="w-5 h-5 text-ted-red" />
        <span className="font-medium">Written Reflection</span>
      </div>

      {/* Prompt */}
      <div className="p-4 bg-gray-800 rounded-lg">
        <p className="text-lg">{config.prompt}</p>
      </div>

      {/* Guiding Questions */}
      {showQuestions && config.guidingQuestions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Lightbulb className="w-4 h-4" />
            <span>Guiding questions (click to add):</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {config.guidingQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => insertQuestion(question)}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-left transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Text Area */}
      <div className="space-y-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write your reflection here..."
          className="w-full h-48 p-4 bg-gray-800 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ted-red"
        />
        <div className="flex items-center justify-between text-sm">
          <span
            className={`${
              wordCount >= config.minWords ? 'text-green-400' : 'text-gray-400'
            }`}
          >
            {wordCount} / {config.minWords} words minimum
            {wordCount >= config.minWords && (
              <CheckCircle className="w-4 h-4 inline ml-1" />
            )}
          </span>
          {!showQuestions && config.guidingQuestions.length > 0 && (
            <button
              onClick={() => setShowQuestions(true)}
              className="text-gray-400 hover:text-white"
            >
              Show guiding questions
            </button>
          )}
        </div>
      </div>

      {/* Word count progress bar */}
      <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all ${
            wordCount >= config.minWords ? 'bg-green-500' : 'bg-ted-red'
          }`}
          style={{
            width: `${Math.min((wordCount / config.minWords) * 100, 100)}%`,
          }}
        />
      </div>

      {/* AI Feedback Section */}
      {config.useAIFeedback && (
        <div className="space-y-2">
          {!aiFeedback && !isGettingFeedback && canComplete && (
            <button
              onClick={getAIFeedback}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Get AI Feedback on Your Reflection
            </button>
          )}

          {isGettingFeedback && (
            <div className="p-4 bg-gray-800 rounded-lg text-center">
              <p className="text-gray-400 animate-pulse">
                Analyzing your reflection...
              </p>
            </div>
          )}

          {aiFeedback && (
            <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
              <div className="flex items-center gap-2 text-purple-400 font-medium mb-2">
                <Sparkles className="w-4 h-4" />
                <span>AI Feedback</span>
              </div>
              <p className="text-gray-300 whitespace-pre-wrap">{aiFeedback}</p>
            </div>
          )}
        </div>
      )}

      {/* Complete Button */}
      <button
        onClick={handleComplete}
        disabled={!canComplete}
        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {canComplete ? 'Submit Reflection' : `Write ${config.minWords - wordCount} more words`}
      </button>
    </div>
  );
}
