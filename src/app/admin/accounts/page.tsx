'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { ConfirmDeleteButton } from '@/components/ui/ConfirmDeleteButton';
import { BarChart3, Plus, Pencil, Save, X } from 'lucide-react';

const EMPTY = { entryType: 'EXPENSE', category: 'ELECTRICITY', amount: '', paymentMode: 'CASH', description: '' };

export default function AdminAccountsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [typeFilter, setTypeFilter] = useState('');
  const { data: summary } = useQuery({ queryKey: ['acc-summary'], queryFn: () => apiFetch('/admin/accounts/summary') });
  const { data: ledger = [] } = useQuery({
    queryKey: ['acc-ledger', typeFilter],
    queryFn: () => apiFetch(`/admin/accounts/ledger${typeFilter ? `?entryType=${typeFilter}` : ''}`),
  });

  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);

  function startEdit(e: any) {
    setEditingId(e.id);
    setForm({
      entryType: e.entryType || 'EXPENSE',
      category: e.category || '',
      amount: String(Number(e.amount) || ''),
      paymentMode: e.paymentMode || 'CASH',
      description: e.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.category.trim() || !form.description.trim() || Number(form.amount) <= 0) {
      toast.error('Validation Error', 'Enter valid category, positive amount, and description.');
      return;
    }
    try {
      if (editingId) {
        await apiFetch(`/admin/accounts/ledger/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Ledger Entry Updated', `${form.entryType} · ₹${Number(form.amount).toLocaleString('en-IN')}`);
        setEditingId(null);
      } else {
        await apiFetch('/admin/accounts/ledger', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Ledger Entry Saved', `${form.entryType} · ₹${Number(form.amount).toLocaleString('en-IN')} (${form.category})`);
      }
      setForm(EMPTY);
      qc.invalidateQueries({ queryKey: ['acc-ledger'] });
      qc.invalidateQueries({ queryKey: ['acc-summary'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    } catch (err: any) {
      toast.error('Entry Failed', err.message || 'Check amount and description');
    }
  }

  async function handleDelete(id: number) {
    try {
      await apiFetch(`/admin/accounts/ledger/${id}`, { method: 'DELETE' });
      if (editingId === id) cancelEdit();
      qc.invalidateQueries({ queryKey: ['acc-ledger'] });
      qc.invalidateQueries({ queryKey: ['acc-summary'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success('Ledger Entry Deleted', 'Accounts summary recalculated.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message || 'Try again');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-teal-600" />
          Hospital Income, Expense &amp; Net Balance (P&amp;L)
        </h1>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="border rounded-xl px-3 py-2 text-xs font-bold bg-white">
          <option value="">All Entries (Income + Expense)</option>
          <option value="INCOME">Income Only (આવક)</option>
          <option value="EXPENSE">Expense Only (ખર્ચ)</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Total Income (આવક)</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">₹ {(summary?.totalIncome ?? 0).toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Total Expense (ખર્ચ)</div>
          <div className="text-2xl font-extrabold text-red-700 mt-1">₹ {(summary?.totalExpense ?? 0).toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Net Profit / Balance</div>
          <div className={`text-2xl font-extrabold mt-1 ${(summary?.netProfit ?? 0) >= 0 ? 'text-teal-700' : 'text-red-700'}`}>
            ₹ {(summary?.netProfit ?? 0).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Due Recoveries / Monthly Salary</div>
          <div className="text-sm font-bold text-amber-700 mt-1">
            Due: ₹{(summary?.pendingRecoveries ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-600">Salary/mo: ₹{(summary?.monthlySalaryLiability ?? 0).toLocaleString('en-IN')}</div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`p-5 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-6 gap-3 ${
          editingId ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
        }`}
      >
        <select value={form.entryType} onChange={(e) => setForm({ ...form, entryType: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          <option value="INCOME">INCOME (આવક)</option>
          <option value="EXPENSE">EXPENSE (ખર્ચ)</option>
        </select>
        <input placeholder="Category (ELECTRICITY, OPD_FEE)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input type="number" placeholder="Amount ₹" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border rounded-xl px-3 py-2 text-sm sm:col-span-2 bg-white" />
        <div className="flex gap-1.5">
          <button type="submit" className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-sm py-2 px-3 inline-flex items-center justify-center gap-1">
            {editingId ? <><Save className="w-4 h-4" /> Update</> : <><Plus className="w-4 h-4" /> Add</>}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[740px]">
          <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ledger.map((e: any) => (
              <tr key={e.id}>
                <td className="px-4 py-3 text-xs text-slate-500">{new Date(e.entryDate).toLocaleDateString('en-IN')}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${e.entryType === 'INCOME' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {e.entryType}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs font-bold text-slate-700">{e.category}</td>
                <td className="px-4 py-3 text-xs text-slate-700">{e.description}</td>
                <td className={`px-4 py-3 font-extrabold ${e.entryType === 'INCOME' ? 'text-emerald-700' : 'text-red-700'}`}>
                  {e.entryType === 'INCOME' ? '+' : '-'} ₹ {Number(e.amount).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(e)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <ConfirmDeleteButton onConfirm={() => handleDelete(e.id)} />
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
