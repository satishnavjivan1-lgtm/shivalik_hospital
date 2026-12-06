'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { clearLocalSnapshots } from '@/lib/queryClient';
import { useToast } from '@/lib/toast';
import { RefreshCw, Database, Activity, ClipboardList, Wallet, Pill, TrendingUp } from 'lucide-react';

export default function AdminOverviewPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [clearing, setClearing] = useState(false);
  const [cacheMsg, setCacheMsg] = useState('');

  const { data: overview, isLoading } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => apiFetch('/admin/overview'),
  });

  async function handleClearCache() {
    setClearing(true);
    setCacheMsg('');
    try {
      const res = await apiFetch<{ clearedCount: number }>('/admin/cache/clear', { method: 'POST' });
      clearLocalSnapshots();
      await qc.invalidateQueries();
      const msg = `Cleared ${res.clearedCount} backend cache keys + local browser snapshots!`;
      setCacheMsg(msg);
      toast.success('Cache Cleared & Refreshed', msg);
    } catch (err: any) {
      toast.error('Cache Clear Failed', err.message || 'Could not clear portal cache');
    } finally {
      setClearing(false);
    }
  }

  if (isLoading) return <div className="text-sm text-slate-500">Loading Hospital ERP Overview...</div>;

  const net = (overview?.totalIncome || 0) - (overview?.totalExpense || 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Hospital Admin Overview</h1>
          <p className="text-xs text-slate-500">Shivalik Hospital Jamkhambhaliya — Live Operations &amp; Cache Control</p>
        </div>
        <button
          type="button"
          onClick={handleClearCache}
          disabled={clearing}
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
        >
          <RefreshCw className={`w-4 h-4 ${clearing ? 'animate-spin' : ''}`} />
          Clear Portal Cache &amp; Refresh
        </button>
      </div>

      {cacheMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {cacheMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/admin/cases" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-400">
          <ClipboardList className="w-6 h-6 text-teal-600 mb-2" />
          <div className="text-2xl font-extrabold text-slate-900">{overview?.openCasesCount ?? 0}</div>
          <div className="text-xs font-semibold text-slate-500">Active Patient Cases / Queue</div>
        </Link>

        <Link href="/admin/billing" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-400">
          <Wallet className="w-6 h-6 text-amber-600 mb-2" />
          <div className="text-2xl font-extrabold text-amber-700">₹ {(overview?.pendingRecoveries ?? 0).toLocaleString('en-IN')}</div>
          <div className="text-xs font-semibold text-slate-500">Pending Patient Recoveries</div>
        </Link>

        <Link href="/admin/pharmacy" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-red-400">
          <Pill className="w-6 h-6 text-red-600 mb-2" />
          <div className="text-2xl font-extrabold text-slate-900">{overview?.lowStockMedicines ?? 0}</div>
          <div className="text-xs font-semibold text-slate-500">Low Stock Medicines</div>
        </Link>

        <Link href="/admin/accounts" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-400">
          <TrendingUp className="w-6 h-6 text-emerald-600 mb-2" />
          <div className={`text-2xl font-extrabold ${net >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
            ₹ {net.toLocaleString('en-IN')}
          </div>
          <div className="text-xs font-semibold text-slate-500">
            Net Balance (Income ₹{(overview?.totalIncome ?? 0).toLocaleString('en-IN')})
          </div>
        </Link>
      </div>

      {/* 4-Layer Cache Monitor */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
          <Database className="w-4 h-4 text-teal-600" />
          Backend &amp; Portal Cache Management Status
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50">
            <div className="text-slate-500">Cache Hits</div>
            <div className="text-lg font-extrabold text-emerald-700">{overview?.cache?.hits ?? 0}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <div className="text-slate-500">Cache Misses</div>
            <div className="text-lg font-extrabold text-amber-700">{overview?.cache?.misses ?? 0}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <div className="text-slate-500">Active Keys</div>
            <div className="text-lg font-extrabold text-slate-900">{overview?.cache?.activeKeysCount ?? 0}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <div className="text-slate-500">Auto Invalidations</div>
            <div className="text-lg font-extrabold text-blue-700">{overview?.cache?.invalidations ?? 0}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
          <span className="font-semibold text-slate-600">Successful Operations</span>
          <span className="text-lg font-extrabold text-teal-700">{overview?.stats?.successfulOperations ?? 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
          <span className="font-semibold text-slate-600">Doctors On Duty</span>
          <span className="text-lg font-extrabold text-slate-900">{overview?.doctorsOnDuty ?? 0} / {overview?.totalDoctors ?? 0}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
          <span className="font-semibold text-slate-600">Pending Family Inquiries</span>
          <span className="text-lg font-extrabold text-amber-700">{overview?.unreadInquiries ?? 0}</span>
        </div>
      </div>
    </div>
  );
}
