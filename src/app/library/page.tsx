'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Filter, Play, Clock, BookOpen } from 'lucide-react';
import { sampleVideos } from '@/data/sampleVideos';

export default function LibraryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Get all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    sampleVideos.forEach((video) => {
      video.tags.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, []);

  // Filter videos based on search and tag
  const filteredVideos = useMemo(() => {
    return sampleVideos.filter((video) => {
      const matchesSearch =
        !searchQuery ||
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.speaker.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTag =
        !selectedTag || video.tags.includes(selectedTag);

      return matchesSearch && matchesTag;
    });
  }, [searchQuery, selectedTag]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Video Library</h1>
          <p className="text-gray-400">
            Browse and learn from TED talks with interactive activities
          </p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search videos, speakers, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-ted-red"
            />
          </div>

          {/* Tag Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={selectedTag || ''}
              onChange={(e) => setSelectedTag(e.target.value || null)}
              className="px-4 py-3 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-ted-red"
            >
              <option value="">All Topics</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag.charAt(0).toUpperCase() + tag.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters */}
        {(searchQuery || selectedTag) && (
          <div className="flex items-center gap-2 mb-6">
            <span className="text-gray-400 text-sm">Active filters:</span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-3 py-1 bg-gray-800 rounded-full text-sm flex items-center gap-1 hover:bg-gray-700"
              >
                Search: "{searchQuery}"
                <span className="text-gray-400">×</span>
              </button>
            )}
            {selectedTag && (
              <button
                onClick={() => setSelectedTag(null)}
                className="px-3 py-1 bg-ted-red/20 text-ted-red rounded-full text-sm flex items-center gap-1 hover:bg-ted-red/30"
              >
                {selectedTag}
                <span>×</span>
              </button>
            )}
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedTag(null);
              }}
              className="text-sm text-gray-400 hover:text-white"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results count */}
        <div className="text-gray-400 text-sm mb-6">
          {filteredVideos.length} video{filteredVideos.length !== 1 ? 's' : ''} found
        </div>

        {/* Video Grid */}
        {filteredVideos.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => (
              <Link
                key={video.id}
                href={`/watch/${video.id}`}
                className="group"
              >
                <div className="card p-0 overflow-hidden hover:border-ted-red/50 transition-all hover:shadow-lg hover:shadow-ted-red/10">
                  {/* Thumbnail */}
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Play button overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-16 h-16 bg-ted-red rounded-full flex items-center justify-center">
                        <Play className="w-8 h-8 text-white ml-1" fill="white" />
                      </div>
                    </div>

                    {/* Duration badge */}
                    <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/80 px-2 py-1 rounded text-xs">
                      <Clock className="w-3 h-3" />
                      {formatDuration(video.duration)}
                    </div>

                    {/* Activity count badge */}
                    <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-ted-red px-2 py-1 rounded text-xs">
                      <BookOpen className="w-3 h-3" />
                      {video.nodes.length} activities
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-ted-red text-sm font-medium">
                        {video.speaker}
                      </span>
                      <span className="text-xs text-gray-500">
                        {video.nodes.filter((n) => n.isRequired).length} required
                      </span>
                    </div>

                    <h3 className="font-semibold text-lg mb-2 group-hover:text-ted-red transition-colors line-clamp-2">
                      {video.title}
                    </h3>

                    <p className="text-gray-400 text-sm line-clamp-2 mb-4">
                      {video.description}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {video.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-gray-800 rounded text-xs text-gray-400"
                        >
                          {tag}
                        </span>
                      ))}
                      {video.tags.length > 3 && (
                        <span className="px-2 py-0.5 bg-gray-800 rounded text-xs text-gray-400">
                          +{video.tags.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-gray-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No videos found</h3>
            <p className="text-gray-400 mb-4">
              Try adjusting your search or filter criteria
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedTag(null);
              }}
              className="btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
