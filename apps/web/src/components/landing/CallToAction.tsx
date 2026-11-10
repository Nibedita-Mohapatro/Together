'use client';

import React from 'react';
import { Heart, Sparkles, ArrowRight } from 'lucide-react';

export default function CallToAction() {
  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-gradient-to-tr from-cozy-rose via-cozy-lavender to-cozy-cream-dark rounded-4xl p-8 sm:p-14 text-center text-white shadow-cozy-lg relative overflow-hidden">
          
          {/* Subtle Heart Background Watermark */}
          <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
            <Heart className="w-80 h-80 fill-white" />
          </div>

          <div className="max-w-2xl mx-auto space-y-6 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>A cozy little world for two</span>
            </div>

            <h2 className="font-display font-semibold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight">
              Ready to feel a little closer tonight? ♡
            </h2>

            <p className="text-white/90 text-base sm:text-lg leading-relaxed font-light">
              Create a secret room code in seconds and share it with someone you miss. No waiting, no clutter, just sweet moments.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#games"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white text-cozy-dark font-semibold text-base shadow-cozy hover:bg-cozy-cream transition-all flex items-center justify-center gap-2 group"
              >
                <span>Pick a Game to Play</span>
                <ArrowRight className="w-4 h-4 text-cozy-rose-dark transition-transform group-hover:translate-x-1" />
              </a>
              <button
                type="button"
                onClick={() => alert('Account registration will be available in Milestone 2!')}
                className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-black/20 hover:bg-black/30 backdrop-blur-md text-white font-medium text-base transition-colors"
              >
                Create Free Account
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
