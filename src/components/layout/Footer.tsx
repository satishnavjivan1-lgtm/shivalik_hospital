'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, MapPin, Clock, Star } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export function Footer() {
  const { lang } = useLanguage();
  return (
    <footer className="bg-slate-900 text-slate-300 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-white font-bold text-lg">
            {lang === 'gu' ? 'શિવાલિક હોસ્પિટલ, જામખંભાળિયા' : 'Shivalik Hospital, Jamkhambhaliya'}
          </h3>
          <p className="text-sm text-slate-400 mt-2">
            {lang === 'gu'
              ? 'આઈ.સી.યુ. અને ટ્રોમા સેન્ટર — ડૉ. પ્રકાશ કે. ધારવિયા (પરમાર) MBBS, M.S., FMAS, FIAGES'
              : 'ICU & Trauma Center — Dr. Prakash K. Dharaviya (Parmar) MBBS, M.S., FMAS, FIAGES'}
          </p>
          <div className="inline-flex items-center gap-1.5 mt-3 bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full text-xs font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            4.5 ★ (41 Google Reviews)
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="text-white font-semibold mb-2">
            {lang === 'gu' ? 'ઝડપી લિંક્સ' : 'Quick Links'}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <Link href="/book-case" className="hover:text-teal-400">Online Case</Link>
            <Link href="/ayushman" className="hover:text-teal-400">PMJAY / Ayushman</Link>
            <Link href="/doctors" className="hover:text-teal-400">Doctors</Link>
            <Link href="/schedule" className="hover:text-teal-400">Weekly Schedule</Link>
            <Link href="/statistics" className="hover:text-teal-400">Operations &amp; Stats</Link>
            <Link href="/family-front" className="hover:text-teal-400">Family Front</Link>
            <Link href="/emergency" className="hover:text-teal-400">24x7 Emergency</Link>
            <Link href="/admin" className="hover:text-teal-400">Admin ERP</Link>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="text-white font-semibold mb-2">
            {lang === 'gu' ? 'સરનામું અને સંપર્ક' : 'Address & Contact'}
          </div>
          <p className="flex items-start gap-2 text-slate-400">
            <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            <span>
              {lang === 'gu'
                ? 'રેલ્વે સ્ટેશન રોડ, નરશી ભવનની સામે, પરાગ ગેસ્ટ હાઉસ પાસે, જામખંભાળિયા 361305'
                : 'Railway Station Road, Opp. Narshi Bhavan, Near Parag Guest House, Khambhalia 361305'}
            </span>
          </p>
          <p className="flex items-center gap-2 text-white font-semibold">
            <Phone className="w-4 h-4 text-teal-400" />
            <a href="tel:07984060653">079840 60653</a>
          </p>
          <p className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
            <Clock className="w-4 h-4" />
            Open 24 Hours (Emergency &amp; Patient Care)
          </p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-500 space-y-1">
        <div>
          © {new Date().getFullYear()} Shivalik Hospital Jamkhambhaliya — Family Front &amp; Hospital ERP
        </div>
        <div className="text-slate-400">
          {lang === 'gu' ? 'વેબસાઈટ ડિઝાઇન અને ડેવલપમેન્ટ:' : 'Designed & Developed by'}{' '}
          <a
            href="https://navjivaninfotech.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-400 hover:text-teal-300 font-semibold underline underline-offset-2 transition-colors"
          >
            Navjivan Infotech
          </a>
        </div>
      </div>
    </footer>
  );
}
