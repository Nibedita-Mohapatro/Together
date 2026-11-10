'use client';

import React, { useState } from 'react';
import { useGetHealthQuery, useGetDbHealthQuery } from '@/store/apiSlice';
import { Server, Database, RefreshCw, CheckCircle2, AlertTriangle, XCircle, Activity } from 'lucide-react';

export default function SystemStatusWidget() {
  const { data: healthData, error: healthError, isLoading: healthLoading, refetch: refetchHealth } = useGetHealthQuery();
  const { data: dbData, error: dbError, isLoading: dbLoading, refetch: refetchDb } = useGetDbHealthQuery();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.allSettled([refetchHealth(), refetchDb()]);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const isApiOnline = !healthError && healthData?.status === 'ok';
  const isDbOnline = !dbError && dbData?.status === 'connected';

  return (
    <section id="system-health" className="py-16 bg-cozy-cream/40 border-y border-cozy-rose/20 relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cozy-rose/25 shadow-cozy space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-cozy-sage/20 text-cozy-sage-dark flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-xl text-cozy-dark flex items-center gap-2">
                  <span>Platform Diagnostics & Connectivity</span>
                </h3>
                <p className="text-xs text-cozy-dark-muted">
                  Live end-to-end monitoring of NestJS API & PostgreSQL database health
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing || healthLoading || dbLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cozy-cream border border-cozy-rose/30 text-xs font-semibold text-cozy-dark hover:bg-cozy-rose-light/40 transition-all self-start sm:self-auto disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Ping Services</span>
            </button>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Backend API Health Card */}
            <div className="rounded-2xl border border-gray-200/80 p-5 bg-cozy-bg/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-cozy-lavender-dark" />
                  <span className="text-sm font-bold text-cozy-dark">NestJS Authoritative API</span>
                </div>
                {healthLoading ? (
                  <span className="text-xs text-cozy-dark-muted animate-pulse">Checking...</span>
                ) : isApiOnline ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Online
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Connecting...
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-cozy-dark-muted pt-2 border-t border-gray-100">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Endpoint</span>
                  <span className="font-mono text-cozy-dark text-[11px]">/api/v1/health</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Uptime</span>
                  <span className="font-semibold text-cozy-dark">
                    {healthData?.uptimeSeconds ? `${healthData.uptimeSeconds}s` : 'Standby'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Environment</span>
                  <span className="font-semibold text-cozy-dark">{healthData?.environment || 'development'}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Heap Usage</span>
                  <span className="font-semibold text-cozy-dark">
                    {healthData?.memoryUsage ? `${healthData.memoryUsage.heapUsedMb} MB` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* PostgreSQL Health Card */}
            <div className="rounded-2xl border border-gray-200/80 p-5 bg-cozy-bg/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-cozy-sage-dark" />
                  <span className="text-sm font-bold text-cozy-dark">PostgreSQL & Prisma ORM</span>
                </div>
                {dbLoading ? (
                  <span className="text-xs text-cozy-dark-muted animate-pulse">Probing DB...</span>
                ) : isDbOnline ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold">
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    {dbData?.status === 'disconnected' ? 'Database Standby' : 'Connecting...'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-cozy-dark-muted pt-2 border-t border-gray-100">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Endpoint</span>
                  <span className="font-mono text-cozy-dark text-[11px]">/api/v1/health/db</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Query Latency</span>
                  <span className="font-semibold text-cozy-dark">
                    {dbData?.latencyMs !== undefined ? `${dbData.latencyMs} ms` : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Provider</span>
                  <span className="font-semibold text-cozy-dark">Prisma Client</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Target</span>
                  <span className="font-semibold text-cozy-dark">PostgreSQL 16/18</span>
                </div>
              </div>
            </div>

          </div>

          {/* Transparent Note */}
          <p className="text-[11px] text-cozy-dark-muted text-center pt-2">
            Status updates automatically via RTK Query polling and verified backend health endpoints.
          </p>

        </div>

      </div>
    </section>
  );
}
