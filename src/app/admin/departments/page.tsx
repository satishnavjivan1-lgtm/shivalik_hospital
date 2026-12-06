'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { ConfirmDeleteButton } from '@/components/ui/ConfirmDeleteButton';
import { Building2, Plus, Pencil, Save, X } from 'lucide-react';

const EMPTY = { slug: '', nameEn: '', nameGu: '', descriptionEn: '', descriptionGu: '', floorLocation: 'Ground Floor' };

export default function AdminDepartmentsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: departments = [] } = useQuery({ queryKey: ['admin-depts'], queryFn: () => apiFetch('/departments') });
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);

  function startEdit(d: any) {
    setEditingId(d.id);
    setForm({
      slug: d.slug || '',
      nameEn: d.nameEn || '',
      nameGu: d.nameGu || '',
      descriptionEn: d.descriptionEn || '',
      descriptionGu: d.descriptionGu || '',
      floorLocation: d.floorLocation || 'Ground Floor',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.slug.trim() || !form.nameEn.trim() || !form.nameGu.trim()) {
      toast.error('Validation Error', 'Slug, English name & Gujarati name are required.');
      return;
    }
    try {
      if (editingId) {
        await apiFetch(`/admin/departments/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Department Updated', `${form.nameEn} updated & cache refreshed.`);
        setEditingId(null);
      } else {
        await apiFetch('/admin/departments', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Department Added', `${form.nameEn} saved & portal cache updated.`);
      }
      setForm(EMPTY);
      qc.invalidateQueries({ queryKey: ['admin-depts'] });
      qc.invalidateQueries({ queryKey: ['departments'] });
    } catch (err: any) {
      toast.error('Save Failed', err.message || 'Check slug/fields');
    }
  }

  async function handleDelete(id: number) {
    try {
      await apiFetch(`/admin/departments/${id}`, { method: 'DELETE' });
      if (editingId === id) cancelEdit();
      qc.invalidateQueries({ queryKey: ['admin-depts'] });
      qc.invalidateQueries({ queryKey: ['departments'] });
      toast.success('Department Deleted', 'Department removed.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message || 'Cannot delete department with linked doctors');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Building2 className="w-6 h-6 text-teal-600" />
        Departments Manager
      </h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`p-5 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3 ${
          editingId ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
        }`}
      >
        <input placeholder="Slug (e.g. orthopedics)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Name (English)" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Name (Gujarati)" value={form.nameGu} onChange={(e) => setForm({ ...form, nameGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Description (English)" value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm sm:col-span-2 bg-white" />
        <input placeholder="Floor Location" value={form.floorLocation} onChange={(e) => setForm({ ...form, floorLocation: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Description (Gujarati)" value={form.descriptionGu} onChange={(e) => setForm({ ...form, descriptionGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm sm:col-span-2 bg-white" />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
            {editingId ? <><Save className="w-4 h-4" /> Update</> : <><Plus className="w-4 h-4" /> Add Department</>}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="px-3 rounded-xl bg-white border border-slate-300 text-xs font-bold inline-flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {departments.map((d: any) => (
          <div key={d.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-sm">{d.nameEn} / {d.nameGu}</div>
              <div className="text-xs text-teal-700 font-semibold">{d.floorLocation} · {d.slug}</div>
              <p className="text-xs text-slate-500 mt-1">{d.descriptionEn}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(d)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold"
              >
                <Pencil className="w-3 h-3" /> Edit
              </button>
              <ConfirmDeleteButton onConfirm={() => handleDelete(d.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
