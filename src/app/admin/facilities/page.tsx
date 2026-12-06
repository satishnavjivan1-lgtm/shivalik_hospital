'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { ConfirmDeleteButton } from '@/components/ui/ConfirmDeleteButton';
import { Building2, Plus, Pencil, Save, X } from 'lucide-react';

const EMPTY = { titleEn: '', titleGu: '', descriptionEn: '', descriptionGu: '', category: 'GENERAL', timingText: 'Open 24 Hours', is24x7: true };

export default function AdminFacilitiesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: facilities = [] } = useQuery({ queryKey: ['admin-fac'], queryFn: () => apiFetch('/facilities') });
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);

  function startEdit(f: any) {
    setEditingId(f.id);
    setForm({
      titleEn: f.titleEn || '',
      titleGu: f.titleGu || '',
      descriptionEn: f.descriptionEn || '',
      descriptionGu: f.descriptionGu || '',
      category: f.category || 'GENERAL',
      timingText: f.timingText || 'Open 24 Hours',
      is24x7: Boolean(f.is24x7),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titleEn.trim() || !form.titleGu.trim()) {
      toast.error('Validation Error', 'Facility titles (English & Gujarati) are required.');
      return;
    }
    try {
      if (editingId) {
        await apiFetch(`/admin/facilities/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Facility Updated', `${form.titleEn} updated & cache refreshed.`);
        setEditingId(null);
      } else {
        await apiFetch('/admin/facilities', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Facility Added', `${form.titleEn} published & cache refreshed.`);
      }
      setForm(EMPTY);
      qc.invalidateQueries({ queryKey: ['admin-fac'] });
      qc.invalidateQueries({ queryKey: ['facilities'] });
    } catch (err: any) {
      toast.error('Facility Save Failed', err.message || 'Check fields');
    }
  }

  async function handleDel(id: number) {
    try {
      await apiFetch(`/admin/facilities/${id}`, { method: 'DELETE' });
      if (editingId === id) cancelEdit();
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

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`p-5 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3 ${
          editingId ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
        }`}
      >
        <input placeholder="Title (EN)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Title (GU)" value={form.titleGu} onChange={(e) => setForm({ ...form, titleGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Category (EMERGENCY/OT/ICU)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Description (EN)" value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Description (GU)" value={form.descriptionGu} onChange={(e) => setForm({ ...form, descriptionGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Timing" value={form.timingText} onChange={(e) => setForm({ ...form, timingText: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <label className="inline-flex items-center gap-2 text-xs font-bold px-2">
          <input type="checkbox" checked={form.is24x7} onChange={(e) => setForm({ ...form, is24x7: e.target.checked })} /> Open 24x7
        </label>
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
            {editingId ? <><Save className="w-4 h-4" /> Update Facility</> : <><Plus className="w-4 h-4" /> Add Facility</>}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="px-4 rounded-xl bg-white border border-slate-300 text-xs font-bold inline-flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {facilities.map((f: any) => (
          <div key={f.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-sm">{f.titleEn}</div>
              <div className="text-xs text-teal-700">{f.category} · {f.timingText}</div>
              <p className="text-xs text-slate-500 mt-1">{f.descriptionEn}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(f)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold"
              >
                <Pencil className="w-3 h-3" /> Edit
              </button>
              <ConfirmDeleteButton onConfirm={() => handleDel(f.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
