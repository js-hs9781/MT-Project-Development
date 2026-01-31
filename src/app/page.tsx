'use client';

import React from 'react';
import Link from 'next/link';
import { Play, MessageSquare, Hand, Mic, BookOpen, ArrowRight } from 'lucide-react';
import { sampleVideos } from '@/data/sampleVideos';

export default function HomePage() {
  const featuredVideo = sampleVideos[0];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-ted-red/20 via-transparent to-purple-600/10" />
        <div className="container mx-auto relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold mb-6">
              Interactive Video Learning
              <span className="text-ted-red"> Powered by AI</span>
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Transform TED talks into engaging learning experiences with AI discussions,
              gesture recognition, and speech activities. Learn actively, not passively.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/library"
                className="btn-primary flex items-center gap-2 text-lg"
              >
                <Play className="w-5 h-5" />
                Start Learning
              </Link>
              <Link
                href="/editor"
                className="btn-secondary flex items-center gap-2 text-lg"
              >
                Create Interactive Video
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-gray-900/50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Interactive Learning Features
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={<MessageSquare className="w-8 h-8" />}
              title="AI Discussions"
              description="Engage in meaningful conversations with an AI tutor about video content using Socratic dialogue."
            />
            <FeatureCard
              icon={<Hand className="w-8 h-8" />}
              title="Gesture Recognition"
              description="Use hand gestures captured via webcam to interact with learning activities."
            />
            <FeatureCard
              icon={<Mic className="w-8 h-8" />}
              title="Speech Activities"
              description="Practice verbal responses with real-time speech recognition and AI analysis."
            />
            <FeatureCard
              icon={<BookOpen className="w-8 h-8" />}
              title="Quizzes & Reflections"
              description="Test understanding with quizzes and deepen learning with guided reflections."
            />
          </div>
        </div>
      </section>

      {/* Featured Video Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold mb-8">Featured Video</h2>
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-800">
              <img
                src={featuredVideo.thumbnailUrl}
                alt={featuredVideo.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Link
                  href={`/watch/${featuredVideo.id}`}
                  className="w-20 h-20 bg-ted-red rounded-full flex items-center justify-center hover:bg-red-700 transition-colors"
                >
                  <Play className="w-10 h-10 text-white ml-1" fill="white" />
                </Link>
              </div>
              <div className="absolute bottom-4 right-4 bg-black/80 px-2 py-1 rounded text-sm">
                {Math.floor(featuredVideo.duration / 60)}:{String(featuredVideo.duration % 60).padStart(2, '0')}
              </div>
            </div>
            <div>
              <span className="text-ted-red font-medium">{featuredVideo.speaker}</span>
              <h3 className="text-2xl font-bold mt-2 mb-4">{featuredVideo.title}</h3>
              <p className="text-gray-400 mb-6">{featuredVideo.description}</p>
              <div className="flex flex-wrap gap-2 mb-6">
                {featuredVideo.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
                <span>{featuredVideo.nodes.length} interactive activities</span>
                <span>•</span>
                <span>
                  {featuredVideo.nodes.filter((n) => n.isRequired).length} required
                </span>
              </div>
              <Link
                href={`/watch/${featuredVideo.id}`}
                className="btn-primary inline-flex items-center gap-2"
              >
                Start Learning
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-4 bg-gray-900/50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <StepCard
              number={1}
              title="Choose a Video"
              description="Browse our library of TED talks enhanced with interactive learning activities."
            />
            <StepCard
              number={2}
              title="Engage with Activities"
              description="When you reach an interactive point, the video pauses and presents an activity."
            />
            <StepCard
              number={3}
              title="Learn Actively"
              description="Complete quizzes, discuss with AI, practice gestures, and reflect on what you've learned."
            />
          </div>
        </div>
      </section>

      {/* Video Library Preview */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Video Library</h2>
            <Link
              href="/library"
              className="text-ted-red hover:text-red-400 flex items-center gap-2"
            >
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sampleVideos.slice(0, 3).map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="card hover:border-ted-red/50 transition-colors">
      <div className="w-14 h-14 bg-ted-red/20 rounded-lg flex items-center justify-center text-ted-red mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 bg-ted-red rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}

function VideoCard({ video }: { video: typeof sampleVideos[0] }) {
  return (
    <Link href={`/watch/${video.id}`} className="group">
      <div className="card p-0 overflow-hidden hover:border-ted-red/50 transition-colors">
        <div className="relative aspect-video">
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs">
            {Math.floor(video.duration / 60)}:{String(video.duration % 60).padStart(2, '0')}
          </div>
          <div className="absolute bottom-2 left-2 flex items-center gap-1">
            <span className="bg-ted-red px-2 py-0.5 rounded text-xs">
              {video.nodes.length} activities
            </span>
          </div>
        </div>
        <div className="p-4">
          <span className="text-ted-red text-sm">{video.speaker}</span>
          <h3 className="font-semibold mt-1 group-hover:text-ted-red transition-colors">
            {video.title}
          </h3>
          <p className="text-gray-400 text-sm mt-2 line-clamp-2">
            {video.description}
          </p>
        </div>
      </div>
    </Link>
  );
}
