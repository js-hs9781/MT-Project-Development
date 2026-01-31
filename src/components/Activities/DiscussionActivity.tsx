'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Lightbulb, CheckCircle } from 'lucide-react';
import type { DiscussionConfig, ChatMessage } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface DiscussionActivityProps {
  config: DiscussionConfig;
  videoContext: string;
  onComplete: (result?: Record<string, unknown>) => void;
}

export function DiscussionActivity({
  config,
  videoContext,
  onComplete,
}: DiscussionActivityProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [exchangeCount, setExchangeCount] = useState(0);
  const [showTopics, setShowTopics] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const canComplete = exchangeCount >= config.minExchanges;

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Add initial AI greeting
  useEffect(() => {
    const greeting = getAIGreeting(config.aiPersonality, config.prompt);
    setMessages([
      {
        id: uuidv4(),
        role: 'assistant',
        content: greeting,
        timestamp: new Date(),
      },
    ]);
  }, [config.aiPersonality, config.prompt]);

  const getAIGreeting = (personality: string, prompt: string) => {
    const greetings: Record<string, string> = {
      socratic: `Let's explore this topic together through questions. ${prompt} What are your initial thoughts?`,
      supportive: `I'm here to help you understand this better! ${prompt} Feel free to share your thoughts or ask any questions.`,
      challenging: `Let's critically examine this topic. ${prompt} I'd like to hear your perspective - be prepared to defend your reasoning!`,
      neutral: `${prompt} What would you like to discuss?`,
    };
    return greetings[personality] || greetings.neutral;
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setShowTopics(false);

    try {
      // Call AI API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          systemContext: config.systemContext,
          videoContext,
          personality: config.aiPersonality,
        }),
      });

      if (!response.ok) throw new Error('Failed to get AI response');

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setExchangeCount((prev) => prev + 1);
    } catch (error) {
      console.error('Chat error:', error);
      // Add error message
      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          role: 'assistant',
          content: "I apologize, but I'm having trouble responding right now. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleTopicClick = (topic: string) => {
    setInputValue(topic);
    setShowTopics(false);
  };

  const handleComplete = () => {
    onComplete({
      type: 'discussion',
      messages,
      exchangeCount,
      completed: true,
    });
  };

  return (
    <div className="flex flex-col h-[500px]">
      {/* Progress indicator */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Bot className="w-4 h-4" />
          <span>AI Discussion</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">
            {exchangeCount} / {config.minExchanges} exchanges
          </span>
          {canComplete && (
            <CheckCircle className="w-4 h-4 text-green-500" />
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-2">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.role === 'user'
                  ? 'bg-ted-red'
                  : 'bg-gray-700'
              }`}
            >
              {message.role === 'user' ? (
                <User className="w-4 h-4" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
            </div>
            <div
              className={`chat-message ${message.role} max-w-[80%]`}
            >
              {message.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-700">
              <Bot className="w-4 h-4" />
            </div>
            <div className="chat-message assistant">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Topics */}
      {showTopics && config.suggestedTopics.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
            <Lightbulb className="w-4 h-4" />
            <span>Suggested topics:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {config.suggestedTopics.map((topic, index) => (
              <button
                key={index}
                onClick={() => handleTopicClick(topic)}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-full text-sm transition-colors"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="flex gap-2">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          className="flex-1 p-3 bg-gray-800 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ted-red"
          rows={2}
        />
        <div className="flex flex-col gap-2">
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="btn-primary h-full px-4 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Complete Button */}
      {canComplete && (
        <button
          onClick={handleComplete}
          className="btn-primary mt-4"
        >
          Complete Discussion
        </button>
      )}
    </div>
  );
}
