import React from 'react';
import { Heart, Users2, Sparkles, Smile, ShieldCheck } from 'lucide-react';

export default function CouplesAndFriendsSection() {
  return (
    <section id="connection" className="py-24 bg-gradient-to-b from-white to-cozy-bg relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Visual: Side-by-side Dual Mode Showcase */}
          <div className="lg:col-span-6 space-y-6">
            <div className="relative">
              
              {/* Couple Card Mode */}
              <div className="bg-white rounded-3xl p-6 border border-cozy-rose/30 shadow-cozy space-y-4 relative z-10">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-cozy-rose/20 text-cozy-rose-dark flex items-center justify-center">
                      <Heart className="w-4 h-4 fill-cozy-rose text-cozy-rose" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-cozy-dark">Optional Couple Mode</span>
                      <span className="block text-[10px] text-cozy-rose-dark font-medium">Activated by mutual consent</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-cozy-rose/15 text-cozy-rose-dark text-[10px] font-bold">
                    Day 412 Together ♡
                  </span>
                </div>

                <div className="flex items-center justify-between bg-cozy-cream/60 rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-cozy-rose text-white flex items-center justify-center font-bold text-sm">
                      S
                    </div>
                    <div>
                      <div className="text-xs font-bold text-cozy-dark">Sam</div>
                      <div className="text-[10px] text-emerald-600 font-semibold">● Online in Paris</div>
                    </div>
                  </div>

                  <Heart className="w-5 h-5 fill-cozy-rose text-cozy-rose animate-pulse" />

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs font-bold text-cozy-dark">Alex</div>
                      <div className="text-[10px] text-emerald-600 font-semibold">● Online in Tokyo</div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-cozy-lavender text-white flex items-center justify-center font-bold text-sm">
                      A
                    </div>
                  </div>
                </div>

                <p className="text-xs text-cozy-dark-muted italic text-center">
                  &ldquo;Miles apart across timezones, but our daily word rally keeps us talking every evening.&rdquo;
                </p>
              </div>

              {/* Friendship Mode Card Overlap */}
              <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-5 border border-cozy-lavender/30 shadow-cozy-sm -mt-6 sm:-mr-6 relative z-20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-cozy-lavender/20 text-cozy-lavender-dark flex items-center justify-center">
                      <Users2 className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-cozy-dark">Best Friends & Casual Duels</span>
                  </div>
                  <span className="text-[11px] text-cozy-dark-muted font-medium">Any 2 friends</span>
                </div>

                <div className="flex items-center justify-between text-xs text-cozy-dark">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-cozy-sage text-white text-[10px] font-bold flex items-center justify-center">
                      R
                    </div>
                    <span>Robin challenged you to <strong>Ludo 1v1</strong></span>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-cozy-sage/20 text-cozy-sage-dark font-bold text-[11px]">
                    Accept
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Right Text Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cozy-lavender/20 text-cozy-lavender-dark text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Couples & Friendships</span>
            </div>

            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-cozy-dark leading-tight">
              Play with your favourite person, on your own terms.
            </h2>

            <p className="text-base text-cozy-dark-muted leading-relaxed">
              Together is made for everyone who treasures meaningful one-on-one time online. 
              Whether you are in a long-distance relationship, studying in different cities, or just want a cozy evening game with your best friend.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-cozy-rose/15 text-cozy-rose-dark flex items-center justify-center shrink-0 mt-0.5">
                  <Heart className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-cozy-dark">Optional Couple Connection</h4>
                  <p className="text-xs text-cozy-dark-muted mt-0.5">
                    Mutual opt-in activation. Removable at any time by either person. Includes an anniversary counter and cozy custom styling.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-cozy-lavender/20 text-cozy-lavender-dark flex items-center justify-center shrink-0 mt-0.5">
                  <Smile className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-cozy-dark">Pure Friendships & Unique User IDs</h4>
                  <p className="text-xs text-cozy-dark-muted mt-0.5">
                    Connect with friends via unique public IDs like <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-[11px]">TOGETHER#4819</code>. No intrusive social feeds.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-cozy-sage/20 text-cozy-sage-dark flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-cozy-dark">Mutual Consent & Blocking</h4>
                  <p className="text-xs text-cozy-dark-muted mt-0.5">
                    Only accepted friends can send game invites or messages. Full block and privacy controls built directly into the system.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
