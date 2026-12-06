'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { sanitizePhoneInput, isValidIndianPhone } from '@/lib/validation';
import { ConfirmDeleteButton } from '@/components/ui/ConfirmDeleteButton';
import { Pill, Plus, ShoppingCart, Pencil, Save, X } from 'lucide-react';

const EMPTY_MED = { name: '', batchNo: '', expiryDate: '2027-12-31', stockQty: '50', minStockQty: '20', purchasePrice: '50', salePrice: '80' };

export default function AdminPharmacyPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: medicines = [] } = useQuery({ queryKey: ['admin-meds'], queryFn: () => apiFetch('/admin/medicines') });
  const { data: sales = [] } = useQuery({ queryKey: ['admin-med-sales'], queryFn: () => apiFetch('/admin/pharmacy-sales') });

  const [medForm, setMedForm] = useState(EMPTY_MED);
  const [editingMedId, setEditingMedId] = useState<number | null>(null);
  const [saleForm, setSaleForm] = useState({ patientName: '', phone: '', paymentMode: 'CASH', medicineId: '', qty: '1' });
  const [msg, setMsg] = useState('');

  function startEditMed(m: any) {
    setEditingMedId(m.id);
    setMedForm({
      name: m.name || '',
      batchNo: m.batchNo || '',
      expiryDate: m.expiryDate ? new Date(m.expiryDate).toISOString().slice(0, 10) : '2027-12-31',
      stockQty: String(m.stockQty ?? 0),
      minStockQty: String(m.minStockQty ?? 20),
      purchasePrice: String(Number(m.purchasePrice ?? 50)),
      salePrice: String(Number(m.salePrice ?? 80)),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEditMed() {
    setEditingMedId(null);
    setMedForm(EMPTY_MED);
  }

  async function submitMedicine(e: React.FormEvent) {
    e.preventDefault();
    if (!medForm.name.trim() || !medForm.batchNo.trim()) {
      toast.error('Validation Error', 'Medicine name and batch number are required.');
      return;
    }
    try {
      if (editingMedId) {
        await apiFetch(`/admin/medicines/${editingMedId}`, { method: 'PUT', body: JSON.stringify(medForm) });
        toast.success('Medicine Updated', `${medForm.name} updated cleanly.`);
        setEditingMedId(null);
      } else {
        await apiFetch('/admin/medicines', { method: 'POST', body: JSON.stringify(medForm) });
        toast.success('Medicine Stock Added', `${medForm.name} (${medForm.stockQty} units) saved.`);
      }
      setMedForm(EMPTY_MED);
      qc.invalidateQueries({ queryKey: ['admin-meds'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    } catch (err: any) {
      toast.error('Medicine Save Failed', err.message || 'Check batch & numeric fields');
    }
  }

  async function deleteMedicine(id: number) {
    try {
      await apiFetch(`/admin/medicines/${id}`, { method: 'DELETE' });
      if (editingMedId === id) cancelEditMed();
      qc.invalidateQueries({ queryKey: ['admin-meds'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success('Medicine Removed', 'Medicine removed from active stock.');
    } catch (err: any) {
      toast.error('Delete Failed', err.message || 'Try again');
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
      const okMsg = `Bill ${sale?.billNo || ''} created! Stock deducted & Accounts + Stats updated automatically.`;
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
            <select value={saleForm.medicineId} onChange={(e) => setSaleForm({ ...saleForm, medicineId: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white sm:col-span-2">
              <option value="">-- Select Medicine --</option>
              {medicines.map((m: any) => (
                <option key={m.id} value={m.id}>
                  {m.name} (Stock: {m.stockQty} · ₹{Number(m.salePrice)})
                </option>
              ))}
            </select>
            <input type="number" min={1} value={saleForm.qty} onChange={(e) => setSaleForm({ ...saleForm, qty: e.target.value })} placeholder="Qty" className="border rounded-xl px-3 py-2 text-sm" />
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

        {/* Add / Edit Medicine Stock */}
        <form
          onSubmit={submitMedicine}
          noValidate
          className={`p-5 rounded-2xl border shadow-sm space-y-3 ${
            editingMedId ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
          }`}
        >
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            {editingMedId ? <Pencil className="w-4 h-4 text-amber-700" /> : <Plus className="w-4 h-4 text-blue-600" />}
            {editingMedId ? `Editing Medicine: ${medForm.name}` : 'Add Medicine to Medical Store'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <input placeholder="Medicine Name" value={medForm.name} onChange={(e) => setMedForm({ ...medForm, name: e.target.value })} className="col-span-2 sm:col-span-2 border rounded-xl px-3 py-2 text-sm bg-white" />
            <input placeholder="Batch No" value={medForm.batchNo} onChange={(e) => setMedForm({ ...medForm, batchNo: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
            <input type="date" value={medForm.expiryDate} onChange={(e) => setMedForm({ ...medForm, expiryDate: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
            <input type="number" placeholder="Stock Qty" value={medForm.stockQty} onChange={(e) => setMedForm({ ...medForm, stockQty: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
            <input type="number" placeholder="Sale Price ₹" value={medForm.salePrice} onChange={(e) => setMedForm({ ...medForm, salePrice: e.target.value })} className="border rounded-xl px-3 py-2 text-sm bg-white" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-sm inline-flex items-center justify-center gap-1">
              {editingMedId ? <><Save className="w-4 h-4" /> Update Medicine</> : <><Plus className="w-4 h-4" /> Save Medicine Stock</>}
            </button>
            {editingMedId && (
              <button type="button" onClick={cancelEditMed} className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1">
                <X className="w-4 h-4" /> Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Medicine Inventory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm min-w-[700px]">
          <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Medicine Name</th>
              <th className="px-4 py-3">Batch / Expiry</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Sale Price</th>
              <th className="px-4 py-3">Actions</th>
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
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditMed(m)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <ConfirmDeleteButton onConfirm={() => deleteMedicine(m.id)} />
                  </div>
                </td>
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
