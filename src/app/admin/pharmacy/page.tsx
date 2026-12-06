'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { sanitizePhoneInput, isValidIndianPhone } from '@/lib/validation';
import { Pill, Plus, ShoppingCart } from 'lucide-react';

export default function AdminPharmacyPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: medicines = [] } = useQuery({ queryKey: ['admin-meds'], queryFn: () => apiFetch('/admin/medicines') });
  const { data: sales = [] } = useQuery({ queryKey: ['admin-med-sales'], queryFn: () => apiFetch('/admin/pharmacy-sales') });

  const [medForm, setMedForm] = useState({ name: '', batchNo: '', expiryDate: '2027-12-31', stockQty: '50', minStockQty: '20', purchasePrice: '50', salePrice: '80' });
  const [saleForm, setSaleForm] = useState({ patientName: '', phone: '', paymentMode: 'CASH', medicineId: '', qty: '1' });
  const [msg, setMsg] = useState('');

  async function addMedicine(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/admin/medicines', { method: 'POST', body: JSON.stringify(medForm) });
      toast.success('Medicine Stock Added', `${medForm.name} (${medForm.stockQty} units) saved.`);
      setMedForm({ name: '', batchNo: '', expiryDate: '2027-12-31', stockQty: '50', minStockQty: '20', purchasePrice: '50', salePrice: '80' });
      qc.invalidateQueries({ queryKey: ['admin-meds'] });
    } catch (err: any) {
      toast.error('Medicine Save Failed', err.message || 'Check batch & numeric fields');
    }
  }

  async function createSale(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    if (!saleForm.patientName.trim()) {
      toast.error('Patient Name Required', 'Enter patient name before generating bill.');
      return;
    }
    if (saleForm.phone && !isValidIndianPhone(saleForm.phone)) {
      toast.error('Invalid Mobile Number', 'Enter 10-digit mobile number or leave it blank.');
      return;
    }
    if (!saleForm.medicineId) {
      toast.error('Select Medicine', 'Please choose a medicine before generating bill.');
      return;
    }
    try {
      const sale: any = await apiFetch('/admin/pharmacy-sales', {
        method: 'POST',
        body: JSON.stringify({
          patientName: saleForm.patientName,
          phone: saleForm.phone,
          paymentMode: saleForm.paymentMode,
          items: [{ medicineId: Number(saleForm.medicineId), qty: Number(saleForm.qty) }],
        }),
      });
      const okMsg = `Bill ${sale?.invoiceNo || ''} created! Stock deducted & Accounts + Stats updated automatically.`;
      setMsg(okMsg);
      toast.success('Medical Bill Generated', okMsg);
      setSaleForm({ patientName: '', phone: '', paymentMode: 'CASH', medicineId: '', qty: '1' });
      qc.invalidateQueries({ queryKey: ['admin-meds'] });
      qc.invalidateQueries({ queryKey: ['admin-med-sales'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    } catch (err: any) {
      toast.error('Pharmacy Billing Failed', err.message || 'Check available stock');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
        <Pill className="w-6 h-6 text-emerald-600" />
        Medical Store / Pharmacy Stock &amp; Billing
      </h1>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Pharmacy Sale */}
        <form onSubmit={createSale} noValidate className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-teal-600" /> Dispense Medicine &amp; Create Medical Bill
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input placeholder="Patient Name" value={saleForm.patientName} onChange={(e) => setSaleForm({ ...saleForm, patientName: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
            <input type="tel" inputMode="numeric" maxLength={10} placeholder="10-digit Phone (optional)" value={saleForm.phone} onChange={(e) => setSaleForm({ ...saleForm, phone: sanitizePhoneInput(e.target.value) })} className="border rounded-xl px-3 py-2 text-sm" />
            <select required value={saleForm.medicineId} onChange={(e) => setSaleForm({ ...saleForm, medicineId: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white sm:col-span-2">
              <option value="">-- Select Medicine --</option>
              {medicines.map((m: any) => (
                <option key={m.id} value={m.id}>
                  {m.name} (Stock: {m.stockQty} · ₹{Number(m.salePrice)})
                </option>
              ))}
            </select>
            <input type="number" min={1} required value={saleForm.qty} onChange={(e) => setSaleForm({ ...saleForm, qty: e.target.value })} placeholder="Qty" className="border rounded-xl px-3 py-2 text-sm" />
            <select value={saleForm.paymentMode} onChange={(e) => setSaleForm({ ...saleForm, paymentMode: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white">
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
            </select>
          </div>
          <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm">
            Generate Pharmacy Bill
          </button>
        </form>

        {/* Add New Medicine Stock */}
        <form onSubmit={addMedicine} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" /> Add Medicine to Medical Store
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <input required placeholder="Medicine Name" value={medForm.name} onChange={(e) => setMedForm({ ...medForm, name: e.target.value })} className="col-span-2 sm:col-span-2 border rounded-xl px-3 py-2 text-sm" />
            <input required placeholder="Batch No" value={medForm.batchNo} onChange={(e) => setMedForm({ ...medForm, batchNo: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
            <input type="date" required value={medForm.expiryDate} onChange={(e) => setMedForm({ ...medForm, expiryDate: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
            <input type="number" required placeholder="Stock Qty" value={medForm.stockQty} onChange={(e) => setMedForm({ ...medForm, stockQty: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
            <input type="number" required placeholder="Sale Price ₹" value={medForm.salePrice} onChange={(e) => setMedForm({ ...medForm, salePrice: e.target.value })} className="border rounded-xl px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-sm">
            Save Medicine Stock
          </button>
        </form>
      </div>

      {/* Medicine Inventory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[650px]">
          <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Medicine Name</th>
              <th className="px-4 py-3">Batch / Expiry</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Sale Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {medicines.map((m: any) => (
              <tr key={m.id} className={m.stockQty <= m.minStockQty ? 'bg-red-50/50' : ''}>
                <td className="px-4 py-3 font-bold text-slate-900">{m.name}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{m.batchNo} · Exp {new Date(m.expiryDate).toLocaleDateString('en-IN')}</td>
                <td className="px-4 py-3 font-bold">
                  <span className={m.stockQty <= m.minStockQty ? 'text-red-700' : 'text-emerald-700'}>
                    {m.stockQty} {m.stockQty <= m.minStockQty ? '(LOW)' : ''}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold">₹ {Number(m.salePrice).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recent Medical Bills */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-slate-900">Recent Medical Store Bills</h3>
        <div className="space-y-2">
          {sales.slice(0, 8).map((s: any) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 text-xs">
              <div>
                <span className="font-mono font-bold text-slate-900">{s.billNo}</span> — {s.patientName}
              </div>
              <div className="font-bold text-emerald-700">₹ {Number(s.totalAmount).toFixed(2)} ({s.paymentMode})</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
