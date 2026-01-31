'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, CheckCircle, AlertCircle, Volume2 } from 'lucide-react';
import type { SpeechConfig } from '@/types';

interface SpeechActivityProps {
  config: SpeechConfig;
  onComplete: (result?: Record<string, unknown>) => void;
}

// TypeScript declarations for Web Speech API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

export function SpeechActivity({ config, onComplete }: SpeechActivityProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speakingDuration, setSpeakingDuration] = useState(0);
  const [detectedKeywords, setDetectedKeywords] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const durationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  const canComplete =
    speakingDuration >= config.minDuration &&
    (!config.expectedKeywords?.length ||
      detectedKeywords.length >= Math.ceil((config.expectedKeywords?.length || 0) / 2));

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        'Speech recognition is not supported in your browser. Please use Chrome or Edge.'
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = config.language || 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interim = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      if (finalTranscript) {
        setTranscript((prev) => prev + finalTranscript + ' ');

        // Check for keywords
        if (config.expectedKeywords?.length) {
          const lowerTranscript = finalTranscript.toLowerCase();
          const newKeywords = config.expectedKeywords.filter(
            (kw) =>
              lowerTranscript.includes(kw.toLowerCase()) &&
              !detectedKeywords.includes(kw)
          );
          if (newKeywords.length > 0) {
            setDetectedKeywords((prev) => [...prev, ...newKeywords]);
          }
        }
      }

      setInterimTranscript(interim);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setError('Microphone access denied. Please grant permission to use the microphone.');
      } else if (event.error !== 'no-speech') {
        setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      if (isListening) {
        // Restart if still supposed to be listening
        try {
          recognition.start();
        } catch (e) {
          console.error('Failed to restart recognition:', e);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognition) {
        recognition.stop();
      }
      if (durationTimerRef.current) {
        clearInterval(durationTimerRef.current);
      }
    };
  }, [config.language, config.expectedKeywords, detectedKeywords, isListening]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;

    try {
      recognitionRef.current.start();
      setIsListening(true);
      startTimeRef.current = Date.now();

      // Track speaking duration
      durationTimerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        setSpeakingDuration(elapsed);
      }, 100);
    } catch (err) {
      console.error('Failed to start recognition:', err);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;

    recognitionRef.current.stop();
    setIsListening(false);

    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const analyzeWithAI = async () => {
    if (!config.useAIAnalysis || !transcript.trim()) return;

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          prompt: config.prompt,
          expectedKeywords: config.expectedKeywords,
        }),
      });

      if (!response.ok) throw new Error('Analysis failed');

      const data = await response.json();
      setAiAnalysis(data.analysis);
    } catch (err) {
      console.error('AI analysis error:', err);
      setAiAnalysis('Unable to analyze your response at this time.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleComplete = () => {
    onComplete({
      type: 'speech',
      transcript,
      duration: speakingDuration,
      detectedKeywords,
      analysis: aiAnalysis,
      completed: canComplete,
    });
  };

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">Microphone Access Required</h3>
        <p className="text-gray-400 mb-4">{error}</p>
        <button onClick={() => onComplete()} className="btn-secondary">
          Skip Activity
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Prompt */}
      <div className="text-center">
        <h3 className="text-xl font-semibold mb-2">{config.prompt}</h3>
        <p className="text-gray-400 text-sm">
          Speak for at least {config.minDuration} seconds
        </p>
      </div>

      {/* Microphone Button */}
      <div className="flex flex-col items-center gap-4">
        <button
          onClick={toggleListening}
          className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
            isListening
              ? 'bg-ted-red animate-pulse'
              : 'bg-gray-700 hover:bg-gray-600'
          }`}
        >
          {isListening ? (
            <Mic className="w-10 h-10" />
          ) : (
            <MicOff className="w-10 h-10" />
          )}
        </button>

        {/* Audio Wave Animation */}
        {isListening && (
          <div className="speech-indicator listening">
            <div className="speech-wave">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <span className="text-sm">Listening...</span>
          </div>
        )}

        {!isListening && transcript && (
          <p className="text-gray-400 text-sm">Click to continue speaking</p>
        )}
      </div>

      {/* Duration Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">Speaking time</span>
          <span className={speakingDuration >= config.minDuration ? 'text-green-400' : ''}>
            {speakingDuration.toFixed(1)}s / {config.minDuration}s
          </span>
        </div>
        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              speakingDuration >= config.minDuration ? 'bg-green-500' : 'bg-ted-red'
            }`}
            style={{
              width: `${Math.min((speakingDuration / config.minDuration) * 100, 100)}%`,
            }}
          />
        </div>
      </div>

      {/* Keywords Detection */}
      {config.expectedKeywords && config.expectedKeywords.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-gray-400">Key concepts to mention:</p>
          <div className="flex flex-wrap gap-2">
            {config.expectedKeywords.map((keyword) => {
              const isDetected = detectedKeywords.includes(keyword);
              return (
                <div
                  key={keyword}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm ${
                    isDetected
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  {isDetected && <CheckCircle className="w-3 h-3" />}
                  {keyword}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Transcript */}
      {(transcript || interimTranscript) && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Volume2 className="w-4 h-4" />
            <span>Your response:</span>
          </div>
          <div className="p-4 bg-gray-800 rounded-lg min-h-[100px] max-h-[200px] overflow-y-auto">
            <p className="text-white">{transcript}</p>
            {interimTranscript && (
              <span className="text-gray-500 italic">{interimTranscript}</span>
            )}
          </div>
        </div>
      )}

      {/* AI Analysis */}
      {config.useAIAnalysis && transcript && !isListening && (
        <div className="space-y-2">
          {!aiAnalysis && !isAnalyzing && (
            <button
              onClick={analyzeWithAI}
              className="btn-secondary w-full"
            >
              Get AI Feedback
            </button>
          )}

          {isAnalyzing && (
            <div className="p-4 bg-gray-800 rounded-lg text-center">
              <p className="text-gray-400 animate-pulse">Analyzing your response...</p>
            </div>
          )}

          {aiAnalysis && (
            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-sm text-blue-400 font-medium mb-2">AI Feedback:</p>
              <p className="text-gray-300">{aiAnalysis}</p>
            </div>
          )}
        </div>
      )}

      {/* Complete Button */}
      <button
        onClick={handleComplete}
        disabled={!canComplete && !aiAnalysis}
        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {canComplete ? 'Complete Activity' : 'Keep Speaking...'}
      </button>
    </div>
  );
}
