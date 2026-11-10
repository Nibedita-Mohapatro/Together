'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Sparkles, Menu, X, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/80 backdrop-blur-md shadow-sm py-3 border-b border-cozy-rose/20'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cozy-rose to-cozy-lavender flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-200">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-semibold text-2xl tracking-tight text-cozy-dark flex items-center gap-1.5">
                Together <span className="text-cozy-rose text-xl">♡</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-cozy-dark-muted -mt-1">
                Cozy 1v1 Gaming
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-cozy-dark-muted">
            <a
              href="#games"
              className="hover:text-cozy-dark hover:text-cozy-rose-dark transition-colors"
            >
              Games
            </a>
            <a
              href="#how-it-works"
              className="hover:text-cozy-dark hover:text-cozy-rose-dark transition-colors"
            >
              How It Works
            </a>
            <a
              href="#connection"
              className="hover:text-cozy-dark hover:text-cozy-rose-dark transition-colors"
            >
              Couples & Friends
            </a>
            <a
              href="#why-together"
              className="hover:text-cozy-dark hover:text-cozy-rose-dark transition-colors"
            >
              Why Together
            </a>
            <a
              href="#system-health"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cozy-sage/20 text-cozy-sage-dark text-xs font-semibold hover:bg-cozy-sage/30 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Platform Health</span>
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-cozy-dark hover:text-cozy-rose-dark transition-colors rounded-xl"
              onClick={() => alert('Authentication will be available in Milestone 2!')}
            >
              Log In
            </button>
            <button
              type="button"
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-medium text-sm shadow-cozy-sm hover:shadow-cozy hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
              onClick={() => {
                const element = document.getElementById('games');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span>Play Now</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-cozy-dark hover:bg-cozy-rose/20 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-lg border-b border-cozy-rose/20 px-6 py-6 space-y-4 shadow-lg animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-3 text-base font-medium text-cozy-dark">
            <a
              href="#games"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-cozy-rose"
            >
              Games
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-cozy-rose"
            >
              How It Works
            </a>
            <a
              href="#connection"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-cozy-rose"
            >
              Couples & Friends
            </a>
            <a
              href="#why-together"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-cozy-rose"
            >
              Why Together
            </a>
            <a
              href="#system-health"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 text-cozy-sage-dark flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              System Status
            </a>
          </nav>
          <div className="pt-4 border-t border-gray-100 flex flex-col gap-2.5">
            <button
              type="button"
              className="w-full py-2.5 text-center font-medium rounded-xl border border-cozy-rose/40 text-cozy-dark hover:bg-cozy-cream"
              onClick={() => {
                setMobileMenuOpen(false);
                alert('Authentication will be available in Milestone 2!');
              }}
            >
              Log In
            </button>
            <button
              type="button"
              className="w-full py-2.5 text-center font-medium rounded-xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white shadow-md"
              onClick={() => {
                setMobileMenuOpen(false);
                const el = document.getElementById('games');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Play Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
