'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, Sparkles, Gamepad2, ArrowRight, Copy, Check, Users, Shield } from 'lucide-react';

export default function HeroSection() {
  const [copied, setCopied] = useState(false);
  const sampleRoomCode = 'COZY-8924';

  const copyCode = () => {
    navigator.clipboard?.writeText(sampleRoomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Decorative Pastel Background Blobs */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full bg-cozy-rose/25 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-96 h-96 rounded-full bg-cozy-lavender/25 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[32rem] h-64 rounded-full bg-cozy-sage/20 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Headline & Value Proposition */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Tag badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-cozy-rose/30 shadow-cozy-sm text-xs font-semibold text-cozy-dark">
              <span className="flex h-2 w-2 rounded-full bg-cozy-rose animate-ping" />
              <span className="text-cozy-rose font-bold">New</span>
              <span>100% Private 1v1 Social Gaming</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-display font-semibold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-cozy-dark leading-[1.12]">
              Miles apart.{' '}
              <span className="bg-gradient-to-r from-cozy-rose via-cozy-lavender-dark to-cozy-lavender bg-clip-text text-transparent">
                Closer at heart.
              </span>{' '}
              <span className="inline-block text-cozy-rose animate-bounce">♡</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-cozy-dark-muted max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              A gentle, playful online space created for couples and close friends.
              Share a private room, challenge each other to sweet 1v1 duels, and turn ordinary evenings into cherished moments.
            </p>

            {/* Call to action buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-base shadow-cozy hover:shadow-cozy-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 group"
              >
                <Gamepad2 className="w-5 h-5 transition-transform group-hover:rotate-12" />
                <span>Start Playing</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href="#how-it-works"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white border border-cozy-rose/30 text-cozy-dark font-medium text-base hover:bg-cozy-cream/60 transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <span>How 1v1 Rooms Work</span>
              </a>
            </div>

            {/* Key trust bullets */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-cozy-dark-muted font-medium">
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-cozy-sage-dark" />
                <span>Strictly 2 Players Only</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-cozy-lavender-dark" />
                <span>No Public Strangers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-cozy-rose fill-cozy-rose" />
                <span>Mutual Couples & Friends</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive 1v1 Game Room Mockup */}
          <div className="lg:col-span-5 relative flex justify-center">
            
            {/* Ambient Background Card Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-cozy-rose/30 via-cozy-lavender/30 to-cozy-sage/20 rounded-4xl blur-xl" />

            {/* Main Interactive Room Card */}
            <div className="relative w-full max-w-md bg-white rounded-3xl border border-cozy-rose/30 shadow-cozy-lg p-6 space-y-5 animate-float">
              
              {/* Room Card Header */}
              <div className="flex items-center justify-between pb-3 border-b border-cozy-cream-dark">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-cozy-dark-muted">
                    Private 1v1 Room
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-cozy-rose/15 text-cozy-rose-dark text-xs font-semibold">
                  In Progress
                </span>
              </div>

              {/* Secret Invitation Code */}
              <div className="bg-cozy-cream/80 border border-cozy-cream-dark rounded-2xl p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-cozy-dark-muted uppercase tracking-wider">
                    Invitation Code
                  </div>
                  <div className="font-mono text-base font-bold text-cozy-dark tracking-wider">
                    {sampleRoomCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyCode}
                  className="px-3 py-1.5 rounded-xl bg-white border border-cozy-rose/30 text-xs font-medium text-cozy-dark hover:bg-cozy-rose-light/40 transition-colors flex items-center gap-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-cozy-dark-muted" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* The Two Players (1v1) */}
              <div className="grid grid-cols-2 gap-3">
                {/* Player 1 (You) */}
                <div className="bg-cozy-rose/10 border border-cozy-rose/30 rounded-2xl p-3 text-center space-y-1.5">
                  <div className="relative inline-block">
                    <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-tr from-cozy-rose to-cozy-rose-dark text-white flex items-center justify-center font-bold text-base shadow-sm">
                      M
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-cozy-dark">Mia ♡</div>
                    <div className="text-[10px] text-cozy-rose-dark font-medium">Host (Turn 4)</div>
                  </div>
                  <div className="text-[11px] font-bold text-cozy-dark bg-white/80 py-1 rounded-lg">
                    Score: 18 pts
                  </div>
                </div>

                {/* Player 2 (Connected Partner) */}
                <div className="bg-cozy-lavender/10 border border-cozy-lavender/30 rounded-2xl p-3 text-center space-y-1.5">
                  <div className="relative inline-block">
                    <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-tr from-cozy-lavender-dark to-cozy-lavender text-white flex items-center justify-center font-bold text-base shadow-sm">
                      L
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-cozy-dark">Leo ☁️</div>
                    <div className="text-[10px] text-cozy-lavender-dark font-medium">Thinking...</div>
                  </div>
                  <div className="text-[11px] font-bold text-cozy-dark bg-white/80 py-1 rounded-lg">
                    Score: 21 pts
                  </div>
                </div>
              </div>

              {/* Live Game Mini Preview: Word Chain Rally */}
              <div className="bg-white border border-cozy-lavender/25 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-cozy-dark-muted">
                  <span className="font-semibold text-cozy-dark">Word Chain Rally</span>
                  <span className="text-[11px] text-cozy-lavender-dark font-mono font-medium">0:14 left</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-1 rounded-lg bg-cozy-cream text-cozy-dark font-medium">
                    Mia: &ldquo;Sunshine&rdquo;
                  </span>
                  <span className="text-cozy-rose font-bold">&rarr;</span>
                  <span className="px-2 py-1 rounded-lg bg-cozy-lavender/20 text-cozy-lavender-dark font-semibold">
                    Leo: &ldquo;Euphoria&rdquo;
                  </span>
                </div>
              </div>

              {/* Quick Floating Reaction Bar */}
              <div className="flex items-center justify-center gap-3 pt-1">
                {['💖', '✨', '🥺', '🎉', '☕'].map((emoji, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      alert(`Sent reaction ${emoji} to partner!`);
                    }}
                    className="w-9 h-9 rounded-full bg-cozy-cream hover:bg-cozy-rose-light/50 active:scale-125 transition-all text-base flex items-center justify-center shadow-xs"
                    title={`Send ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
