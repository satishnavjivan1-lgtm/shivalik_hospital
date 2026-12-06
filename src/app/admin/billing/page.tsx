'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { Wallet, Plus, MessageCircle } from 'lucide-react';

export default function AdminBillingPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: bills = [] } = useQuery({ queryKey: ['admin-bills'], queryFn: () => apiFetch('/admin/bills') });
  const { data: patients = [] } = useQuery({ queryKey: ['admin-patients'], queryFn: () => apiFetch('/admin/patients') });

  const [billForm, setBillForm] = useState({ patientId: '', consultationFee: '500', operationCharges: '0', roomCharges: '0', labCharges: '0', pharmacyCharges: '0', paidAmount: '500', paymentMode: 'CASH' });
  const [recoverTarget, setRecoverTarget] = useState<any>(null);
  const [recoverAmt, setRecoverAmt] = useState('');
  const [recoverMode, setRecoverMode] = useState('CASH');

  async function handleCreateBill(e: React.FormEvent) {
    e.preventDefault();
    try {
      const bill: any = await apiFetch('/admin/bills', { method: 'POST', body: JSON.stringify(billForm) });
      setBillForm({ patientId: '', consultationFee: '500', operationCharges: '0', roomCharges: '0', labCharges: '0', pharmacyCharges: '0', paidAmount: '500', paymentMode: 'CASH' });
      qc.invalidateQueries({ queryKey: ['admin-bills'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success('Patient Bill Created', `Bill ${bill?.billNo || ''} generated & Accounts updated.`);
    } catch (err: any) {
      toast.error('Billing Failed', err.message || 'Check patient selection and amounts');
    }
  }

  async function handleRecover(e: React.FormEvent) {
    e.preventDefault();
    if (!recoverTarget) return;
    try {
      await apiFetch(`/admin/bills/${recoverTarget.id}/recover`, {
        method: 'POST',
        body: JSON.stringify({ amount: Number(recoverAmt), paymentMode: recoverMode }),
      });
      toast.success('Recovery Recorded', `₹${Number(recoverAmt).toLocaleString('en-IN')} received for ${recoverTarget.billNo}`);
      setRecoverTarget(null);
      setRecoverAmt('');
      qc.invalidateQueries({ queryKey: ['admin-bills'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    } catch (err: any) {
      toast.error('Recovery Failed', err.message || 'Check recovery amount');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Wallet className="w-6 h-6 text-amber-600" />
        Patient Billing &amp; Payment Recovery
      </h1>

      <form onSubmit={handleCreateBill} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-teal-600" /> Create Patient Bill
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <select required value={billForm.patientId} onChange={(e) => setBillForm({ ...billForm, patientId: e.target.value })} className="col-span-2 border rounded-xl px-3 py-2 text-sm bg-white">
            <option value="">-- Select Patient --</option>
            {patients.map((p: any) => (
              <option key={p.id} value={p.id}>{p.uhid} — {p.name} ({p.phone})</option>
            ))}
          </select>
          <div>
            <label className="block font-bold text-slate-600 mb-0.5">OPD Fee ₹</label>
            <input type="number" value={billForm.consultationFee} onChange={(e) => setBillForm({ ...billForm, consultationFee: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-0.5">OT / Surgery ₹</label>
            <input type="number" value={billForm.operationCharges} onChange={(e) => setBillForm({ ...billForm, operationCharges: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-0.5">Room / IPD ₹</label>
            <input type="number" value={billForm.roomCharges} onChange={(e) => setBillForm({ ...billForm, roomCharges: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-0.5">Lab + Med ₹</label>
            <input type="number" value={billForm.labCharges} onChange={(e) => setBillForm({ ...billForm, labCharges: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-0.5">Initial Paid ₹</label>
            <input type="number" value={billForm.paidAmount} onChange={(e) => setBillForm({ ...billForm, paidAmount: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
          </div>
          <div className="flex items-end">
            <button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-sm">
              Generate Bill
            </button>
          </div>
        </div>
      </form>

      {recoverTarget && (
        <form onSubmit={handleRecover} className="bg-amber-50 border border-amber-300 p-4 rounded-2xl flex flex-wrap items-center gap-3">
          <div className="text-xs font-bold text-slate-900">
            Recover Due for {recoverTarget.billNo} ({recoverTarget.patient?.name}) — Max Due: ₹{Number(recoverTarget.dueAmount)}
          </div>
          <input type="number" required value={recoverAmt} onChange={(e) => setRecoverAmt(e.target.value)} placeholder="Received Amount ₹" className="border rounded-xl px-3 py-1.5 text-sm bg-white" />
          <select value={recoverMode} onChange={(e) => setRecoverMode(e.target.value)} className="border rounded-xl px-3 py-1.5 text-sm bg-white">
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="PMJAY">PMJAY Claim</option>
            <option value="BANK">Bank</option>
          </select>
          <button type="submit" className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-xl">Record Recovery</button>
          <button type="button" onClick={() => setRecoverTarget(null)} className="text-xs px-2">Cancel</button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[760px]">
          <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Bill No</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Paid</th>
              <th className="px-4 py-3">Pending Due</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bills.map((b: any) => {
              const due = Number(b.dueAmount);
              const waMsg = encodeURIComponent(
                `નમસ્તે ${b.patient?.name}, શિવાલિક હોસ્પિટલ (જામખંભાળિયા) ના બિલ નં. ${b.billNo} મુજબ ₹${due.toFixed(2)} બાકી છે. કૃપા કરીને વહેલી તકે પેમેન્ટ જમા કરાવવા વિનંતી. હેલ્પલાઇન: 079840 60653`
              );
              return (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-mono font-bold">{b.billNo}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{b.patient?.name}</div>
                    <div className="text-xs text-slate-500">{b.patient?.phone}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold">₹ {Number(b.totalAmount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-emerald-700 font-semibold">₹ {Number(b.paidAmount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 font-extrabold text-red-700">₹ {due.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${b.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex items-center gap-2">
                    {due > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => { setRecoverTarget(b); setRecoverAmt(String(due)); }}
                          className="bg-teal-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg"
                        >
                          Collect Due
                        </button>
                        <a
                          href={`https://wa.me/91${(b.patient?.phone || '').replace(/\D/g, '')}?text=${waMsg}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 bg-green-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Remind
                        </a>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
