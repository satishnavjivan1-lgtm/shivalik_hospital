'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { usePublicResource } from '@/lib/useHospitalData';
import { Search, CheckCircle2, Clock } from 'lucide-react';

export default function DoctorsPage() {
  const { lang, dict, pick } = useLanguage();
  const { data: doctors = [], isLoading } = usePublicResource<any[]>('doctors', '/doctors');
  const [search, setSearch] = useState('');
  const [onlyOnDuty, setOnlyOnDuty] = useState(false);

  const filtered = doctors.filter((d: any) => {
    if (onlyOnDuty && !d.isOnDuty) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      d.nameEn?.toLowerCase().includes(q) ||
      d.nameGu?.toLowerCase().includes(q) ||
      d.specializationEn?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {lang === 'gu' ? 'હોસ્પિટલના ડૉક્ટર્સ' : 'Doctors Directory'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'gu'
              ? 'લાયકાત, અનુભવ અને હાજરી (On Duty) સ્થિતિ સાથે સંપૂર્ણ માહિતી.'
              : 'Meet our specialists and view live duty status.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'gu' ? 'ડૉક્ટર શોધો...' : 'Search doctor...'}
              className="pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium bg-white border border-slate-300 px-3 py-2 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={onlyOnDuty}
              onChange={(e) => setOnlyOnDuty(e.target.checked)}
              className="rounded text-teal-600"
            />
            {dict.common.onDuty}
          </label>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-60 bg-slate-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((doc: any, idx: number) => (
            <Link
              key={doc.id}
              href={`/doctors/${doc.id}`}
              style={{ animationDelay: `${idx * 70}ms` }}
              className="group bg-white rounded-3xl border border-slate-200 hover:border-teal-400 p-5 shadow-sm box-animate animate-box-in flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                    <img
                      src={doc.photoUrl || '/images/dr-prakash-dharaviya.jpg'}
                      alt={doc.nameEn}
                      className="w-full h-full object-cover object-top img-zoom"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-slate-900 text-base leading-snug">{pick(doc.nameEn, doc.nameGu)}</h2>
                    <div className="text-xs font-bold text-teal-700 mt-0.5">{doc.qualification}</div>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full mt-2 ${
                        doc.isOnDuty ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {doc.isOnDuty ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {doc.isOnDuty ? dict.common.onDuty : dict.common.onLeave}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                  {pick(doc.specializationEn, doc.specializationGu)}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                <span>{pick(doc.department?.nameEn, doc.department?.nameGu)}</span>
                <span>{doc.experienceYears}+ Yrs Exp</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
