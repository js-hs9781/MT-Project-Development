'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, CheckCircle, Clock, Hand, AlertCircle } from 'lucide-react';
import type { GestureConfig, GestureTarget } from '@/types';

interface GestureActivityProps {
  config: GestureConfig;
  onComplete: (result?: Record<string, unknown>) => void;
}

export function GestureActivity({ config, onComplete }: GestureActivityProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isWebcamReady, setIsWebcamReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentTargetIndex, setCurrentTargetIndex] = useState(0);
  const [detectedGestures, setDetectedGestures] = useState<string[]>([]);
  const [holdProgress, setHoldProgress] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(config.timeLimit);
  const [error, setError] = useState<string | null>(null);
  const [gestureDetector, setGestureDetector] = useState<any>(null);

  const currentTarget = config.targetGestures[currentTargetIndex];
  const isComplete = detectedGestures.length === config.targetGestures.length;

  // Initialize webcam
  useEffect(() => {
    let stream: MediaStream | null = null;

    const initWebcam = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setIsWebcamReady(true);
        }
      } catch (err) {
        console.error('Webcam error:', err);
        setError('Unable to access webcam. Please grant camera permissions.');
      }
    };

    initWebcam();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Initialize gesture detection (MediaPipe Hands)
  useEffect(() => {
    if (!isWebcamReady) return;

    const initGestureDetection = async () => {
      try {
        // Dynamic import for MediaPipe
        const { Hands } = await import('@mediapipe/hands');
        const { Camera } = await import('@mediapipe/camera_utils');

        const hands = new Hands({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          },
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5,
        });

        hands.onResults(handleHandResults);

        if (videoRef.current) {
          const camera = new Camera(videoRef.current, {
            onFrame: async () => {
              if (videoRef.current) {
                await hands.send({ image: videoRef.current });
              }
            },
            width: 640,
            height: 480,
          });
          camera.start();
        }

        setGestureDetector(hands);
        setIsProcessing(true);
      } catch (err) {
        console.error('Gesture detection error:', err);
        setError('Unable to initialize gesture detection.');
      }
    };

    initGestureDetection();
  }, [isWebcamReady]);

  // Timer countdown
  useEffect(() => {
    if (!isProcessing || isComplete) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isProcessing, isComplete]);

  const handleTimeUp = () => {
    onComplete({
      type: 'gesture',
      completed: false,
      detectedGestures,
      targetGestures: config.targetGestures.map((t) => t.name),
      timedOut: true,
    });
  };

  const handleHandResults = useCallback(
    (results: any) => {
      if (!canvasRef.current || !videoRef.current) return;

      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;

      // Clear canvas
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        // Draw hand landmarks
        for (const landmarks of results.multiHandLandmarks) {
          drawHandLandmarks(ctx, landmarks);

          // Detect gesture
          const detectedGesture = detectGesture(landmarks, currentTarget.gestureType);

          if (detectedGesture) {
            // Handle hold duration if required
            const holdDuration = currentTarget.holdDuration || 1;
            setHoldProgress((prev) => {
              const newProgress = prev + 0.1;
              if (newProgress >= holdDuration) {
                handleGestureComplete(currentTarget.name);
                return 0;
              }
              return newProgress;
            });
          } else {
            setHoldProgress(0);
          }
        }
      } else {
        setHoldProgress(0);
      }
    },
    [currentTarget]
  );

  const drawHandLandmarks = (ctx: CanvasRenderingContext2D, landmarks: any[]) => {
    // Draw connections
    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
      [0, 5], [5, 6], [6, 7], [7, 8], // Index
      [0, 9], [9, 10], [10, 11], [11, 12], // Middle
      [0, 13], [13, 14], [14, 15], [15, 16], // Ring
      [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
      [5, 9], [9, 13], [13, 17], // Palm
    ];

    ctx.strokeStyle = '#E62B1E';
    ctx.lineWidth = 2;

    for (const [start, end] of connections) {
      const startPoint = landmarks[start];
      const endPoint = landmarks[end];
      ctx.beginPath();
      ctx.moveTo(startPoint.x * 640, startPoint.y * 480);
      ctx.lineTo(endPoint.x * 640, endPoint.y * 480);
      ctx.stroke();
    }

    // Draw points
    ctx.fillStyle = '#ffffff';
    for (const landmark of landmarks) {
      ctx.beginPath();
      ctx.arc(landmark.x * 640, landmark.y * 480, 4, 0, 2 * Math.PI);
      ctx.fill();
    }
  };

  const detectGesture = (landmarks: any[], targetGesture: string): boolean => {
    // Simple gesture detection logic based on landmark positions
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];
    const wrist = landmarks[0];

    switch (targetGesture) {
      case 'thumbs_up':
        // Thumb above other fingers and extended
        return (
          thumbTip.y < indexTip.y &&
          thumbTip.y < middleTip.y &&
          thumbTip.y < ringTip.y &&
          thumbTip.y < pinkyTip.y
        );

      case 'wave':
        // Hand raised above wrist with fingers spread
        return (
          indexTip.y < wrist.y &&
          middleTip.y < wrist.y &&
          Math.abs(indexTip.x - pinkyTip.x) > 0.15
        );

      case 'point':
        // Index finger extended, others curled
        const indexExtended = indexTip.y < landmarks[6].y;
        const middleCurled = middleTip.y > landmarks[10].y;
        const ringCurled = ringTip.y > landmarks[14].y;
        return indexExtended && middleCurled && ringCurled;

      case 'raise_hand':
        // All fingers extended above wrist
        return (
          indexTip.y < wrist.y &&
          middleTip.y < wrist.y &&
          ringTip.y < wrist.y &&
          pinkyTip.y < wrist.y
        );

      default:
        return false;
    }
  };

  const handleGestureComplete = (gestureName: string) => {
    if (detectedGestures.includes(gestureName)) return;

    setDetectedGestures((prev) => [...prev, gestureName]);

    if (currentTargetIndex < config.targetGestures.length - 1) {
      setCurrentTargetIndex((prev) => prev + 1);
    }
  };

  const handleComplete = () => {
    onComplete({
      type: 'gesture',
      completed: true,
      detectedGestures,
      targetGestures: config.targetGestures.map((t) => t.name),
    });
  };

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">Camera Access Required</h3>
        <p className="text-gray-400 mb-4">{error}</p>
        <button onClick={() => onComplete()} className="btn-secondary">
          Skip Activity
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Hand className="w-5 h-5 text-ted-red" />
          <span className="font-medium">Gesture Recognition</span>
        </div>
        <div className="flex items-center gap-2 text-gray-400">
          <Clock className="w-4 h-4" />
          <span>{timeRemaining}s</span>
        </div>
      </div>

      {/* Instruction */}
      <div className="text-center p-4 bg-gray-800 rounded-lg">
        <p className="text-lg mb-2">{config.instruction}</p>
        {currentTarget && !isComplete && (
          <div className="mt-4">
            <p className="text-sm text-gray-400 mb-1">Current gesture:</p>
            <p className="text-xl font-bold text-ted-red">{currentTarget.name}</p>
            <p className="text-sm text-gray-400 mt-1">{currentTarget.description}</p>
          </div>
        )}
      </div>

      {/* Webcam View */}
      <div className="gesture-canvas relative bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
        />
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className="absolute inset-0 w-full h-full"
        />

        {/* Webcam loading state */}
        {!isWebcamReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-center">
              <Camera className="w-12 h-12 text-gray-500 mx-auto mb-2 animate-pulse" />
              <p className="text-gray-400">Initializing camera...</p>
            </div>
          </div>
        )}

        {/* Hold progress indicator */}
        {holdProgress > 0 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-48">
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-ted-red transition-all"
                style={{
                  width: `${(holdProgress / (currentTarget?.holdDuration || 1)) * 100}%`,
                }}
              />
            </div>
            <p className="text-center text-sm text-white mt-1">Hold gesture...</p>
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        {config.targetGestures.map((target, index) => (
          <div
            key={target.id}
            className={`flex-1 h-2 rounded-full ${
              detectedGestures.includes(target.name)
                ? 'bg-green-500'
                : index === currentTargetIndex
                ? 'bg-ted-red'
                : 'bg-gray-700'
            }`}
          />
        ))}
      </div>

      {/* Detected gestures list */}
      <div className="flex flex-wrap gap-2">
        {config.targetGestures.map((target) => {
          const isDetected = detectedGestures.includes(target.name);
          return (
            <div
              key={target.id}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
                isDetected
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-gray-800 text-gray-400'
              }`}
            >
              {isDetected && <CheckCircle className="w-4 h-4" />}
              {target.name}
            </div>
          );
        })}
      </div>

      {/* Complete button */}
      {isComplete && (
        <button onClick={handleComplete} className="btn-primary w-full">
          Continue
        </button>
      )}
    </div>
  );
}
