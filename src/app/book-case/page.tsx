'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { usePublicResource } from '@/lib/useHospitalData';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import {
  sanitizePhoneInput,
  isValidIndianPhone,
  validatePhone,
  validateRequiredText,
  validateAgeValue,
} from '@/lib/validation';
import { CalendarPlus, Search, CheckCircle2, Ticket, AlertCircle, Phone } from 'lucide-react';

type BookFields = 'name' | 'phone' | 'age' | 'complaints';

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
  const [touched, setTouched] = useState<Partial<Record<BookFields, boolean>>>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdCase, setCreatedCase] = useState<any>(null);
  const [error, setError] = useState('');

  // Status Lookup
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [lookupResults, setLookupResults] = useState<any[] | null>(null);
  const [searching, setSearching] = useState(false);

  function computeErrors(state = form): Record<BookFields, string> {
    return {
      name: validateRequiredText(state.name, 2, 'દર્દીનું પૂરું નામ', 'Patient name', lang),
      phone: validatePhone(state.phone, lang),
      age: validateAgeValue(state.age, lang),
      complaints: validateRequiredText(state.complaints, 3, 'તકલીફ / બીમારીની વિગત', 'Symptoms / reason for visit', lang),
    };
  }

  const fieldErrors = computeErrors(form);
  const showFieldError = (field: BookFields) => Boolean((submittedOnce || touched[field]) && fieldErrors[field]);
  const showFieldValid = (field: BookFields) => Boolean((submittedOnce || touched[field]) && !fieldErrors[field] && String(form[field]).trim());

  const inputClass = (field: BookFields) => {
    if (showFieldError(field)) {
      return 'w-full px-3 py-2 border-2 border-red-500 bg-red-50/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-200 transition';
    }
    if (showFieldValid(field)) {
      return 'w-full px-3 py-2 border border-emerald-500 bg-emerald-50/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 transition';
    }
    return 'w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition';
  };

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmittedOnce(true);
    setTouched({ name: true, phone: true, age: true, complaints: true });

    const errs = computeErrors(form);
    const firstInvalidKey = (['name', 'phone', 'age', 'complaints'] as BookFields[]).find((k) => Boolean(errs[k]));
    if (firstInvalidKey) {
      const targetEl = document.getElementById(`book-${firstInvalidKey}`);
      targetEl?.focus();
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast.error(
        lang === 'gu' ? 'ફોર્મમાં ભૂલ છે — કૃપા કરીને તપાસો' : 'Please check highlighted fields',
        errs[firstInvalidKey]
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        phone: form.phone.trim(),
        complaints: form.complaints.trim(),
        age: Number(form.age) || 30,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
        doctorId: form.doctorId ? Number(form.doctorId) : null,
      };
      const res = await apiFetch('/cases/online', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setCreatedCase(res);
      setSubmittedOnce(false);
      setTouched({});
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
    const q = lookupQuery.trim();
    if (!q) {
      const msg = lang === 'gu' ? 'ફોન નંબર અથવા Case No દાખલ કરો.' : 'Enter phone number or Case No.';
      setLookupError(msg);
      document.getElementById('lookup-input')?.focus();
      toast.error(lang === 'gu' ? 'વિગત ખાલી છે' : 'Lookup Input Required', msg);
      return;
    }
    if (/^\d+$/.test(q) && !isValidIndianPhone(q)) {
      const msg = validatePhone(q, lang);
      setLookupError(msg);
      document.getElementById('lookup-input')?.focus();
      toast.error(lang === 'gu' ? 'અમાન્ય મોબાઇલ નંબર' : 'Invalid Mobile Number', msg);
      return;
    }
    setLookupError('');
    setSearching(true);
    try {
      const param = q.toUpperCase().includes('SHV') ? `caseNo=${encodeURIComponent(q.toUpperCase())}` : `phone=${encodeURIComponent(q)}`;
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
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 space-y-1 animate-box-in">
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

          {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

          <form onSubmit={handleBook} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
              <div>
                <label htmlFor="book-name" className="block text-xs font-bold text-slate-700 mb-1">
                  {lang === 'gu' ? 'દર્દીનું પૂરું નામ' : 'Patient Name'} *
                </label>
                <input
                  id="book-name"
                  type="text"
                  placeholder={lang === 'gu' ? 'દા.ત. રમેશભાઈ પટેલ' : 'e.g. Rameshbhai Patel'}
                  value={form.name}
                  onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClass('name')}
                />
                {showFieldError('name') && (
                  <p className="mt-1 text-[11px] font-semibold text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{fieldErrors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="book-phone" className="block text-xs font-bold text-slate-700">
                    {lang === 'gu' ? 'મોબાઇલ નંબર' : 'Phone Number'} *
                  </label>
                  <span
                    className={`text-[10px] font-extrabold ${
                      isValidIndianPhone(form.phone)
                        ? 'text-emerald-600'
                        : form.phone.length > 0
                        ? 'text-amber-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {form.phone.length}/10
                  </span>
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="book-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder={lang === 'gu' ? '10 અંક (દા.ત. 9876543210)' : '10 digits (e.g. 9876543210)'}
                    value={form.phone}
                    onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                    onChange={(e) => setForm({ ...form, phone: sanitizePhoneInput(e.target.value) })}
                    className={`${inputClass('phone')} pl-9`}
                  />
                </div>
                {showFieldError('phone') && (
                  <p className="mt-1 text-[11px] font-semibold text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{fieldErrors.phone}</span>
                  </p>
                )}
                {showFieldValid('phone') && (
                  <p className="mt-1 text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{lang === 'gu' ? 'માન્ય 10-અંકનો મોબાઇલ નંબર' : 'Valid 10-digit mobile number'}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-start">
              <div>
                <label htmlFor="book-age" className="block text-xs font-bold text-slate-700 mb-1">
                  {lang === 'gu' ? 'ઉંમર' : 'Age'}
                </label>
                <input
                  id="book-age"
                  type="number"
                  min={0}
                  max={120}
                  value={form.age}
                  onBlur={() => setTouched((prev) => ({ ...prev, age: true }))}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className={inputClass('age')}
                />
                {showFieldError('age') && (
                  <p className="mt-1 text-[11px] font-semibold text-red-600">{fieldErrors.age}</p>
                )}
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
              <label htmlFor="book-complaints" className="block text-xs font-bold text-slate-700 mb-1">
                {lang === 'gu' ? 'તકલીફ / બીમારીની વિગત' : 'Symptoms / Reason for Visit'} *
              </label>
              <textarea
                id="book-complaints"
                rows={3}
                placeholder={lang === 'gu' ? 'દર્દીની મુખ્ય તકલીફ અથવા લક્ષણો ટૂંકમાં લખો...' : 'Briefly describe symptoms or consultation need...'}
                value={form.complaints}
                onBlur={() => setTouched((prev) => ({ ...prev, complaints: true }))}
                onChange={(e) => setForm({ ...form, complaints: e.target.value })}
                className={inputClass('complaints')}
              />
              {showFieldError('complaints') && (
                <p className="mt-1 text-[11px] font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.complaints}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-sm disabled:opacity-50 transition shadow-md shadow-teal-600/20"
            >
              {submitting ? 'Submitting...' : lang === 'gu' ? 'ઓનલાઇન કેસ નોંધાવો' : 'Confirm Online Case'}
            </button>
          </form>
        </div>

        {/* Status Lookup + Helpdesk Visual */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Ticket className="w-5 h-5 text-teal-600" />
              {lang === 'gu' ? 'કેસ / ટોકન સ્ટેટસ જુઓ' : 'Check Live Case Status'}
            </h2>
            <form onSubmit={handleLookup} noValidate className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  id="lookup-input"
                  value={lookupQuery}
                  onChange={(e) => {
                    setLookupQuery(e.target.value);
                    if (lookupError) setLookupError('');
                  }}
                  placeholder="10-digit Phone or Case No (SHV/2026/002)"
                  className={`flex-1 px-3 py-2 border rounded-xl text-sm focus:outline-none transition ${
                    lookupError ? 'border-2 border-red-500 bg-red-50/40' : 'border-slate-300 focus:border-teal-500'
                  }`}
                />
                <button
                  type="submit"
                  disabled={searching}
                  className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
              {lookupError && (
                <p className="text-[11px] font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{lookupError}</span>
                </p>
              )}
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

          <div className="group bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5 box-animate">
            <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100">
              <img
                src="/images/hospital/hospital-reception-desk.webp"
                alt="Shivalik Hospital Registration Desk"
                className="w-full h-full object-cover img-zoom"
              />
            </div>
            <div className="text-xs font-bold text-slate-800">
              {lang === 'gu' ? 'હોસ્પિટલ રિસેપ્શન & ઓનલાઇન ટોકન હેલ્પડેસ્ક' : 'Hospital Reception & Token Helpdesk'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
