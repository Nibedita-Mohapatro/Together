'use client';

import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';

interface FloatingReactionItem {
  id: string;
  emoji: string;
  leftPercent: number;
}

interface FloatingReactionsProps {
  onSendReaction: (emoji: string) => void;
  incomingReaction?: { emoji: string; timestamp: string } | null;
  triggerConfetti?: boolean;
}

export default function FloatingReactions({
  onSendReaction,
  incomingReaction,
  triggerConfetti,
}: FloatingReactionsProps) {
  const [floatingItems, setFloatingItems] = useState<FloatingReactionItem[]>([]);

  useEffect(() => {
    if (incomingReaction) {
      const newItem: FloatingReactionItem = {
        id: `react_${Date.now()}_${Math.random()}`,
        emoji: incomingReaction.emoji,
        leftPercent: 20 + Math.random() * 60,
      };
      setFloatingItems((prev) => [...prev, newItem]);

      // Remove after 3 seconds
      const timer = setTimeout(() => {
        setFloatingItems((prev) => prev.filter((i) => i.id !== newItem.id));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [incomingReaction]);

  useEffect(() => {
    if (triggerConfetti) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#EBA7C5', '#B8A7F5', '#FFF8ED', '#9ACDB4'],
      });
    }
  }, [triggerConfetti]);

  const reactionEmojis = ['💖', '✨', '🥺', '🎉', '☕', '🔥', '🌸'];

  return (
    <>
      {/* Floating Animated Emojis in screen space */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {floatingItems.map((item) => (
          <div
            key={item.id}
            className="absolute bottom-16 text-4xl animate-bounce"
            style={{
              left: `${item.leftPercent}%`,
              animation: 'floatUp 2.8s ease-out forwards',
            }}
          >
            {item.emoji}
          </div>
        ))}
      </div>

      {/* Floating Reaction Dock at bottom of room */}
      <div className="inline-flex items-center gap-2 p-2 rounded-full bg-white/90 backdrop-blur-md border border-cozy-rose/30 shadow-cozy-sm">
        {reactionEmojis.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onSendReaction(emoji)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-lg hover:scale-130 active:scale-95 transition-all"
            title={`Send ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>

      <style jsx global>{`
        @keyframes floatUp {
          0% {
            opacity: 1;
            transform: translateY(0) scale(0.8);
          }
          50% {
            opacity: 0.9;
            transform: translateY(-200px) scale(1.3);
          }
          100% {
            opacity: 0;
            transform: translateY(-400px) scale(1.5);
          }
        }
      `}</style>
    </>
  );
}
