'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { Building2, Plus, Trash2 } from 'lucide-react';

export default function AdminFacilitiesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: facilities = [] } = useQuery({ queryKey: ['admin-fac'], queryFn: () => apiFetch('/facilities') });
  const [form, setForm] = useState({ titleEn: '', titleGu: '', descriptionEn: '', descriptionGu: '', category: 'GENERAL', timingText: 'Open 24 Hours', is24x7: true });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/admin/facilities', { method: 'POST', body: JSON.stringify(form) });
      toast.success('Facility Added', `${form.titleEn} published & cache refreshed.`);
      setForm({ titleEn: '', titleGu: '', descriptionEn: '', descriptionGu: '', category: 'GENERAL', timingText: 'Open 24 Hours', is24x7: true });
      qc.invalidateQueries({ queryKey: ['admin-fac'] });
      qc.invalidateQueries({ queryKey: ['facilities'] });
    } catch (err: any) {
      toast.error('Facility Save Failed', err.message || 'Check fields');
    }
  }

  async function handleDel(id: number) {
    try {
      await apiFetch(`/admin/facilities/${id}`, { method: 'DELETE' });
      qc.invalidateQueries({ queryKey: ['admin-fac'] });
      qc.invalidateQueries({ queryKey: ['facilities'] });
      toast.success('Facility Deleted', 'Facility removed & cache updated.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message || 'Try again');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Building2 className="w-6 h-6 text-teal-600" />
        Facilities Manager
      </h1>

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="Title (EN)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Title (GU)" value={form.titleGu} onChange={(e) => setForm({ ...form, titleGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Category (EMERGENCY/OT/ICU)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Description (EN)" value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Description (GU)" value={form.descriptionGu} onChange={(e) => setForm({ ...form, descriptionGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Timing" value={form.timingText} onChange={(e) => setForm({ ...form, timingText: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <label className="inline-flex items-center gap-2 text-xs font-bold px-2">
          <input type="checkbox" checked={form.is24x7} onChange={(e) => setForm({ ...form, is24x7: e.target.checked })} /> Open 24x7
        </label>
        <button type="submit" className="bg-teal-600 text-white font-bold rounded-xl text-sm py-2 sm:col-span-2 inline-flex items-center justify-center gap-1">
          <Plus className="w-4 h-4" /> Add Facility
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {facilities.map((f: any) => (
          <div key={f.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-start justify-between gap-3">
            <div>
              <div className="font-bold text-slate-900 text-sm">{f.titleEn}</div>
              <div className="text-xs text-teal-700">{f.category} · {f.timingText}</div>
              <p className="text-xs text-slate-500 mt-1">{f.descriptionEn}</p>
            </div>
            <button type="button" onClick={() => handleDel(f.id)} className="text-slate-400 hover:text-red-600 p-1">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
