'use client';

import React from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Clock,
  CheckCircle,
  Play,
  Award,
  BarChart3,
  Calendar,
} from 'lucide-react';
import { sampleVideos } from '@/data/sampleVideos';

// Mock progress data - in a real app this would come from a database
const mockProgress = {
  totalVideosWatched: 2,
  totalActivitiesCompleted: 8,
  totalTimeSpent: 3240, // seconds
  streak: 5,
  lastActive: new Date('2024-01-28'),
  videoProgress: [
    {
      videoId: 'video-1',
      progress: 75,
      completedNodes: ['node-1-1', 'node-1-2'],
      lastWatched: new Date('2024-01-28'),
    },
    {
      videoId: 'video-2',
      progress: 100,
      completedNodes: ['node-2-1', 'node-2-2', 'node-2-3'],
      lastWatched: new Date('2024-01-27'),
    },
  ],
  achievements: [
    {
      id: 'first-video',
      title: 'First Steps',
      description: 'Completed your first interactive video',
      unlockedAt: new Date('2024-01-27'),
    },
    {
      id: 'discussion-master',
      title: 'Discussion Master',
      description: 'Completed 3 AI discussions',
      unlockedAt: new Date('2024-01-28'),
    },
  ],
};

export default function ProgressPage() {
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes} minutes`;
  };

  const getVideoById = (id: string) => {
    return sampleVideos.find((v) => v.id === id);
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">My Progress</h1>
          <p className="text-gray-400">
            Track your learning journey and achievements
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<Play className="w-6 h-6" />}
            value={mockProgress.totalVideosWatched}
            label="Videos Watched"
            color="ted-red"
          />
          <StatCard
            icon={<CheckCircle className="w-6 h-6" />}
            value={mockProgress.totalActivitiesCompleted}
            label="Activities Done"
            color="green-500"
          />
          <StatCard
            icon={<Clock className="w-6 h-6" />}
            value={formatTime(mockProgress.totalTimeSpent)}
            label="Time Spent"
            color="blue-500"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6" />}
            value={`${mockProgress.streak} days`}
            label="Current Streak"
            color="yellow-500"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Progress */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-ted-red" />
                Video Progress
              </h2>

              {mockProgress.videoProgress.length > 0 ? (
                <div className="space-y-4">
                  {mockProgress.videoProgress.map((vp) => {
                    const video = getVideoById(vp.videoId);
                    if (!video) return null;

                    return (
                      <div
                        key={vp.videoId}
                        className="p-4 bg-gray-800 rounded-lg"
                      >
                        <div className="flex items-start gap-4">
                          <img
                            src={video.thumbnailUrl}
                            alt={video.title}
                            className="w-32 h-20 object-cover rounded"
                          />
                          <div className="flex-1">
                            <h3 className="font-medium mb-1">{video.title}</h3>
                            <p className="text-sm text-gray-400 mb-2">
                              {video.speaker}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-400">
                              <span>
                                {vp.completedNodes.length}/{video.nodes.length}{' '}
                                activities
                              </span>
                              <span>•</span>
                              <span>
                                Last watched{' '}
                                {vp.lastWatched.toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span
                              className={`text-2xl font-bold ${
                                vp.progress === 100
                                  ? 'text-green-500'
                                  : 'text-ted-red'
                              }`}
                            >
                              {vp.progress}%
                            </span>
                            {vp.progress === 100 && (
                              <div className="flex items-center gap-1 text-green-500 text-sm mt-1">
                                <CheckCircle className="w-4 h-4" />
                                Complete
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="mt-3 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              vp.progress === 100 ? 'bg-green-500' : 'bg-ted-red'
                            }`}
                            style={{ width: `${vp.progress}%` }}
                          />
                        </div>
                        {vp.progress < 100 && (
                          <Link
                            href={`/watch/${vp.videoId}`}
                            className="mt-3 inline-flex items-center gap-2 text-ted-red hover:text-red-400 text-sm"
                          >
                            <Play className="w-4 h-4" />
                            Continue Watching
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Play className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No videos started yet</p>
                  <Link href="/library" className="text-ted-red hover:text-red-400">
                    Browse the library
                  </Link>
                </div>
              )}
            </div>

            {/* Recommended Next */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-ted-red" />
                Continue Learning
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                {sampleVideos
                  .filter(
                    (v) =>
                      !mockProgress.videoProgress.find(
                        (vp) => vp.videoId === v.id && vp.progress === 100
                      )
                  )
                  .slice(0, 2)
                  .map((video) => (
                    <Link
                      key={video.id}
                      href={`/watch/${video.id}`}
                      className="p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-16 h-12 object-cover rounded"
                        />
                        <div>
                          <h3 className="font-medium text-sm">{video.title}</h3>
                          <p className="text-xs text-gray-400">
                            {video.nodes.length} activities
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Achievements */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-500" />
                Achievements
              </h2>

              <div className="space-y-3">
                {mockProgress.achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-yellow-500/20 rounded-full flex items-center justify-center">
                        <Award className="w-5 h-5 text-yellow-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">{achievement.title}</h3>
                        <p className="text-xs text-gray-400">
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Locked achievements */}
                <div className="p-3 bg-gray-800 border border-gray-700 rounded-lg opacity-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                      <Award className="w-5 h-5 text-gray-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Quick Learner</h3>
                      <p className="text-xs text-gray-400">
                        Complete 5 videos in one week
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-gray-800 border border-gray-700 rounded-lg opacity-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                      <Award className="w-5 h-5 text-gray-500" />
                    </div>
                    <div>
                      <h3 className="font-medium">Gesture Pro</h3>
                      <p className="text-xs text-gray-400">
                        Complete 10 gesture activities
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Activity Calendar */}
            <div className="card">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-ted-red" />
                This Week
              </h2>

              <div className="grid grid-cols-7 gap-1">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                  <div
                    key={i}
                    className="text-center text-xs text-gray-500 mb-1"
                  >
                    {day}
                  </div>
                ))}
                {[1, 2, 1, 0, 3, 2, 1].map((activity, i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded ${
                      activity === 0
                        ? 'bg-gray-800'
                        : activity === 1
                        ? 'bg-ted-red/30'
                        : activity === 2
                        ? 'bg-ted-red/60'
                        : 'bg-ted-red'
                    }`}
                    title={`${activity} activities`}
                  />
                ))}
              </div>

              <p className="text-center text-sm text-gray-400 mt-4">
                {mockProgress.streak} day streak! Keep it up!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color: string;
}) {
  return (
    <div className="card">
      <div className={`w-12 h-12 bg-${color}/20 rounded-lg flex items-center justify-center text-${color} mb-3`}>
        {icon}
      </div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm text-gray-400">{label}</div>
    </div>
  );
}
