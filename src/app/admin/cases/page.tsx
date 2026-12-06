'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { sanitizePhoneInput, validatePhone, validateRequiredText } from '@/lib/validation';
import { ClipboardList, Plus, Save } from 'lucide-react';

export default function AdminCasesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState('');
  const [editing, setEditing] = useState<any>(null);
  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState({ name: '', phone: '', age: '35', caseType: 'WALK_IN', complaints: '', isAyushmanCardHolder: false });

  const { data: cases = [] } = useQuery({
    queryKey: ['admin-cases', statusFilter],
    queryFn: () => apiFetch(`/admin/cases${statusFilter ? `?status=${statusFilter}` : ''}`),
  });

  async function handleCreateWalkIn(e: React.FormEvent) {
    e.preventDefault();
    const nameErr = validateRequiredText(newForm.name, 2, 'દર્દીનું નામ', 'Patient name', 'en');
    const phoneErr = validatePhone(newForm.phone, 'en');
    const compErr = validateRequiredText(newForm.complaints, 2, 'Complaints', 'Complaints', 'en');
    const err = nameErr || phoneErr || compErr;
    if (err) {
      toast.error('Validation Error', err);
      return;
    }
    try {
      const res: any = await apiFetch('/admin/cases', { method: 'POST', body: JSON.stringify(newForm) });
      setShowNew(false);
      setNewForm({ name: '', phone: '', age: '35', caseType: 'WALK_IN', complaints: '', isAyushmanCardHolder: false });
      qc.invalidateQueries({ queryKey: ['admin-cases'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success('Patient Case Created', `Case No: ${res.caseNo} · Token #${res.tokenNumber}`);
    } catch (err: any) {
      toast.error('Could not create case', err.message || 'Check patient fields');
    }
  }

  async function handleUpdateCase(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    try {
      await apiFetch(`/admin/cases/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: editing.status,
          diagnosisNotes: editing.diagnosisNotes,
          prescriptionNotes: editing.prescriptionNotes,
        }),
      });
      toast.success('Case Updated', `${editing.caseNo} marked as ${editing.status}`);
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin-cases'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    } catch (err: any) {
      toast.error('Case Update Failed', err.message || 'Try again');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-teal-600" />
          Patient Cases &amp; Online Queue
        </h1>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-300 bg-white rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <option value="">All Statuses</option>
            <option value="REQUESTED">Online Requested</option>
            <option value="IN_QUEUE">In Queue</option>
            <option value="CONSULTING">Consulting</option>
            <option value="ADMITTED">Admitted</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <button
            type="button"
            onClick={() => setShowNew(!showNew)}
            className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
          >
            <Plus className="w-4 h-4" /> Walk-in / Emergency Case
          </button>
        </div>
      </div>

      {showNew && (
        <form onSubmit={handleCreateWalkIn} noValidate className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input placeholder="Patient Name" value={newForm.name} onChange={(e) => setNewForm({ ...newForm, name: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
          <input type="tel" inputMode="numeric" maxLength={10} placeholder="10-digit Mobile" value={newForm.phone} onChange={(e) => setNewForm({ ...newForm, phone: sanitizePhoneInput(e.target.value) })} className="border rounded-xl px-3 py-2 text-sm" />
          <select value={newForm.caseType} onChange={(e) => setNewForm({ ...newForm, caseType: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
            <option value="WALK_IN">Walk-in OPD</option>
            <option value="EMERGENCY">Emergency</option>
            <option value="IPD">IPD Admission</option>
          </select>
          <input required placeholder="Complaints / Symptoms" value={newForm.complaints} onChange={(e) => setNewForm({ ...newForm, complaints: e.target.value })} className="sm:col-span-2 border rounded-xl px-3 py-2 text-sm" />
          <button type="submit" className="bg-slate-900 text-white font-bold rounded-xl text-sm py-2">Create Case</button>
        </form>
      )}

      {editing && (
        <form onSubmit={handleUpdateCase} className="bg-amber-50 border border-amber-300 p-5 rounded-2xl space-y-3">
          <div className="font-bold text-sm text-slate-900">
            Updating {editing.caseNo} — {editing.patient?.name}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
              <option value="REQUESTED">REQUESTED</option>
              <option value="IN_QUEUE">IN_QUEUE</option>
              <option value="CONSULTING">CONSULTING</option>
              <option value="ADMITTED">ADMITTED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
            <input placeholder="Diagnosis Notes" value={editing.diagnosisNotes || ''} onChange={(e) => setEditing({ ...editing, diagnosisNotes: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white sm:col-span-2" />
          </div>
          <textarea rows={2} placeholder="Prescription / Medicines Note" value={editing.prescriptionNotes || ''} onChange={(e) => setEditing({ ...editing, prescriptionNotes: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm bg-white" />
          <div className="flex gap-2">
            <button type="submit" className="inline-flex items-center gap-1 bg-teal-600 text-white text-xs font-bold px-4 py-2 rounded-xl">
              <Save className="w-4 h-4" /> Save Case Notes
            </button>
            <button type="button" onClick={() => setEditing(null)} className="text-xs font-semibold px-3 py-2">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[720px]">
          <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Case / Token</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Complaints &amp; Notes</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cases.map((c: any) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-mono font-bold text-slate-900">{c.caseNo}</div>
                  <div className="text-xs text-teal-700 font-bold">Token #{c.tokenNumber}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{c.patient?.name}</div>
                  <div className="text-xs text-slate-500">{c.patient?.phone} {c.patient?.isAyushmanCardHolder ? '· PMJAY' : ''}</div>
                </td>
                <td className="px-4 py-3 text-xs font-semibold">{c.caseType}</td>
                <td className="px-4 py-3 max-w-xs">
                  <div className="text-xs text-slate-800">{c.complaints}</div>
                  {c.prescriptionNotes && <div className="text-[11px] text-emerald-700 mt-0.5">Rx: {c.prescriptionNotes}</div>}
                </td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800">{c.status}</span>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setEditing(c)}
                    className="text-xs font-bold text-blue-700 hover:underline"
                  >
                    Consult / Update
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
