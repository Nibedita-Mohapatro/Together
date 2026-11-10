import React from 'react';
import { KeyRound, UserCheck, Gamepad, Sparkles } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      icon: KeyRound,
      title: 'Create Your Cozy Nest',
      description:
        'Choose any game from our library. With one click, generate a completely private 1v1 room protected by a unique, secret invitation code.',
      accent: 'bg-cozy-rose/15 text-cozy-rose-dark border-cozy-rose/30',
    },
    {
      number: '02',
      icon: UserCheck,
      title: 'Invite Your Favourite Person',
      description:
        'Share your secret code directly with your partner or friend. Only accepted mutual friends can join. A third player is strictly blocked.',
      accent: 'bg-cozy-lavender/20 text-cozy-lavender-dark border-cozy-lavender/30',
    },
    {
      number: '03',
      icon: Gamepad,
      title: 'Play, Chat & Make Memories',
      description:
        'Experience low-latency turns, live emoji reactions, cozy board moves, and instant reconnection if your Wi-Fi wobbles.',
      accent: 'bg-cozy-sage/20 text-cozy-sage-dark border-cozy-sage/30',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-white/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cozy-cream border border-cozy-cream-dark text-xs font-semibold text-cozy-dark">
            <Sparkles className="w-3.5 h-3.5 text-cozy-rose" />
            <span>Simple, Private & Safe</span>
          </div>
          <h2 className="font-display font-semibold text-3xl sm:text-4xl text-cozy-dark">
            How Together Works
          </h2>
          <p className="text-cozy-dark-muted text-base sm:text-lg">
            No public matchmaking. No random strangers. Just you and your person in three easy steps.
          </p>
        </div>

        {/* 3 Steps Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-8 border border-cozy-cream-dark shadow-cozy-sm hover:shadow-cozy transition-all duration-300 relative group space-y-4"
              >
                {/* Step badge */}
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${step.accent}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="font-display font-bold text-3xl text-cozy-cream-dark group-hover:text-cozy-rose transition-colors">
                    {step.number}
                  </span>
                </div>

                <h3 className="font-display font-semibold text-xl text-cozy-dark">
                  {step.title}
                </h3>

                <p className="text-sm text-cozy-dark-muted leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Reassurance Banner */}
        <div className="mt-12 bg-gradient-to-r from-cozy-cream via-cozy-rose-light/20 to-cozy-lavender/10 rounded-2xl p-4 border border-cozy-rose/20 text-center text-xs sm:text-sm text-cozy-dark font-medium flex items-center justify-center gap-2">
          <span>🔒 <strong>Authoritative Backend Security:</strong> Every move, turn, and result is verified on the server. Never trust browser-decided scores.</span>
        </div>

      </div>
    </section>
  );
}
