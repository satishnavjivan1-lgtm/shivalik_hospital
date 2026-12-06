'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { sanitizePhoneInput, validatePhone, validateRequiredText } from '@/lib/validation';
import { ConfirmDeleteButton } from '@/components/ui/ConfirmDeleteButton';
import { Users, Plus, IndianRupee, Pencil, Save, X } from 'lucide-react';

const EMPTY_STAFF = { name: '', role: 'NURSE', phone: '', monthlySalary: '15000', bankUpiDetails: '' };

export default function AdminStaffPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: staff = [] } = useQuery({ queryKey: ['admin-staff'], queryFn: () => apiFetch('/admin/staff') });

  const [staffForm, setStaffForm] = useState(EMPTY_STAFF);
  const [editingStaffId, setEditingStaffId] = useState<number | null>(null);
  const [payTarget, setPayTarget] = useState<any>(null);
  const [payForm, setPayForm] = useState({ monthYear: new Date().toISOString().slice(0, 7), daysPresent: '30', advanceDeducted: '0', paymentMode: 'BANK' });
  const [advTarget, setAdvTarget] = useState<any>(null);
  const [advAmt, setAdvAmt] = useState('');

  function startEditStaff(s: any) {
    setEditingStaffId(s.id);
    setStaffForm({
      name: s.name || '',
      role: s.role || 'NURSE',
      phone: s.phone || '',
      monthlySalary: String(Number(s.monthlySalary ?? 15000)),
      bankUpiDetails: s.bankUpiDetails || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEditStaff() {
    setEditingStaffId(null);
    setStaffForm(EMPTY_STAFF);
  }

  async function handleSubmitStaff(e: React.FormEvent) {
    e.preventDefault();
    const err = validateRequiredText(staffForm.name, 2, 'Staff name', 'Staff name', 'en') || validatePhone(staffForm.phone, 'en');
    if (err) {
      toast.error('Validation Error', err);
      return;
    }
    try {
      if (editingStaffId) {
        await apiFetch(`/admin/staff/${editingStaffId}`, { method: 'PUT', body: JSON.stringify(staffForm) });
        toast.success('Staff Updated', `${staffForm.name} (${staffForm.role}) updated.`);
        setEditingStaffId(null);
      } else {
        await apiFetch('/admin/staff', { method: 'POST', body: JSON.stringify(staffForm) });
        toast.success('Staff Member Added', `${staffForm.name} (${staffForm.role}) saved.`);
      }
      setStaffForm(EMPTY_STAFF);
      qc.invalidateQueries({ queryKey: ['admin-staff'] });
    } catch (err: any) {
      toast.error('Could not save staff', err.message || 'Check phone & salary inputs');
    }
  }

  async function handleDeleteStaff(id: number) {
    try {
      await apiFetch(`/admin/staff/${id}`, { method: 'DELETE' });
      if (editingStaffId === id) cancelEditStaff();
      qc.invalidateQueries({ queryKey: ['admin-staff'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success('Staff Removed', 'Staff member deactivated from directory.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message || 'Try again');
    }
  }

  async function handleGiveAdvance(e: React.FormEvent) {
    e.preventDefault();
    if (!advTarget) return;
    try {
      await apiFetch(`/admin/staff/${advTarget.id}/advance`, {
        method: 'POST',
        body: JSON.stringify({ amount: Number(advAmt), paymentMode: 'CASH' }),
      });
      toast.success('Advance Recorded', `₹${Number(advAmt).toLocaleString('en-IN')} given to ${advTarget.name}`);
      setAdvTarget(null);
      setAdvAmt('');
      qc.invalidateQueries({ queryKey: ['admin-staff'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    } catch (err: any) {
      toast.error('Advance Failed', err.message || 'Check amount');
    }
  }

  async function handlePaySalary(e: React.FormEvent) {
    e.preventDefault();
    if (!payTarget) return;
    try {
      await apiFetch('/admin/salaries/pay', {
        method: 'POST',
        body: JSON.stringify({ staffId: payTarget.id, ...payForm }),
      });
      toast.success('Salary Paid', `Salary for ${payTarget.name} (${payForm.monthYear}) settled.`);
      setPayTarget(null);
      qc.invalidateQueries({ queryKey: ['admin-staff'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    } catch (err: any) {
      toast.error('Salary Payout Failed', err.message || 'Check days present / deduction');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Users className="w-6 h-6 text-indigo-600" />
        Staff Directory, Advances (ઉપાડ) &amp; Salary Payouts
      </h1>

      <form
        onSubmit={handleSubmitStaff}
        noValidate
        className={`p-5 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-5 gap-3 ${
          editingStaffId ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
        }`}
      >
        <input placeholder="Staff Name" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} className="border rounded-xl px-3 py-2 text-sm sm:col-span-2 bg-white" />
        <select value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
          <option value="NURSE">Nurse</option>
          <option value="DOCTOR">Doctor</option>
          <option value="PHARMACIST">Pharmacist</option>
          <option value="RECEPTION">Reception</option>
          <option value="WARD_BOY">Ward Boy</option>
          <option value="CLEANING">Cleaning</option>
          <option value="ACCOUNTANT">Accountant</option>
        </select>
        <input type="tel" inputMode="numeric" maxLength={10} placeholder="10-digit Mobile" value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: sanitizePhoneInput(e.target.value) })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input type="number" placeholder="Monthly Salary ₹" value={staffForm.monthlySalary} onChange={(e) => setStaffForm({ ...staffForm, monthlySalary: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
        <input placeholder="Bank / UPI ID" value={staffForm.bankUpiDetails} onChange={(e) => setStaffForm({ ...staffForm, bankUpiDetails: e.target.value })} className="border rounded-xl px-3 py-2 text-sm sm:col-span-3 bg-white" />
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm py-2 inline-flex items-center justify-center gap-1">
            {editingStaffId ? <><Save className="w-4 h-4" /> Update Staff</> : <><Plus className="w-4 h-4" /> Add Staff Member</>}
          </button>
          {editingStaffId && (
            <button type="button" onClick={cancelEditStaff} className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1">
              <X className="w-4 h-4" /> Cancel
            </button>
          )}
        </div>
      </form>

      {advTarget && (
        <form onSubmit={handleGiveAdvance} noValidate className="bg-amber-50 border border-amber-300 p-4 rounded-2xl flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold">Give Salary Advance (ઉપાડ) to {advTarget.name}:</span>
          <input type="number" placeholder="Amount ₹" value={advAmt} onChange={(e) => setAdvAmt(e.target.value)} className="border rounded-xl px-3 py-1.5 text-sm bg-white" />
          <button type="submit" className="bg-amber-600 text-white text-xs font-bold px-4 py-2 rounded-xl">Confirm Advance</button>
          <button type="button" onClick={() => setAdvTarget(null)} className="text-xs">Cancel</button>
        </form>
      )}

      {payTarget && (
        <form onSubmit={handlePaySalary} noValidate className="bg-emerald-50 border border-emerald-300 p-4 rounded-2xl flex flex-wrap items-center gap-3 text-xs">
          <span className="font-bold text-sm">Pay Salary: {payTarget.name} (Base ₹{Number(payTarget.monthlySalary)}, Adv ₹{Number(payTarget.advanceTaken)})</span>
          <input value={payForm.monthYear} onChange={(e) => setPayForm({ ...payForm, monthYear: e.target.value })} placeholder="YYYY-MM" className="border rounded-xl px-3 py-1.5 bg-white w-28" />
          <input type="number" max={31} value={payForm.daysPresent} onChange={(e) => setPayForm({ ...payForm, daysPresent: e.target.value })} placeholder="Days" className="border rounded-xl px-3 py-1.5 bg-white w-20" />
          <input type="number" value={payForm.advanceDeducted} onChange={(e) => setPayForm({ ...payForm, advanceDeducted: e.target.value })} placeholder="Deduct Adv" className="border rounded-xl px-3 py-1.5 bg-white w-28" />
          <select value={payForm.paymentMode} onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })} className="border rounded-xl px-3 py-1.5 bg-white">
            <option value="BANK">Bank Transfer</option>
            <option value="UPI">UPI</option>
            <option value="CASH">Cash</option>
          </select>
          <button type="submit" className="bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5" /> Release Salary
          </button>
          <button type="button" onClick={() => setPayTarget(null)}>Cancel</button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[780px]">
          <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Staff Member</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Monthly Salary</th>
              <th className="px-4 py-3">Advance Taken</th>
              <th className="px-4 py-3">Last Paid</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staff.map((s: any) => (
              <tr key={s.id}>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{s.name}</div>
                  <div className="text-xs text-slate-500">{s.phone} · {s.bankUpiDetails || '-'}</div>
                </td>
                <td className="px-4 py-3 font-semibold text-xs">{s.role}</td>
                <td className="px-4 py-3 font-bold">₹ {Number(s.monthlySalary).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 font-bold text-amber-700">₹ {Number(s.advanceTaken).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {s.salaryPayments?.[0]
                    ? `${s.salaryPayments[0].monthYear}: ₹${Number(s.salaryPayments[0].netPaid).toLocaleString('en-IN')}`
                    : 'Not paid yet'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditStaff(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPayTarget(s); setPayForm({ ...payForm, advanceDeducted: String(Number(s.advanceTaken)) }); }}
                      className="bg-emerald-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg"
                    >
                      Pay Salary
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdvTarget(s)}
                      className="bg-amber-100 text-amber-900 text-xs font-bold px-2.5 py-1 rounded-lg"
                    >
                      + Advance
                    </button>
                    <ConfirmDeleteButton onConfirm={() => handleDeleteStaff(s.id)} />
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
