'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { sanitizePhoneInput, isValidIndianPhone, validatePhone, validateRequiredText } from '@/lib/validation';
import { HeartHandshake, Clock, MapPin, Send, CheckCircle2, AlertCircle, Phone } from 'lucide-react';

type FamilyFields = 'name' | 'phone' | 'message';

export default function FamilyFrontPage() {
  const { lang } = useLanguage();
  const toast = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState<Partial<Record<FamilyFields, boolean>>>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const fieldErrors: Record<FamilyFields, string> = {
    name: validateRequiredText(name, 2, 'દર્દી / પરિવારજનનું નામ', 'Your name', lang),
    phone: validatePhone(phone, lang),
    message: validateRequiredText(message, 3, 'પૂછપરછ / સંદેશો', 'Message', lang),
  };

  const showFieldError = (f: FamilyFields) => Boolean((submittedOnce || touched[f]) && fieldErrors[f]);
  const showFieldValid = (f: FamilyFields) => {
    const val = f === 'name' ? name : f === 'phone' ? phone : message;
    return Boolean((submittedOnce || touched[f]) && !fieldErrors[f] && val.trim());
  };

  const fieldCls = (f: FamilyFields) => {
    if (showFieldError(f)) {
      return 'w-full px-3 py-2 border-2 border-red-500 bg-red-50/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-200 transition';
    }
    if (showFieldValid(f)) {
      return 'w-full px-3 py-2 border border-emerald-500 bg-emerald-50/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 transition';
    }
    return 'w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition';
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmittedOnce(true);
    setTouched({ name: true, phone: true, message: true });

    const firstBad = (['name', 'phone', 'message'] as FamilyFields[]).find((k) => Boolean(fieldErrors[k]));
    if (firstBad) {
      const el = document.getElementById(`family-${firstBad}`);
      el?.focus();
      toast.error(
        lang === 'gu' ? 'ફોર્મમાં ભૂલ છે — કૃપા કરીને તપાસો' : 'Please check highlighted fields',
        fieldErrors[firstBad]
      );
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/inquiries', {
        method: 'POST',
        body: JSON.stringify({ patientOrFamilyName: name.trim(), phone: phone.trim(), message: message.trim() }),
      });
      setSent(true);
      setSubmittedOnce(false);
      setTouched({});
      setName('');
      setPhone('');
      setMessage('');
      toast.success(
        lang === 'gu' ? 'તમારી પૂછપરછ મળી ગઈ છે!' : 'Inquiry Submitted!',
        lang === 'gu' ? 'અમારો સ્ટાફ ટૂંક સમયમાં તમારો સંપર્ક કરશે.' : 'Hospital staff will reach out to you soon.'
      );
    } catch (err: any) {
      const errMsg = err.message || 'Failed to send inquiry';
      setError(errMsg);
      toast.error(lang === 'gu' ? 'પૂછપરછ મોકલી શકાઈ નથી' : 'Could not send inquiry', errMsg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-teal-900 text-white rounded-3xl p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3">
          <HeartHandshake className="w-8 h-8 text-teal-300" />
          {lang === 'gu' ? 'ફેમિલી ફ્રન્ટ — દર્દી અને પરિવાર સહાય' : 'Family Front — Patient & Relative Support'}
        </h1>
        <p className="text-sm text-teal-100 mt-2 max-w-2xl">
          {lang === 'gu'
            ? 'હોસ્પિટલમાં દાખલ દર્દીઓ અને બહારગામથી આવતા પરિવારજનો માટે આરામદાયક વેઇટિંગ એરિયા, મુલાકાત સમય, પારદર્શક માહિતી અને ૨૪x૭ હેલ્પડેસ્ક.'
            : 'Clear visiting guidelines, railway station landmark access, waiting area comfort, and 24x7 family helpdesk.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2 box-animate">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-teal-600" />
              {lang === 'gu' ? 'મુલાકાત સમય અને નિયમો (Visiting Hours)' : 'Visiting Hours & Guidelines'}
            </h2>
            <ul className="text-sm text-slate-600 space-y-1.5 list-disc list-inside">
              <li>Morning Visiting: 10:00 AM – 12:00 PM</li>
              <li>Evening Visiting: 5:00 PM – 7:30 PM</li>
              <li>ICU Attendant Pass: 1 relative at a time during fixed briefing slots</li>
              <li>24x7 Family Helpline: <a href="tel:07984060653" className="text-teal-700 font-bold">079840 60653</a></li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2 box-animate">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-teal-600" />
              {lang === 'gu' ? 'હોસ્પિટલ સુધી પહોંચવાનો રસ્તો' : 'How to Reach from Railway Station'}
            </h2>
            <p className="text-sm text-slate-600">
              {lang === 'gu'
                ? 'રેલ્વે સ્ટેશન રોડ પર નરશી ભવનની બરાબર સામે અને પરાગ ગેસ્ટ હાઉસ પાસે, યોગેશ્વર નગર, જામખંભાળિયા.'
                : 'Located on Railway Station Road directly opposite Narshi Bhavan, near Parag Guest House, Khambhalia 361305.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3 box-animate">
            <h3 className="font-bold text-sm text-slate-900">
              {lang === 'gu' ? 'ફેમિલી વેઇટિંગ હૉલ & રિસેપ્શન' : 'Patient Waiting Lounge & Reception'}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="group rounded-xl overflow-hidden aspect-[4/3] bg-slate-100">
                <img src="/images/hospital/hospital-reception-desk.webp" alt="Reception Desk" className="w-full h-full object-cover img-zoom" />
              </div>
              <div className="group rounded-xl overflow-hidden aspect-[4/3] bg-slate-100">
                <img src="/images/hospital/hospital-waiting-patients.webp" alt="Waiting Hall" className="w-full h-full object-cover img-zoom" />
              </div>
              <div className="group rounded-xl overflow-hidden aspect-[4/3] bg-slate-100">
                <img src="/images/hospital/hospital-opd-lounge.webp" alt="OPD Lounge" className="w-full h-full object-cover img-zoom" />
              </div>
              <div className="group rounded-xl overflow-hidden aspect-[4/3] bg-slate-100">
                <img src="/images/hospital/hospital-waiting-wide.webp" alt="Waiting Area Wide" className="w-full h-full object-cover img-zoom" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            {lang === 'gu' ? 'પૂછપરછ / પ્રતિભાવ ફોર્મ (Family Inquiry)' : 'Send Family Inquiry / Feedback'}
          </h2>

          {sent && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2 animate-box-in">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              {lang === 'gu' ? 'તમારી પૂછપરછ મળી ગઈ છે! અમારો સ્ટાફ જલ્દી સંપર્ક કરશે.' : 'Inquiry submitted! Hospital staff will reach out soon.'}
            </div>
          )}
          {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="family-name" className="block text-xs font-bold text-slate-700 mb-1">
                {lang === 'gu' ? 'દર્દી / પરિવારજનનું નામ' : 'Your Name'} *
              </label>
              <input
                id="family-name"
                type="text"
                placeholder={lang === 'gu' ? 'તમારું પૂરું નામ લખો' : 'Enter your full name'}
                value={name}
                onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                onChange={(e) => setName(e.target.value)}
                className={fieldCls('name')}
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
                <label htmlFor="family-phone" className="block text-xs font-bold text-slate-700">
                  {lang === 'gu' ? 'મોબાઇલ નંબર' : 'Mobile Number'} *
                </label>
                <span
                  className={`text-[10px] font-extrabold ${
                    isValidIndianPhone(phone)
                      ? 'text-emerald-600'
                      : phone.length > 0
                      ? 'text-amber-600'
                      : 'text-slate-400'
                  }`}
                >
                  {phone.length}/10
                </span>
              </div>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="family-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder={lang === 'gu' ? '10 અંક (દા.ત. 9876543210)' : '10 digits (e.g. 9876543210)'}
                  value={phone}
                  onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                  onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
                  className={`${fieldCls('phone')} pl-9`}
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

            <div>
              <label htmlFor="family-message" className="block text-xs font-bold text-slate-700 mb-1">
                {lang === 'gu' ? 'પૂછપરછ / સંદેશો' : 'Message'} *
              </label>
              <textarea
                id="family-message"
                rows={4}
                placeholder={lang === 'gu' ? 'તમારો પ્રશ્ન અથવા મેસેજ લખો...' : 'Write your question or inquiry...'}
                value={message}
                onBlur={() => setTouched((prev) => ({ ...prev, message: true }))}
                onChange={(e) => setMessage(e.target.value)}
                className={fieldCls('message')}
              />
              {showFieldError('message') && (
                <p className="mt-1 text-[11px] font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.message}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 transition shadow-md shadow-teal-600/20"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending...' : lang === 'gu' ? 'સંદેશો મોકલો' : 'Submit Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
