import React from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-cozy-rose/20 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-gray-100">
          
          {/* Brand Col */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cozy-rose to-cozy-lavender flex items-center justify-center text-white shadow-sm">
                <Heart className="w-4 h-4 fill-white" />
              </div>
              <span className="font-display font-bold text-2xl text-cozy-dark">
                Together <span className="text-cozy-rose">♡</span>
              </span>
            </Link>
            <p className="text-sm text-cozy-dark-muted max-w-sm leading-relaxed">
              &ldquo;A little world for people who want to feel closer.&rdquo; ♡
            </p>
            <p className="text-xs text-cozy-dark-muted font-normal">
              Designed specifically for long-distance couples, dear friends, and anyone seeking peaceful, private 1v1 social gaming.
            </p>
          </div>

          {/* Games Col */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display font-semibold text-sm text-cozy-dark uppercase tracking-wider">
              Games
            </h4>
            <ul className="space-y-2 text-xs text-cozy-dark-muted">
              <li>Ludo 1v1</li>
              <li>Cozy Chess</li>
              <li>Guess the Number</li>
              <li>Word Chain Rally</li>
              <li>Tambola Duel (2-Player)</li>
              <li>Bingo 1v1 & Sequence</li>
            </ul>
          </div>

          {/* Technology & Architecture Col */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display font-semibold text-sm text-cozy-dark uppercase tracking-wider">
              Architecture & Trust
            </h4>
            <ul className="space-y-2 text-xs text-cozy-dark-muted">
              <li>Next.js & React 19 UI</li>
              <li>Authoritative NestJS & Socket.IO Engine</li>
              <li>PostgreSQL & Prisma ORM</li>
              <li>100% Private 1v1 Rooms (No strangers)</li>
              <li>Server-Authoritative Move Validation</li>
              <li>Mutual Consent Friendship & Couple Controls</li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-cozy-dark-muted gap-4">
          <p>© {new Date().getFullYear()} Together Platform. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-cozy-rose fill-cozy-rose inline" />
            <span>for connections that bridge any distance.</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
