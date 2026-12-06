'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { HeartHandshake, Clock, MapPin, Send, CheckCircle2 } from 'lucide-react';

export default function FamilyFrontPage() {
  const { lang } = useLanguage();
  const toast = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiFetch('/inquiries', {
        method: 'POST',
        body: JSON.stringify({ patientOrFamilyName: name, phone, message }),
      });
      setSent(true);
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
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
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

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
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
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            {lang === 'gu' ? 'પૂછપરછ / પ્રતિભાવ ફોર્મ (Family Inquiry)' : 'Send Family Inquiry / Feedback'}
          </h2>

          {sent && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              {lang === 'gu' ? 'તમારી પૂછપરછ મળી ગઈ છે! અમારો સ્ટાફ જલ્દી સંપર્ક કરશે.' : 'Inquiry submitted! Hospital staff will reach out soon.'}
            </div>
          )}
          {error && <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {lang === 'gu' ? 'દર્દી / પરિવારજનનું નામ' : 'Your Name'} *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {lang === 'gu' ? 'મોબાઇલ નંબર' : 'Mobile Number'} *
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {lang === 'gu' ? 'પૂછપરછ / સંદેશો' : 'Message'} *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending...' : lang === 'gu' ? 'પૂછપરછ મોકલો' : 'Submit Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
