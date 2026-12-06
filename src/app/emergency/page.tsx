'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { PhoneCall, Ambulance, ShieldAlert, MapPin } from 'lucide-react';
import Link from 'next/link';

export default function EmergencyPage() {
  const { lang } = useLanguage();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-red-700 text-white rounded-3xl p-6 sm:p-10 shadow-lg space-y-4">
        <div className="inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase">
          <ShieldAlert className="w-4 h-4" /> Open 24 Hours · ICU &amp; Trauma Center
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold">
          {lang === 'gu' ? '૨૪x૭ ઈમરજન્સી અને ટ્રોમા હેલ્પલાઇન' : '24x7 Emergency & Polytrauma Care'}
        </h1>
        <p className="text-sm sm:text-base text-red-100">
          {lang === 'gu'
            ? 'સર્જિકલ ઈમરજન્સી, અકસ્માત/પોલીટ્રોમા, પેટનો અસહ્ય દુખાવો, આંતરડાનું કાણું કે તાત્કાલિક સારવાર માટે ૨૪ કલાક સીધો સંપર્ક કરો.'
            : 'Immediate surgical & medical stabilization round the clock on Station Road, Khambhalia.'}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="tel:07984060653"
            className="inline-flex items-center gap-2 bg-white text-red-700 font-extrabold px-6 py-3.5 rounded-2xl shadow-md hover:bg-red-50 text-base"
          >
            <PhoneCall className="w-5 h-5" /> Call Now: 079840 60653
          </a>
          <Link
            href="/book-case"
            className="inline-flex items-center gap-2 bg-red-800 hover:bg-red-900 text-white font-bold px-5 py-3.5 rounded-2xl text-sm"
          >
            Register Emergency / Priority Case
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
          <Ambulance className="w-7 h-7 text-red-600" />
          <h2 className="font-bold text-lg text-slate-900">
            {lang === 'gu' ? 'ઉપલબ્ધ ઈમરજન્સી સેવાઓ' : 'Emergency Capabilities'}
          </h2>
          <ul className="text-sm text-slate-600 space-y-1.5 list-disc list-inside">
            <li>24x7 ICU &amp; Trauma Stabilization</li>
            <li>Surgical Emergency &amp; Polytrauma OT Readiness</li>
            <li>Intestinal Perforation / Obstruction / Acute Appendix</li>
            <li>In-house 24-Hour Emergency Medicine Counter</li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2 box-animate">
          <MapPin className="w-7 h-7 text-teal-600" />
          <h2 className="font-bold text-lg text-slate-900">
            {lang === 'gu' ? 'તાત્કાલિક આવવાનું સરનામું' : 'Emergency Arrival Landmark'}
          </h2>
          <p className="text-sm text-slate-700 font-medium">
            Railway Station Road, Opposite Narshi Bhavan, Near Parag Guest House, Yogeshwar Nagar, Khambhalia, Gujarat 361305
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="group bg-white rounded-2xl border border-slate-200 p-4 shadow-sm box-animate">
          <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100">
            <img src="/images/hospital/hospital-icu-ward.webp" alt="24x7 ICU Ward" className="w-full h-full object-cover img-zoom" />
          </div>
          <div className="text-xs font-bold text-slate-800 mt-2.5">
            {lang === 'gu' ? '૨૪x૭ આઈ.સી.યુ. (ICU) & ઈમરજન્સી વોર્ડ' : '24x7 ICU & Critical Care Ward'}
          </div>
        </div>
        <div className="group bg-white rounded-2xl border border-slate-200 p-4 shadow-sm box-animate">
          <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100">
            <img src="/images/hospital/hospital-front.webp" alt="Shivalik Hospital Emergency Entry" className="w-full h-full object-cover img-zoom" />
          </div>
          <div className="text-xs font-bold text-slate-800 mt-2.5">
            {lang === 'gu' ? 'શિવાલિક હોસ્પિટલ — રેલ્વે સ્ટેશન રોડ પ્રવેશ' : 'Shivalik Hospital — Station Road Entrance'}
          </div>
        </div>
      </div>
    </div>
  );
}
