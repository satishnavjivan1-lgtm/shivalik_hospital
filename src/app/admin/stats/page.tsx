'use client';

import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { Activity, Save } from 'lucide-react';

export default function AdminStatsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: stats } = useQuery({ queryKey: ['admin-stats'], queryFn: () => apiFetch('/stats') });
  const [form, setForm] = useState({
    successfulOperations: 0,
    dailyMedicineRecipients: 0,
    monthlyMedicineRecipients: 0,
    totalMedicineRecipients: 0,
    totalOpdPatients: 0,
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (stats) {
      setForm({
        successfulOperations: stats.successfulOperations ?? 0,
        dailyMedicineRecipients: stats.dailyMedicineRecipients ?? 0,
        monthlyMedicineRecipients: stats.monthlyMedicineRecipients ?? 0,
        totalMedicineRecipients: stats.totalMedicineRecipients ?? 0,
        totalOpdPatients: stats.totalOpdPatients ?? 0,
      });
    }
  }, [stats]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    try {
      await apiFetch('/admin/stats', { method: 'PUT', body: JSON.stringify(form) });
      qc.invalidateQueries({ queryKey: ['admin-stats'] });
      qc.invalidateQueries({ queryKey: ['hospital-stats'] });
      setSaved(true);
      toast.success('Statistics Updated', 'Live counters & portal cache refreshed automatically.');
    } catch (err: any) {
      toast.error('Stats Update Failed', err.message || 'Could not update hospital stats');
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Activity className="w-6 h-6 text-teal-600" />
        Operations &amp; Medicine Recipients Stats Manager
      </h1>

      {saved && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">Stats updated &amp; portal cache refreshed!</div>}

      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Successful Operations Count</label>
            <div className="flex gap-2">
              <input type="number" value={form.successfulOperations} onChange={(e) => setForm({ ...form, successfulOperations: Number(e.target.value) })} className="flex-1 border rounded-xl px-3 py-2 text-sm font-bold" />
              <button type="button" onClick={() => setForm({ ...form, successfulOperations: form.successfulOperations + 1 })} className="px-3 bg-teal-50 text-teal-800 font-bold rounded-xl text-xs">+1</button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Daily Medicine Recipients</label>
            <input type="number" value={form.dailyMedicineRecipients} onChange={(e) => setForm({ ...form, dailyMedicineRecipients: Number(e.target.value) })} className="w-full border rounded-xl px-3 py-2 text-sm font-bold" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Monthly Medicine Recipients</label>
            <input type="number" value={form.monthlyMedicineRecipients} onChange={(e) => setForm({ ...form, monthlyMedicineRecipients: Number(e.target.value) })} className="w-full border rounded-xl px-3 py-2 text-sm font-bold" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Total Medicine Recipients</label>
            <input type="number" value={form.totalMedicineRecipients} onChange={(e) => setForm({ ...form, totalMedicineRecipients: Number(e.target.value) })} className="w-full border rounded-xl px-3 py-2 text-sm font-bold" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Total OPD Patients</label>
            <input type="number" value={form.totalOpdPatients} onChange={(e) => setForm({ ...form, totalOpdPatients: Number(e.target.value) })} className="w-full border rounded-xl px-3 py-2 text-sm font-bold" />
          </div>
        </div>
        <button type="submit" className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm">
          <Save className="w-4 h-4" /> Update &amp; Sync Live
        </button>
      </form>
    </div>
  );
}
