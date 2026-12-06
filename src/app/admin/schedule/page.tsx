'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { ConfirmDeleteButton } from '@/components/ui/ConfirmDeleteButton';
import { CalendarDays, Plus, Pencil, Save, X } from 'lucide-react';

const EMPTY = { dayOfWeek: 'MONDAY', startTime: '09:30 AM', endTime: '01:30 PM', sessionType: 'OPD', roomNumber: 'OPD-1', departmentId: '', doctorId: '' };

export default function AdminSchedulePage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: schedules = [] } = useQuery({ queryKey: ['admin-sch'], queryFn: () => apiFetch('/schedule') });
  const { data: depts = [] } = useQuery({ queryKey: ['admin-depts'], queryFn: () => apiFetch('/departments') });
  const { data: docs = [] } = useQuery({ queryKey: ['admin-doctors'], queryFn: () => apiFetch('/doctors') });

  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);

  function startEdit(s: any) {
    setEditingId(s.id);
    setForm({
      dayOfWeek: s.dayOfWeek || 'MONDAY',
      startTime: s.startTime || '09:30 AM',
      endTime: s.endTime || '01:30 PM',
      sessionType: s.sessionType || 'OPD',
      roomNumber: s.roomNumber || 'OPD-1',
      departmentId: String(s.departmentId || s.department?.id || ''),
      doctorId: String(s.doctorId || s.doctor?.id || ''),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.departmentId || !form.doctorId || !form.startTime.trim() || !form.endTime.trim()) {
      toast.error('Validation Error', 'Select department, doctor, and valid timings.');
      return;
    }
    try {
      if (editingId) {
        await apiFetch(`/admin/schedule/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Schedule Slot Updated', `${form.dayOfWeek} · ${form.startTime} – ${form.endTime}`);
        setEditingId(null);
        setForm(EMPTY);
      } else {
        await apiFetch('/admin/schedule', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Schedule Slot Added', `${form.dayOfWeek} · ${form.startTime} – ${form.endTime}`);
      }
      qc.invalidateQueries({ queryKey: ['admin-sch'] });
      qc.invalidateQueries({ queryKey: ['schedule'] });
    } catch (err: any) {
      toast.error('Could not save slot', err.message || 'Select department & doctor');
    }
  }

  async function delSlot(id: number) {
    try {
      await apiFetch(`/admin/schedule/${id}`, { method: 'DELETE' });
      if (editingId === id) cancelEdit();
      qc.invalidateQueries({ queryKey: ['admin-sch'] });
      qc.invalidateQueries({ queryKey: ['schedule'] });
      toast.success('Schedule Slot Removed', 'Weekly timetable updated.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message || 'Try again');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <CalendarDays className="w-6 h-6 text-teal-600" />
        Monday – Sunday Weekly Schedule Manager
      </h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`p-5 rounded-2xl border shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-3 ${
          editingId ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
        }`}
      >
        <select value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} placeholder="Start" className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} placeholder="End" className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <select value={form.sessionType} onChange={(e) => setForm({ ...form, sessionType: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          <option value="OPD">OPD</option>
          <option value="OPERATION">OPERATION</option>
          <option value="SPECIAL_CLINIC">SPECIAL_CLINIC</option>
        </select>
        <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white col-span-2">
          <option value="">-- Select Department --</option>
          {depts.map((d: any) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
        </select>
        <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          <option value="">-- Select Doctor --</option>
          {docs.map((d: any) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
        </select>
        <input value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} placeholder="Room (OPD-1)" className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <div className="col-span-2 sm:col-span-4 flex gap-2">
          <button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
            {editingId ? <><Save className="w-4 h-4" /> Update Slot</> : <><Plus className="w-4 h-4" /> Add Slot</>}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1">
              <X className="w-4 h-4" /> Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
          <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Day</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">Room</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {schedules.map((s: any) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-bold">{s.dayOfWeek} ({s.sessionType})</td>
                <td className="px-4 py-3 text-teal-700 font-semibold">{s.startTime} - {s.endTime}</td>
                <td className="px-4 py-3">{s.department?.nameEn}</td>
                <td className="px-4 py-3">{s.doctor?.nameEn}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{s.roomNumber}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <ConfirmDeleteButton onConfirm={() => delSlot(s.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
