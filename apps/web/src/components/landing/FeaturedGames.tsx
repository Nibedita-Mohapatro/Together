'use client';

import React, { useState } from 'react';
import { GAME_CATALOG } from '@together/shared';
import { Clock, Users, ArrowUpRight, Sparkles } from 'lucide-react';

export default function FeaturedGames() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Games' },
    { id: 'casual', label: 'Casual & Fun' },
    { id: 'word', label: 'Word Games' },
    { id: 'number', label: 'Number Games' },
    { id: 'strategy', label: 'Deep Strategy' },
    { id: 'classic', label: 'Timeless Classics' },
  ];

  const filteredGames = selectedCategory === 'all'
    ? GAME_CATALOG
    : GAME_CATALOG.filter((g) => g.category === selectedCategory);

  return (
    <section id="games" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cozy-rose/15 text-cozy-rose-dark text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated 1v1 Experiences</span>
            </div>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-cozy-dark">
              Games Crafted for Two
            </h2>
            <p className="text-cozy-dark-muted text-base">
              Every game is adapted specifically for an intimate 1v1 duel. Fast pacing, synchronized turns, and zero waiting for groups.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-cozy-dark text-white shadow-sm'
                    : 'bg-white border border-cozy-rose/20 text-cozy-dark-muted hover:text-cozy-dark hover:border-cozy-rose/50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Games Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredGames.map((game) => (
            <div
              key={game.id}
              className="bg-white rounded-3xl p-6 border border-cozy-rose/20 shadow-cozy-sm hover:shadow-cozy transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Top Accent Strip */}
              <div
                className="absolute top-0 left-0 right-0 h-1.5 opacity-80"
                style={{ backgroundColor: game.accentColor }}
              />

              <div className="space-y-4">
                {/* Badge and Player Count */}
                <div className="flex items-center justify-between">
                  <span
                    className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                    style={{
                      backgroundColor: `${game.accentColor}25`,
                      color: game.accentColor === '#FFF8ED' ? '#352D35' : '#352D35',
                    }}
                  >
                    {game.badge}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-cozy-dark-muted">
                    <Users className="w-3.5 h-3.5" />
                    <span>Strictly 1v1</span>
                  </div>
                </div>

                {/* Title & Tagline */}
                <div>
                  <h3 className="font-display font-bold text-2xl text-cozy-dark group-hover:text-cozy-rose-dark transition-colors">
                    {game.title}
                  </h3>
                  <p className="text-xs font-semibold text-cozy-rose-dark mt-0.5">
                    {game.tagline}
                  </p>
                </div>

                {/* Description */}
                <p className="text-sm text-cozy-dark-muted line-clamp-3 leading-relaxed">
                  {game.description}
                </p>
              </div>

              {/* Card Footer */}
              <div className="pt-6 mt-6 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-cozy-dark-muted font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  <span>~{game.estimatedMinutes} mins</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (game.isReady) {
                      alert(`Creating 1v1 room for ${game.title}! Room management is enabled in the upcoming milestone.`);
                    } else {
                      alert(`${game.title} will be introduced in Milestone 7!`);
                    }
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    game.isReady
                      ? 'bg-cozy-cream hover:bg-cozy-rose-light/50 text-cozy-dark group-hover:bg-gradient-to-r group-hover:from-cozy-rose group-hover:to-cozy-lavender group-hover:text-white'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <span>{game.isReady ? 'Create Room' : 'Coming Soon'}</span>
                  {game.isReady && <ArrowUpRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Note on Tambola Duel */}
        <div className="mt-8 bg-cozy-cream/60 border border-cozy-cream-dark rounded-2xl p-4 text-xs text-cozy-dark-muted flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            ✨ <strong>Tambola Duel Highlight:</strong> Adapted for two competitive tickets with a synchronized server caller, lines check, and speed bonus.
          </p>
          <span className="font-medium text-cozy-dark">No crowds needed.</span>
        </div>

      </div>
    </section>
  );
}
