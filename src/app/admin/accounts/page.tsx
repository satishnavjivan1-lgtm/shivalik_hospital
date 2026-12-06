'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { BarChart3, Plus, Trash2 } from 'lucide-react';

export default function AdminAccountsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [typeFilter, setTypeFilter] = useState('');
  const { data: summary } = useQuery({ queryKey: ['acc-summary'], queryFn: () => apiFetch('/admin/accounts/summary') });
  const { data: ledger = [] } = useQuery({
    queryKey: ['acc-ledger', typeFilter],
    queryFn: () => apiFetch(`/admin/accounts/ledger${typeFilter ? `?entryType=${typeFilter}` : ''}`),
  });

  const [form, setForm] = useState({ entryType: 'EXPENSE', category: 'ELECTRICITY', amount: '', paymentMode: 'CASH', description: '' });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/admin/accounts/ledger', { method: 'POST', body: JSON.stringify(form) });
      toast.success('Ledger Entry Saved', `${form.entryType} · ₹${Number(form.amount).toLocaleString('en-IN')} (${form.category})`);
      setForm({ ...form, amount: '', description: '' });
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

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-6 gap-3">
        <select value={form.entryType} onChange={(e) => setForm({ ...form, entryType: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          <option value="INCOME">INCOME (આવક)</option>
          <option value="EXPENSE">EXPENSE (ખર્ચ)</option>
        </select>
        <input required placeholder="Category (e.g. ELECTRICITY, OPD_FEE)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input type="number" required placeholder="Amount ₹" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
        <input required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border rounded-xl px-3 py-2 text-sm sm:col-span-2" />
        <button type="submit" className="bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
          <Plus className="w-4 h-4" /> Add Entry
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[700px]">
          <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Del</th>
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
                  <button type="button" onClick={() => handleDelete(e.id)} className="text-slate-400 hover:text-red-600">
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
