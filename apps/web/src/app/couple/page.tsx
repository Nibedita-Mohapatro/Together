'use client';

import React from 'react';
import Link from 'next/link';
import { useGetCoupleStatusQuery, useDisconnectCoupleMutation, useGetFriendsQuery } from '@/store/apiSlice';
import { Heart, ArrowLeft, Calendar, ShieldCheck, Sparkles, UserX } from 'lucide-react';

export default function CouplePage() {
  const { data: coupleData, refetch } = useGetCoupleStatusQuery();
  const { data: friendsData } = useGetFriendsQuery();
  const [disconnectCouple, { isLoading: isDisconnecting }] = useDisconnectCoupleMutation();

  const handleDisconnect = async () => {
    if (confirm('End this couple connection? You will remain normal friends.')) {
      await disconnectCouple(coupleData.connectionId);
      refetch();
    }
  };

  return (
    <div className="min-h-screen bg-cozy-bg flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-cozy-rose/20 py-4 px-4 sm:px-8">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xs font-bold text-cozy-dark hover:text-cozy-rose transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="font-display font-bold text-xl text-cozy-dark flex items-center gap-2">
            <Heart className="w-5 h-5 text-cozy-rose fill-cozy-rose" /> Couple Mode
          </h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full p-4 sm:p-8 space-y-6">
        
        {coupleData ? (
          <div className="bg-white rounded-4xl p-8 border border-cozy-rose/30 shadow-cozy space-y-8">
            
            {/* Romantic Anniversary Card */}
            <div className="bg-gradient-to-tr from-cozy-rose/20 via-cozy-cream to-cozy-lavender/25 p-8 rounded-3xl border-2 border-cozy-rose/30 text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/80 border border-cozy-rose/20 text-xs font-bold text-cozy-rose-dark shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" /> Mutual Connection Active
              </div>

              <div className="space-y-1">
                <div className="text-4xl sm:text-5xl font-display font-bold text-cozy-dark">
                  Day {coupleData.daysTogether} Together ♡
                </div>
                <p className="text-xs text-cozy-dark-muted flex items-center justify-center gap-1.5 pt-1">
                  <Calendar className="w-3.5 h-3.5 text-cozy-rose" />
                  Anniversary: {new Date(coupleData.anniversaryDate || coupleData.activatedAt).toLocaleDateString()}
                </p>
              </div>

              {/* Partner Card */}
              <div className="bg-white/80 backdrop-blur-xs rounded-2xl p-4 max-w-sm mx-auto flex items-center justify-between border border-cozy-rose/20 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-cozy-rose text-white flex items-center justify-center font-bold text-lg overflow-hidden">
                    {coupleData.partnerAvatar ? (
                      <img src={coupleData.partnerAvatar} alt="Partner" className="w-full h-full object-cover" />
                    ) : (
                      coupleData.partnerName[0]
                    )}
                  </div>
                  <div className="text-left">
                    <span className="text-sm font-bold text-cozy-dark block">{coupleData.partnerName}</span>
                    <span className="text-[10px] text-cozy-dark-muted font-mono">{coupleData.partnerPublicId}</span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-rose-500">Connected ♡</span>
              </div>
            </div>

            {/* Respectful Mutual Controls */}
            <div className="space-y-3 pt-2">
              <h3 className="font-display font-bold text-base text-cozy-dark flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cozy-sage-dark" /> Privacy & Mutual Consent
              </h3>
              <p className="text-xs text-cozy-dark-muted leading-relaxed">
                This couple connection is 100% voluntary and mutual. Either partner may pause or end this connection at any time without affecting your standard friendship or account history.
              </p>

              <button
                type="button"
                onClick={handleDisconnect}
                disabled={isDisconnecting}
                className="px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <UserX className="w-3.5 h-3.5" /> End Couple Connection
              </button>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded-4xl p-8 border border-cozy-rose/25 shadow-cozy text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto shadow-xs">
              <Heart className="w-8 h-8 fill-rose-400 text-rose-500" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <h2 className="font-display font-bold text-2xl text-cozy-dark">
                Optional Couple Connection
              </h2>
              <p className="text-xs text-cozy-dark-muted leading-relaxed">
                Together is designed for everyone—both best friends and romantic partners.
                If you have a special someone, you can activate an optional couple connection from your Friends list to track your anniversary and unlock cozy custom themes.
              </p>
            </div>

            <Link
              href="/friends"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-xs shadow-cozy hover:scale-102 transition-all"
            >
              Choose a Friend to Connect
            </Link>
          </div>
        )}

      </main>
    </div>
  );
}
