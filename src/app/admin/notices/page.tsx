'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { ConfirmDeleteButton } from '@/components/ui/ConfirmDeleteButton';
import { Bell, Plus, CheckCircle2, Pencil, Save, X } from 'lucide-react';

const EMPTY = { titleEn: '', titleGu: '', contentEn: '', contentGu: '', category: 'ANNOUNCEMENT', isPinned: false };

export default function AdminNoticesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: notices = [] } = useQuery({ queryKey: ['admin-notices'], queryFn: () => apiFetch('/notices') });
  const { data: inquiries = [] } = useQuery({ queryKey: ['admin-inq'], queryFn: () => apiFetch('/admin/inquiries') });

  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);

  function startEdit(n: any) {
    setEditingId(n.id);
    setForm({
      titleEn: n.titleEn || '',
      titleGu: n.titleGu || '',
      contentEn: n.contentEn || '',
      contentGu: n.contentGu || '',
      category: n.category || 'ANNOUNCEMENT',
      isPinned: Boolean(n.isPinned),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titleEn.trim() || !form.titleGu.trim() || !form.contentEn.trim()) {
      toast.error('Validation Error', 'Title (EN & GU) and content are required.');
      return;
    }
    try {
      if (editingId) {
        await apiFetch(`/admin/notices/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Notice Updated', `${form.titleEn} updated & cache refreshed.`);
        setEditingId(null);
      } else {
        await apiFetch('/admin/notices', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Notice Published', `${form.titleEn} is now live on the portal.`);
      }
      setForm(EMPTY);
      qc.invalidateQueries({ queryKey: ['admin-notices'] });
      qc.invalidateQueries({ queryKey: ['notices'] });
    } catch (err: any) {
      toast.error('Save Failed', err.message || 'Could not save notice');
    }
  }

  async function delNotice(id: number) {
    try {
      await apiFetch(`/admin/notices/${id}`, { method: 'DELETE' });
      if (editingId === id) cancelEdit();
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

  async function delInquiry(id: number) {
    try {
      await apiFetch(`/admin/inquiries/${id}`, { method: 'DELETE' });
      qc.invalidateQueries({ queryKey: ['admin-inq'] });
      toast.success('Inquiry Deleted', 'Inquiry removed.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message || 'Try again');
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Bell className="w-6 h-6 text-amber-600" />
        Notices &amp; Family Inquiries Manager
      </h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`p-5 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3 ${
          editingId ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
        }`}
      >
        <input placeholder="Title (EN)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Title (GU)" value={form.titleGu} onChange={(e) => setForm({ ...form, titleGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <textarea placeholder="Content (EN)" value={form.contentEn} onChange={(e) => setForm({ ...form, contentEn: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <textarea placeholder="Content (GU)" value={form.contentGu} onChange={(e) => setForm({ ...form, contentGu: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <label className="inline-flex items-center gap-2 text-xs font-bold">
          <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} /> Pin Notice
        </label>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
            {editingId ? <><Save className="w-4 h-4" /> Update Notice</> : <><Plus className="w-4 h-4" /> Publish Notice</>}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1">
              <X className="w-4 h-4" /> Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h2 className="font-bold text-sm text-slate-900">Published Notices</h2>
          {notices.map((n: any) => (
            <div key={n.id} className="p-3 rounded-xl bg-slate-50 flex items-start justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-bold text-slate-900">{n.titleEn}</div>
                <div className="text-slate-600 mt-0.5">{n.contentEn}</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(n)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold"
                >
                  <Pencil className="w-3 h-3" /> Edit
                </button>
                <ConfirmDeleteButton onConfirm={() => delNotice(n.id)} />
              </div>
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
                <div className="min-w-0">
                  <div className="font-bold text-slate-900">{q.patientOrFamilyName} ({q.phone})</div>
                  <div className="text-slate-600 mt-0.5">{q.message}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleInquiry(q)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold ${
                      q.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> {q.status}
                  </button>
                  <ConfirmDeleteButton onConfirm={() => delInquiry(q.id)} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
