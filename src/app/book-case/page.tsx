'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { usePublicResource } from '@/lib/useHospitalData';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { CalendarPlus, Search, CheckCircle2, Ticket } from 'lucide-react';

export default function BookCasePage() {
  const { lang, pick } = useLanguage();
  const toast = useToast();
  const { data: departments = [] } = usePublicResource<any[]>('departments', '/departments');
  const { data: doctors = [] } = usePublicResource<any[]>('doctors', '/doctors');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    age: '35',
    gender: 'Male',
    address: '',
    visitType: 'NEW',
    caseType: 'ONLINE',
    departmentId: '',
    doctorId: '',
    isAyushmanCardHolder: false,
    ayushmanCardNo: '',
    complaints: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [createdCase, setCreatedCase] = useState<any>(null);
  const [error, setError] = useState('');

  // Status Lookup
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResults, setLookupResults] = useState<any[] | null>(null);
  const [searching, setSearching] = useState(false);

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        age: Number(form.age) || 30,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
        doctorId: form.doctorId ? Number(form.doctorId) : null,
      };
      const res = await apiFetch('/cases/online', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setCreatedCase(res);
      setForm({
        name: '',
        phone: '',
        age: '35',
        gender: 'Male',
        address: '',
        visitType: 'NEW',
        caseType: 'ONLINE',
        departmentId: '',
        doctorId: '',
        isAyushmanCardHolder: false,
        ayushmanCardNo: '',
        complaints: '',
      });
      toast.success(
        lang === 'gu' ? 'કેસ સફળતાપૂર્વક નોંધાઈ ગયો છે!' : 'Case Registered Successfully!',
        `Case No: ${res.caseNo} · Token #${res.tokenNumber}`
      );
    } catch (err: any) {
      const msg = err.message || 'Could not register case';
      setError(msg);
      toast.error(lang === 'gu' ? 'કેસ નોંધણી નિષ્ફળ' : 'Booking Failed', msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    setSearching(true);
    try {
      const q = lookupQuery.trim();
      const param = q.includes('SHV') ? `caseNo=${encodeURIComponent(q)}` : `phone=${encodeURIComponent(q)}`;
      const res = await apiFetch<any[]>(`/cases/status?${param}`);
      setLookupResults(res);
      if (res.length === 0) {
        toast.info(
          lang === 'gu' ? 'કોઈ કેસ મળ્યો નથી' : 'No Case Found',
          lang === 'gu' ? 'આ નંબર પર કોઈ કેસ નોંધાયેલો નથી.' : 'Check the phone number or case number and try again.'
        );
      }
    } catch (err: any) {
      setLookupResults([]);
      toast.error(lang === 'gu' ? 'સ્ટેટસ તપાસ નિષ્ફળ' : 'Status Lookup Failed', err.message || 'Try again');
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
          <CalendarPlus className="w-7 h-7 text-teal-600" />
          {lang === 'gu' ? 'ઓનલાઇન દર્દી કેસ નોંધણી અને ટોકન સ્ટેટસ' : 'Online Patient Case & Queue Token'}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          {lang === 'gu'
            ? 'ઘરેથી નવો કે ફોલો-અપ કેસ બુક કરો અને તરત Case No + Token મેળવો.'
            : 'Register your OPD/Surgery/Ayushman case online and track live queue token.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Booking Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            {lang === 'gu' ? 'નવો ઓનલાઇન કેસ ફોર્મ' : 'Register Online Case'}
          </h2>

          {createdCase && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 space-y-1">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                {lang === 'gu' ? 'કેસ સફળતાપૂર્વક નોંધાઈ ગયો છે!' : 'Case Registered Successfully!'}
              </div>
              <div className="text-sm">
                Case No: <span className="font-mono font-bold">{createdCase.caseNo}</span> · Queue Token:{' '}
                <span className="font-bold text-lg">#{createdCase.tokenNumber}</span>
              </div>
              <div className="text-xs text-emerald-800">UHID: {createdCase.patient?.uhid} · Status: {createdCase.status}</div>
            </div>
          )}

          {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}

          <form onSubmit={handleBook} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {lang === 'gu' ? 'દર્દીનું પૂરું નામ' : 'Patient Name'} *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {lang === 'gu' ? 'મોબાઇલ નંબર' : 'Phone Number'} *
                </label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{lang === 'gu' ? 'ઉંમર' : 'Age'}</label>
                <input
                  type="number"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{lang === 'gu' ? 'જાતિ' : 'Gender'}</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{lang === 'gu' ? 'કેસ પ્રકાર' : 'Visit'}</label>
                <select
                  value={form.visitType}
                  onChange={(e) => setForm({ ...form, visitType: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  <option value="NEW">New Case</option>
                  <option value="FOLLOW_UP">Follow-Up</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{lang === 'gu' ? 'પ્રાથમિકતા' : 'Type'}</label>
                <select
                  value={form.caseType}
                  onChange={(e) => setForm({ ...form, caseType: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  <option value="ONLINE">Online OPD</option>
                  <option value="EMERGENCY">Emergency</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{lang === 'gu' ? 'વિભાગ' : 'Department'}</label>
                <select
                  value={form.departmentId}
                  onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  <option value="">-- Select Department --</option>
                  {departments.map((d: any) => (
                    <option key={d.id} value={d.id}>{pick(d.nameEn, d.nameGu)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{lang === 'gu' ? 'ડૉક્ટર' : 'Preferred Doctor'}</label>
                <select
                  value={form.doctorId}
                  onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  <option value="">-- Any Available Doctor --</option>
                  {doctors.map((doc: any) => (
                    <option key={doc.id} value={doc.id}>{pick(doc.nameEn, doc.nameGu)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-amber-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isAyushmanCardHolder}
                  onChange={(e) => setForm({ ...form, isAyushmanCardHolder: e.target.checked })}
                />
                {lang === 'gu' ? 'આયુષ્માન ભારત (PMJAY-MA) કાર્ડ ધરાવો છો?' : 'I have Ayushman Bharat (PMJAY-MA) Card'}
              </label>
              {form.isAyushmanCardHolder && (
                <input
                  placeholder="Ayushman Card No (Optional)"
                  value={form.ayushmanCardNo}
                  onChange={(e) => setForm({ ...form, ayushmanCardNo: e.target.value })}
                  className="w-full px-3 py-1.5 border border-amber-300 rounded-lg text-sm bg-white"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {lang === 'gu' ? 'તકલીફ / બીમારીની વિગત' : 'Symptoms / Reason for Visit'} *
              </label>
              <textarea
                required
                rows={3}
                value={form.complaints}
                onChange={(e) => setForm({ ...form, complaints: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-sm disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : lang === 'gu' ? 'ઓનલાઇન કેસ નોંધાવો' : 'Confirm Online Case'}
            </button>
          </form>
        </div>

        {/* Status Lookup */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Ticket className="w-5 h-5 text-teal-600" />
            {lang === 'gu' ? 'કેસ / ટોકન સ્ટેટસ જુઓ' : 'Check Live Case Status'}
          </h2>
          <form onSubmit={handleLookup} className="flex gap-2">
            <input
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="Phone or Case No (e.g. SHV/2026/002)"
              className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <button
              type="submit"
              disabled={searching}
              className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {lookupResults && (
            <div className="space-y-2.5 pt-2">
              {lookupResults.length === 0 ? (
                <p className="text-xs text-slate-500">No case found for this phone/case number.</p>
              ) : (
                lookupResults.map((c: any) => (
                  <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-slate-900">{c.caseNo}</span>
                      <span className="px-2 py-0.5 rounded-full font-bold bg-teal-100 text-teal-800">{c.status}</span>
                    </div>
                    <div className="font-semibold text-slate-800">
                      {c.patient?.name} · Token #{c.tokenNumber}
                    </div>
                    <div className="text-slate-600">{c.complaints}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
