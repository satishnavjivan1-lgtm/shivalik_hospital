'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { ShieldCheck, CheckCircle2, FileText, PhoneCall } from 'lucide-react';

export default function AyushmanPage() {
  const { lang } = useLanguage();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs font-bold">
          <ShieldCheck className="w-4 h-4" /> PMJAY-MA યોજના
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
          {lang === 'gu'
            ? 'આયુષ્માન ભારત (PMJAY-MA) હેઠળ મફત ઓપરેશન'
            : 'Free Laser & Laparoscopic Surgeries under Ayushman Bharat'}
        </h1>
        <p className="text-sm text-amber-50 mt-2 max-w-2xl">
          {lang === 'gu'
            ? 'ડૉ. પ્રકાશ કે. ધારવિયા (પરમાર) દ્વારા આયુષ્માન ભારત કાર્ડ ધારકોને લેઝર અને દૂરબીનથી નીચે મુજબના ઓપરેશન મફત કરી આપવામાં આવે છે.'
            : 'Cashless approved operations performed by Dr. Prakash K. Dharaviya (Parmar) for eligible PMJAY-MA cardholders.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h2 className="font-bold text-lg text-slate-900">
              {lang === 'gu' ? 'મફત ઉપલબ્ધ ઓપરેશનો' : 'Covered Free Operations'}
            </h2>
            <ul className="space-y-2 text-sm text-slate-700">
              {[
                'હરસ - મસા - ભગંદર (Laser & Modern Piles/Fissure/Fistula)',
                'એપેન્ડીક્ષ (Laparoscopic Appendix Removal)',
                'પિતાશયની પથરી (Laparoscopic Gallbladder Stone Surgery)',
                'સારણગાંઠ (Hernia Repair) અને અન્ય માન્ય સર્જરી',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600" />
              {lang === 'gu' ? 'જરૂરી ડોક્યુમેન્ટ્સ (Required Documents)' : 'Required Documents Checklist'}
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-600 list-disc list-inside">
              <li>આયુષ્માન ભારત / PMJAY-MA કાર્ડ (ઓરિજિનલ)</li>
              <li>આધાર કાર્ડ (Aadhaar Card) અને રેશન કાર્ડ</li>
              <li>અગાઉ કરાવેલા રિપોર્ટ્સ કે સોનોગ્રાફી (જો હોય તો)</li>
            </ul>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                href="/book-case"
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl"
              >
                {lang === 'gu' ? 'આયુષ્માન કેસ બુક કરો' : 'Book PMJAY Case Online'}
              </Link>
              <a
                href="tel:07984060653"
                className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs px-4 py-2.5 rounded-xl"
              >
                <PhoneCall className="w-4 h-4" /> Helpline: 079840 60653
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 group bg-white rounded-3xl border border-slate-200 p-4 shadow-sm box-animate animate-box-in">
          <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
            <img
              src="/images/pmjay-free-treatment.png"
              alt="Ayushman Bharat Shivalik Hospital Banner"
              className="w-full h-auto object-contain img-zoom"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
