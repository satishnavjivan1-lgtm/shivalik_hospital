'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Stethoscope, Plus, Trash2 } from 'lucide-react';

export default function AdminDoctorsPage() {
  const qc = useQueryClient();
  const { data: doctors = [] } = useQuery({ queryKey: ['admin-doctors'], queryFn: () => apiFetch('/doctors') });
  const { data: depts = [] } = useQuery({ queryKey: ['admin-depts'], queryFn: () => apiFetch('/departments') });
  const [form, setForm] = useState({ nameEn: '', nameGu: '', qualification: '', specializationEn: '', specializationGu: '', experienceYears: '10', departmentId: '' });

  async function addDoctor(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/admin/doctors', { method: 'POST', body: JSON.stringify({ ...form, isOnDuty: true }) });
    setForm({ nameEn: '', nameGu: '', qualification: '', specializationEn: '', specializationGu: '', experienceYears: '10', departmentId: '' });
    qc.invalidateQueries({ queryKey: ['admin-doctors'] });
    qc.invalidateQueries({ queryKey: ['doctors'] });
  }

  async function toggleDuty(doc: any) {
    await apiFetch(`/admin/doctors/${doc.id}`, { method: 'PUT', body: JSON.stringify({ isOnDuty: !doc.isOnDuty }) });
    qc.invalidateQueries({ queryKey: ['admin-doctors'] });
    qc.invalidateQueries({ queryKey: ['doctors'] });
  }

  async function delDoctor(id: number) {
    await apiFetch(`/admin/doctors/${id}`, { method: 'DELETE' });
    qc.invalidateQueries({ queryKey: ['admin-doctors'] });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Stethoscope className="w-6 h-6 text-teal-600" />
        Doctors &amp; On-Duty Status Manager
      </h1>

      <form onSubmit={addDoctor} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="Name (EN)" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Name (GU)" value={form.nameGu} onChange={(e) => setForm({ ...form, nameGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Qualification (e.g. MBBS, M.S.)" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Specialization (EN)" value={form.specializationEn} onChange={(e) => setForm({ ...form, specializationEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Specialization (GU)" value={form.specializationGu} onChange={(e) => setForm({ ...form, specializationGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          <option value="">-- Department --</option>
          {depts.map((d: any) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
        </select>
        <button type="submit" className="bg-teal-600 text-white font-bold rounded-xl text-sm py-2 sm:col-span-3 inline-flex items-center justify-center gap-1">
          <Plus className="w-4 h-4" /> Add Doctor
        </button>
      </form>

      <div className="space-y-3">
        {doctors.map((doc: any) => (
          <div key={doc.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-bold text-slate-900 text-sm">{doc.nameEn} ({doc.qualification})</div>
              <div className="text-xs text-slate-500">{doc.department?.nameEn} · {doc.specializationEn}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleDuty(doc)}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl ${doc.isOnDuty ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}
              >
                {doc.isOnDuty ? 'On Duty (Click to Toggle)' : 'On Leave (Click to Toggle)'}
              </button>
              <button type="button" onClick={() => delDoctor(doc.id)} className="text-slate-400 hover:text-red-600 p-1">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
