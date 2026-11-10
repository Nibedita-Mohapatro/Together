'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useGetMeQuery, useUpdateProfileMutation } from '@/store/apiSlice';
import { ArrowLeft, User, Sparkles, Check, Palette, MessageSquare } from 'lucide-react';

export default function ProfilePage() {
  const { data: meData, refetch } = useGetMeQuery();
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [themePreference, setThemePreference] = useState('cozy-rose');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (meData?.profile) {
      setDisplayName(meData.profile.displayName || '');
      setBio(meData.profile.bio || '');
      setStatusMessage(meData.profile.statusMessage || '');
      setThemePreference(meData.profile.themePreference || 'cozy-rose');
    }
  }, [meData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({
        displayName,
        bio,
        statusMessage,
        themePreference,
      }).unwrap();
      setSavedSuccess(true);
      refetch();
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err: any) {
      alert(err?.data?.error?.message || err?.data?.message || 'Could not update profile');
    }
  };

  return (
    <div className="min-h-screen bg-cozy-bg flex flex-col">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-cozy-rose/20 py-4 px-4 sm:px-8">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xs font-bold text-cozy-dark hover:text-cozy-rose transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="font-display font-bold text-xl text-cozy-dark">Profile & Settings</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full p-4 sm:p-8 space-y-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-4xl p-6 sm:p-8 border border-cozy-rose/25 shadow-cozy space-y-6"
        >
          {savedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-2xl flex items-center justify-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Profile updated successfully!</span>
            </div>
          )}

          {/* Profile Overview Card */}
          <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-cozy-rose to-cozy-lavender text-white font-display font-bold text-2xl flex items-center justify-center shadow-md">
              {displayName?.[0] || 'U'}
            </div>
            <div>
              <span className="text-lg font-bold text-cozy-dark block">{displayName || 'User'}</span>
              <span className="text-xs font-mono font-bold text-cozy-rose-dark bg-cozy-rose/15 px-2 py-0.5 rounded-md">
                {meData?.publicId || 'TOGETHER#USER'}
              </span>
              <span className="text-[11px] text-cozy-dark-muted block mt-0.5">{meData?.email}</span>
            </div>
          </div>

          {/* Display Name */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-cozy-dark flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-cozy-rose" /> Display Name
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-cozy-rose/30 text-sm text-cozy-dark bg-white focus:outline-none focus:ring-2 focus:ring-cozy-rose/50"
            />
          </div>

          {/* Status Message */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-cozy-dark flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-cozy-lavender-dark" /> Status Message
            </label>
            <input
              type="text"
              placeholder="e.g. Ready for an evening word rally ♡"
              value={statusMessage}
              onChange={(e) => setStatusMessage(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-cozy-rose/30 text-sm text-cozy-dark bg-white focus:outline-none focus:ring-2 focus:ring-cozy-rose/50"
            />
          </div>

          {/* Bio */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-cozy-dark">Bio</label>
            <textarea
              rows={3}
              placeholder="Tell your friends a little about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-cozy-rose/30 text-sm text-cozy-dark bg-white focus:outline-none focus:ring-2 focus:ring-cozy-rose/50 resize-none"
            />
          </div>

          {/* Theme Preference */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-cozy-dark flex items-center gap-1">
              <Palette className="w-3.5 h-3.5 text-cozy-sage-dark" /> Aesthetic Theme
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'cozy-rose', label: 'Cozy Rose', color: 'bg-cozy-rose' },
                { id: 'lavender-dream', label: 'Lavender', color: 'bg-cozy-lavender' },
                { id: 'warm-sage', label: 'Warm Sage', color: 'bg-cozy-sage' },
              ].map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setThemePreference(theme.id)}
                  className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                    themePreference === theme.id
                      ? 'border-cozy-dark ring-2 ring-cozy-rose bg-cozy-cream'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full ${theme.color}`} />
                  <span className="text-xs font-bold text-cozy-dark">{theme.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-sm shadow-cozy hover:scale-101 active:scale-99 transition-all disabled:opacity-50"
          >
            {isLoading ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>
      </main>
    </div>
  );
}
