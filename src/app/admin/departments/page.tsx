'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { Building2, Plus, Trash2 } from 'lucide-react';

export default function AdminDepartmentsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: departments = [] } = useQuery({ queryKey: ['admin-depts'], queryFn: () => apiFetch('/departments') });
  const [form, setForm] = useState({ slug: '', nameEn: '', nameGu: '', descriptionEn: '', descriptionGu: '', floorLocation: 'Ground Floor' });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/admin/departments', { method: 'POST', body: JSON.stringify(form) });
      toast.success('Department Added', `${form.nameEn} saved & portal cache updated.`);
      setForm({ slug: '', nameEn: '', nameGu: '', descriptionEn: '', descriptionGu: '', floorLocation: 'Ground Floor' });
      qc.invalidateQueries({ queryKey: ['admin-depts'] });
      qc.invalidateQueries({ queryKey: ['departments'] });
    } catch (err: any) {
      toast.error('Could not add department', err.message || 'Check slug/fields');
    }
  }

  async function handleDelete(id: number) {
    try {
      await apiFetch(`/admin/departments/${id}`, { method: 'DELETE' });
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

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="Slug (e.g. orthopedics)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Name (English)" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Name (Gujarati)" value={form.nameGu} onChange={(e) => setForm({ ...form, nameGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Description (English)" value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm sm:col-span-2" />
        <input required placeholder="Floor Location" value={form.floorLocation} onChange={(e) => setForm({ ...form, floorLocation: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Description (Gujarati)" value={form.descriptionGu} onChange={(e) => setForm({ ...form, descriptionGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm sm:col-span-2" />
        <button type="submit" className="bg-teal-600 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
          <Plus className="w-4 h-4" /> Add Department
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {departments.map((d: any) => (
          <div key={d.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-start justify-between gap-3">
            <div>
              <div className="font-bold text-slate-900 text-sm">{d.nameEn} / {d.nameGu}</div>
              <div className="text-xs text-teal-700 font-semibold">{d.floorLocation}</div>
              <p className="text-xs text-slate-500 mt-1">{d.descriptionEn}</p>
            </div>
            <button type="button" onClick={() => handleDelete(d.id)} className="text-slate-400 hover:text-red-600 p-1">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
