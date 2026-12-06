'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { ConfirmDeleteButton } from '@/components/ui/ConfirmDeleteButton';
import { Stethoscope, Plus, Pencil, Save, X } from 'lucide-react';

const EMPTY = { nameEn: '', nameGu: '', qualification: '', specializationEn: '', specializationGu: '', experienceYears: '10', departmentId: '' };

export default function AdminDoctorsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: doctors = [] } = useQuery({ queryKey: ['admin-doctors'], queryFn: () => apiFetch('/doctors') });
  const { data: depts = [] } = useQuery({ queryKey: ['admin-depts'], queryFn: () => apiFetch('/departments') });
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);

  function startEdit(doc: any) {
    setEditingId(doc.id);
    setForm({
      nameEn: doc.nameEn || '',
      nameGu: doc.nameGu || '',
      qualification: doc.qualification || '',
      specializationEn: doc.specializationEn || '',
      specializationGu: doc.specializationGu || '',
      experienceYears: String(doc.experienceYears ?? 10),
      departmentId: String(doc.departmentId || ''),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nameEn.trim() || !form.nameGu.trim() || !form.qualification.trim() || !form.departmentId) {
      toast.error('Validation Error', 'Doctor name, qualification, and department are required.');
      return;
    }
    try {
      if (editingId) {
        await apiFetch(`/admin/doctors/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Doctor Updated', `${form.nameEn} saved & portal cache refreshed.`);
        setEditingId(null);
      } else {
        await apiFetch('/admin/doctors', { method: 'POST', body: JSON.stringify({ ...form, isOnDuty: true }) });
        toast.success('Doctor Added', `${form.nameEn} added & portal cache refreshed.`);
      }
      setForm(EMPTY);
      qc.invalidateQueries({ queryKey: ['admin-doctors'] });
      qc.invalidateQueries({ queryKey: ['doctors'] });
    } catch (err: any) {
      toast.error('Could not save doctor', err.message || 'Check doctor inputs');
    }
  }

  async function toggleDuty(doc: any) {
    try {
      await apiFetch(`/admin/doctors/${doc.id}`, { method: 'PUT', body: JSON.stringify({ isOnDuty: !doc.isOnDuty }) });
      qc.invalidateQueries({ queryKey: ['admin-doctors'] });
      qc.invalidateQueries({ queryKey: ['doctors'] });
      toast.success('Duty Status Updated', `${doc.nameEn} is now ${!doc.isOnDuty ? 'On Duty' : 'On Leave'}`);
    } catch (err: any) {
      toast.error('Status Update Failed', err.message || 'Try again');
    }
  }

  async function delDoctor(id: number) {
    try {
      await apiFetch(`/admin/doctors/${id}`, { method: 'DELETE' });
      if (editingId === id) cancelEdit();
      qc.invalidateQueries({ queryKey: ['admin-doctors'] });
      qc.invalidateQueries({ queryKey: ['doctors'] });
      toast.success('Doctor Removed', 'Doctor profile deleted & cache refreshed.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message || 'Cannot delete doctor linked to schedules');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Stethoscope className="w-6 h-6 text-teal-600" />
        Doctors &amp; On-Duty Status Manager
      </h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`p-5 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3 ${
          editingId ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
        }`}
      >
        <input placeholder="Name (EN)" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Name (GU)" value={form.nameGu} onChange={(e) => setForm({ ...form, nameGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Qualification (e.g. MBBS, M.S.)" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Specialization (EN)" value={form.specializationEn} onChange={(e) => setForm({ ...form, specializationEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Specialization (GU)" value={form.specializationGu} onChange={(e) => setForm({ ...form, specializationGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <div className="grid grid-cols-2 gap-2">
          <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
            <option value="">-- Dept --</option>
            {depts.map((d: any) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
          </select>
          <input type="number" min={0} placeholder="Exp Yrs" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        </div>
        <div className="sm:col-span-3 flex gap-2">
          <button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
            {editingId ? <><Save className="w-4 h-4" /> Update Doctor</> : <><Plus className="w-4 h-4" /> Add Doctor</>}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="px-4 rounded-xl bg-white border border-slate-300 text-xs font-bold inline-flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {doctors.map((doc: any) => (
          <div key={doc.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-bold text-slate-900 text-sm">{doc.nameEn} ({doc.qualification})</div>
              <div className="text-xs text-slate-500">{doc.department?.nameEn} · {doc.specializationEn} · {doc.experienceYears}+ Yrs</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleDuty(doc)}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl ${doc.isOnDuty ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}
              >
                {doc.isOnDuty ? 'On Duty' : 'On Leave'}
              </button>
              <button
                type="button"
                onClick={() => startEdit(doc)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold"
              >
                <Pencil className="w-3 h-3" /> Edit
              </button>
              <ConfirmDeleteButton onConfirm={() => delDoctor(doc.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
