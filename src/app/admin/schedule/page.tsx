'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { CalendarDays, Plus, Trash2 } from 'lucide-react';

export default function AdminSchedulePage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: schedules = [] } = useQuery({ queryKey: ['admin-sch'], queryFn: () => apiFetch('/schedule') });
  const { data: depts = [] } = useQuery({ queryKey: ['admin-depts'], queryFn: () => apiFetch('/departments') });
  const { data: docs = [] } = useQuery({ queryKey: ['admin-doctors'], queryFn: () => apiFetch('/doctors') });

  const [form, setForm] = useState({ dayOfWeek: 'MONDAY', startTime: '09:30 AM', endTime: '01:30 PM', sessionType: 'OPD', roomNumber: 'OPD-1', departmentId: '', doctorId: '' });

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/admin/schedule', { method: 'POST', body: JSON.stringify(form) });
      toast.success('Schedule Slot Added', `${form.dayOfWeek} · ${form.startTime} – ${form.endTime}`);
      qc.invalidateQueries({ queryKey: ['admin-sch'] });
      qc.invalidateQueries({ queryKey: ['schedule'] });
    } catch (err: any) {
      toast.error('Could not add slot', err.message || 'Select department & doctor');
    }
  }

  async function delSlot(id: number) {
    try {
      await apiFetch(`/admin/schedule/${id}`, { method: 'DELETE' });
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

      <form onSubmit={addSlot} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-3">
        <select value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} placeholder="Start" className="border rounded-xl px-3 py-2 text-sm" />
        <input required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} placeholder="End" className="border rounded-xl px-3 py-2 text-sm" />
        <select value={form.sessionType} onChange={(e) => setForm({ ...form, sessionType: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          <option value="OPD">OPD</option>
          <option value="OPERATION">OPERATION</option>
          <option value="SPECIAL_CLINIC">SPECIAL_CLINIC</option>
        </select>
        <select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white col-span-2">
          <option value="">-- Select Department --</option>
          {depts.map((d: any) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
        </select>
        <select required value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          <option value="">-- Select Doctor --</option>
          {docs.map((d: any) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
        </select>
        <button type="submit" className="bg-teal-600 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
          <Plus className="w-4 h-4" /> Add Slot
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[650px]">
          <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Day</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">Del</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {schedules.map((s: any) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-bold">{s.dayOfWeek} ({s.sessionType})</td>
                <td className="px-4 py-3 text-teal-700 font-semibold">{s.startTime} - {s.endTime}</td>
                <td className="px-4 py-3">{s.department?.nameEn}</td>
                <td className="px-4 py-3">{s.doctor?.nameEn}</td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => delSlot(s.id)} className="text-slate-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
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
