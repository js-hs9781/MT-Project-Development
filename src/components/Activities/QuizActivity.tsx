'use client';

import React, { useState } from 'react';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import type { QuizConfig, QuizQuestion } from '@/types';

interface QuizActivityProps {
  config: QuizConfig;
  onComplete: (result?: Record<string, unknown>) => void;
}

export function QuizActivity({ config, onComplete }: QuizActivityProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [answers, setAnswers] = useState<{ questionId: string; selected: number; correct: boolean }[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  const currentQuestion = config.questions[currentQuestionIndex];
  const totalQuestions = config.questions.length;
  const isCorrect = selectedAnswer === currentQuestion?.correctAnswer;

  const handleSelectAnswer = (index: number) => {
    if (showFeedback) return;
    setSelectedAnswer(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return;

    setShowFeedback(true);
    setAnswers([
      ...answers,
      {
        questionId: currentQuestion.id,
        selected: selectedAnswer,
        correct: isCorrect,
      },
    ]);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
    } else {
      setIsComplete(true);
    }
  };

  const calculateScore = () => {
    const correct = answers.filter((a) => a.correct).length;
    return Math.round((correct / totalQuestions) * 100);
  };

  const handleComplete = () => {
    const score = calculateScore();
    onComplete({
      type: 'quiz',
      score,
      answers,
      passed: score >= config.passingScore,
    });
  };

  if (isComplete) {
    const score = calculateScore();
    const passed = score >= config.passingScore;

    return (
      <div className="text-center py-8">
        <div
          className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${
            passed ? 'bg-green-500/20' : 'bg-red-500/20'
          }`}
        >
          {passed ? (
            <CheckCircle className="w-12 h-12 text-green-500" />
          ) : (
            <XCircle className="w-12 h-12 text-red-500" />
          )}
        </div>

        <h3 className="text-2xl font-bold mb-2">
          {passed ? 'Great job!' : 'Keep practicing!'}
        </h3>

        <p className="text-4xl font-bold mb-2">{score}%</p>
        <p className="text-gray-400 mb-6">
          You got {answers.filter((a) => a.correct).length} out of {totalQuestions}{' '}
          questions correct
        </p>

        <button onClick={handleComplete} className="btn-primary">
          Continue Watching
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Progress indicator */}
      <div className="flex items-center gap-2 mb-6">
        {config.questions.map((_, index) => (
          <div
            key={index}
            className={`h-1 flex-1 rounded-full transition-colors ${
              index < currentQuestionIndex
                ? 'bg-green-500'
                : index === currentQuestionIndex
                ? 'bg-ted-red'
                : 'bg-gray-700'
            }`}
          />
        ))}
      </div>

      <div className="text-sm text-gray-400 mb-2">
        Question {currentQuestionIndex + 1} of {totalQuestions}
      </div>

      <h3 className="text-xl font-semibold mb-6">{currentQuestion.question}</h3>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrectOption = index === currentQuestion.correctAnswer;

          let optionClass = 'border-gray-700 hover:border-gray-500';
          if (showFeedback) {
            if (isCorrectOption) {
              optionClass = 'border-green-500 bg-green-500/10';
            } else if (isSelected && !isCorrectOption) {
              optionClass = 'border-red-500 bg-red-500/10';
            }
          } else if (isSelected) {
            optionClass = 'border-ted-red bg-ted-red/10';
          }

          return (
            <button
              key={index}
              onClick={() => handleSelectAnswer(index)}
              disabled={showFeedback}
              className={`w-full p-4 text-left rounded-lg border-2 transition-all ${optionClass}`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    isSelected
                      ? 'bg-ted-red text-white'
                      : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option}</span>
                {showFeedback && isCorrectOption && (
                  <CheckCircle className="w-5 h-5 text-green-500 ml-auto" />
                )}
                {showFeedback && isSelected && !isCorrectOption && (
                  <XCircle className="w-5 h-5 text-red-500 ml-auto" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {showFeedback && config.showFeedback && currentQuestion.explanation && (
        <div
          className={`p-4 rounded-lg mb-6 ${
            isCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'
          }`}
        >
          <p className="font-medium mb-1">
            {isCorrect ? 'Correct!' : 'Incorrect'}
          </p>
          <p className="text-sm text-gray-300">{currentQuestion.explanation}</p>
        </div>
      )}

      {/* Action Button */}
      {!showFeedback ? (
        <button
          onClick={handleSubmitAnswer}
          disabled={selectedAnswer === null}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Submit Answer
        </button>
      ) : (
        <button onClick={handleNextQuestion} className="btn-primary w-full">
          {currentQuestionIndex < totalQuestions - 1 ? (
            <>
              Next Question
              <ArrowRight className="w-4 h-4 ml-2 inline" />
            </>
          ) : (
            'See Results'
          )}
        </button>
      )}
    </div>
  );
}
