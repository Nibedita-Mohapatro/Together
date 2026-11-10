'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRegisterMutation } from '@/store/apiSlice';
import { useAppDispatch } from '@/store/hooks';
import { setCredentials } from '@/store/authSlice';
import { Heart, Lock, Mail, User, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const res = await register({ email, password, displayName }).unwrap();
      dispatch(setCredentials({ user: res.user, token: res.token }));
      router.push('/dashboard');
    } catch (err: any) {
      setErrorMsg(err?.data?.error?.message || err?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-tr from-cozy-cream via-cozy-bg to-cozy-rose-light/20">
      <div className="w-full max-w-md bg-white rounded-4xl p-8 border border-cozy-rose/25 shadow-cozy-lg space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cozy-rose to-cozy-lavender flex items-center justify-center text-white shadow-sm">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <span className="font-display font-bold text-2xl text-cozy-dark">
              Together <span className="text-cozy-rose">♡</span>
            </span>
          </Link>
          <h2 className="font-display font-bold text-2xl text-cozy-dark">Join Together</h2>
          <p className="text-xs text-cozy-dark-muted">
            Create your cozy identity and get your unique public ID.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 text-center">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-cozy-dark flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-cozy-rose" /> Your Display Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Mia or Alex"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-cozy-rose/30 focus:outline-none focus:ring-2 focus:ring-cozy-rose/50 text-sm text-cozy-dark bg-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-cozy-dark flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-cozy-rose" /> Email Address
            </label>
            <input
              type="email"
              required
              placeholder="you@together.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-cozy-rose/30 focus:outline-none focus:ring-2 focus:ring-cozy-rose/50 text-sm text-cozy-dark bg-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-cozy-dark flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-cozy-rose" /> Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-cozy-rose/30 focus:outline-none focus:ring-2 focus:ring-cozy-rose/50 text-sm text-cozy-dark bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-sm shadow-cozy hover:scale-101 active:scale-99 transition-all disabled:opacity-50 flex items-center justify-center gap-2 pt-2"
          >
            <span>{isLoading ? 'Creating account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-gray-100">
          <p className="text-xs text-cozy-dark-muted">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-cozy-rose-dark hover:underline">
              Log In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
