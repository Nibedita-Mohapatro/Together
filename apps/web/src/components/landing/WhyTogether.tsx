import React from 'react';
import { Lock, Zap, RefreshCw, Palette, MessageSquareHeart, Award } from 'lucide-react';

export default function WhyTogether() {
  const pillars = [
    {
      icon: Lock,
      title: '100% Private 1v1 Rooms',
      description:
        'Zero public matchmaking lobbies. Every session is strictly two people behind a hard-to-guess invitation code. A third player is rejected at the gateway.',
      color: 'bg-cozy-rose/15 text-cozy-rose-dark',
    },
    {
      icon: Award,
      title: 'Server-Authoritative Fairness',
      description:
        'Moves, random number calls, and victory conditions are strictly validated by backend state machines. No client-side cheating or desynchronized scores.',
      color: 'bg-cozy-lavender/20 text-cozy-lavender-dark',
    },
    {
      icon: RefreshCw,
      title: 'Graceful Reconnection',
      description:
        'Unstable mobile data or subway Wi-Fi? Our versioned state snapshots resume your exact board turn without abandoning the game.',
      color: 'bg-cozy-sage/20 text-cozy-sage-dark',
    },
    {
      icon: Palette,
      title: 'Warm & Calming Aesthetics',
      description:
        'Designed with soft rose, soothing lavender, warm cream, and gentle sage. Tactile animations and zero harsh competitive noise.',
      color: 'bg-cozy-cream text-cozy-dark border border-cozy-cream-dark',
    },
    {
      icon: MessageSquareHeart,
      title: 'Tactile Reactions & Chat',
      description:
        'Send floating heart reactions, celebratory confetti, and cozy private messages in real-time alongside your turns.',
      color: 'bg-cozy-rose/15 text-cozy-rose-dark',
    },
    {
      icon: Zap,
      title: 'Low Latency Socket.IO',
      description:
        'Lightweight, direct event streaming over WebSockets ensures moves appear instantaneously on both devices worldwide.',
      color: 'bg-cozy-lavender/20 text-cozy-lavender-dark',
    },
  ];

  return (
    <section id="why-together" className="py-24 bg-white/70 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cozy-cream border border-cozy-cream-dark text-xs font-semibold text-cozy-dark">
            <span>Built With Care</span>
          </div>
          <h2 className="font-display font-semibold text-3xl sm:text-4xl text-cozy-dark">
            Why Together Feels Different
          </h2>
          <p className="text-cozy-dark-muted text-base sm:text-lg">
            Most multiplayer platforms are designed for noisy leaderboards and strangers. We built Together for intimacy, calm, and connection.
          </p>
        </div>

        {/* 6 Feature Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pillars.map((pillar, i) => {
            const Icon = pillar.icon;
            return (
              <div
                key={i}
                className="bg-white rounded-3xl p-7 border border-cozy-rose/15 shadow-cozy-sm hover:shadow-cozy transition-all duration-300 space-y-3"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${pillar.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display font-semibold text-lg text-cozy-dark">
                  {pillar.title}
                </h3>
                <p className="text-sm text-cozy-dark-muted leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
