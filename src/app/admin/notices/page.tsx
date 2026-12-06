'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { Bell, Plus, Trash2, CheckCircle2 } from 'lucide-react';

export default function AdminNoticesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: notices = [] } = useQuery({ queryKey: ['admin-notices'], queryFn: () => apiFetch('/notices') });
  const { data: inquiries = [] } = useQuery({ queryKey: ['admin-inq'], queryFn: () => apiFetch('/admin/inquiries') });

  const [form, setForm] = useState({ titleEn: '', titleGu: '', contentEn: '', contentGu: '', category: 'ANNOUNCEMENT', isPinned: false });

  async function addNotice(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/admin/notices', { method: 'POST', body: JSON.stringify(form) });
      toast.success('Notice Published', `${form.titleEn} is now live on the portal.`);
      setForm({ titleEn: '', titleGu: '', contentEn: '', contentGu: '', category: 'ANNOUNCEMENT', isPinned: false });
      qc.invalidateQueries({ queryKey: ['admin-notices'] });
      qc.invalidateQueries({ queryKey: ['notices'] });
    } catch (err: any) {
      toast.error('Publish Failed', err.message || 'Could not publish notice');
    }
  }

  async function delNotice(id: number) {
    try {
      await apiFetch(`/admin/notices/${id}`, { method: 'DELETE' });
      qc.invalidateQueries({ queryKey: ['admin-notices'] });
      qc.invalidateQueries({ queryKey: ['notices'] });
      toast.success('Notice Deleted', 'Notice removed from portal.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message || 'Try again');
    }
  }

  async function toggleInquiry(inq: any) {
    try {
      const nextStatus = inq.status === 'PENDING' ? 'RESOLVED' : 'PENDING';
      await apiFetch(`/admin/inquiries/${inq.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      qc.invalidateQueries({ queryKey: ['admin-inq'] });
      toast.success('Inquiry Updated', `${inq.patientOrFamilyName} marked as ${nextStatus}`);
    } catch (err: any) {
      toast.error('Update Failed', err.message || 'Try again');
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Bell className="w-6 h-6 text-amber-600" />
        Notices &amp; Family Inquiries Manager
      </h1>

      <form onSubmit={addNotice} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input required placeholder="Title (EN)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Title (GU)" value={form.titleGu} onChange={(e) => setForm({ ...form, titleGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <textarea required placeholder="Content (EN)" value={form.contentEn} onChange={(e) => setForm({ ...form, contentEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <textarea required placeholder="Content (GU)" value={form.contentGu} onChange={(e) => setForm({ ...form, contentGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <label className="inline-flex items-center gap-2 text-xs font-bold">
          <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} /> Pin Notice
        </label>
        <button type="submit" className="bg-teal-600 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
          <Plus className="w-4 h-4" /> Publish Notice
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h2 className="font-bold text-sm text-slate-900">Published Notices</h2>
          {notices.map((n: any) => (
            <div key={n.id} className="p-3 rounded-xl bg-slate-50 flex items-start justify-between gap-2 text-xs">
              <div>
                <div className="font-bold text-slate-900">{n.titleEn}</div>
                <div className="text-slate-600 mt-0.5">{n.contentEn}</div>
              </div>
              <button type="button" onClick={() => delNotice(n.id)} className="text-slate-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h2 className="font-bold text-sm text-slate-900">Family Front Inquiries</h2>
          {inquiries.length === 0 ? (
            <p className="text-xs text-slate-500">No inquiries yet.</p>
          ) : (
            inquiries.map((q: any) => (
              <div key={q.id} className="p-3 rounded-xl bg-slate-50 flex items-start justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-slate-900">{q.patientOrFamilyName} ({q.phone})</div>
                  <div className="text-slate-600 mt-0.5">{q.message}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleInquiry(q)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold shrink-0 ${
                    q.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> {q.status}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
