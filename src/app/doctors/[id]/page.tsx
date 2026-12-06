'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { usePublicResource } from '@/lib/useHospitalData';
import { ArrowLeft, CalendarDays, CalendarPlus } from 'lucide-react';

export default function DoctorDetailPage() {
  const params = useParams();
  const id = String(params?.id || '');
  const { lang, dict, pick } = useLanguage();
  const { data: doc, isLoading } = usePublicResource<any>(`doc-${id}`, `/doctors/${id}`);

  if (isLoading) return <div className="max-w-4xl mx-auto p-6 text-slate-500">Loading profile...</div>;
  if (!doc) return <div className="max-w-4xl mx-auto p-6 text-red-600">Doctor not found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link href="/doctors" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline">
        <ArrowLeft className="w-4 h-4" /> {lang === 'gu' ? 'બધા ડૉક્ટર્સ' : 'All Doctors'}
      </Link>

      <div className="group bg-white rounded-3xl border border-slate-200 p-6 shadow-sm box-animate animate-box-in flex flex-col sm:flex-row gap-6 items-start">
        <div className="w-28 h-32 rounded-2xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100 shadow-sm">
          <img
            src={doc.photoUrl || '/images/dr-prakash-dharaviya.jpg'}
            alt={doc.nameEn}
            className="w-full h-full object-cover object-top img-zoom"
          />
        </div>
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">{pick(doc.nameEn, doc.nameGu)}</h1>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                doc.isOnDuty ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {doc.isOnDuty ? dict.common.onDuty : dict.common.onLeave}
            </span>
          </div>
          <div className="text-sm font-bold text-teal-700">{doc.qualification} · {doc.experienceYears}+ Years Exp.</div>
          <p className="text-sm text-slate-700 font-medium">{pick(doc.specializationEn, doc.specializationGu)}</p>
          <p className="text-xs text-slate-600 leading-relaxed">{pick(doc.bioEn, doc.bioGu)}</p>
          <div className="pt-2">
            <Link
              href="/book-case"
              className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
            >
              <CalendarPlus className="w-4 h-4" />
              {dict.common.bookCaseCta}
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-teal-600" />
          {lang === 'gu' ? 'OPD અને ઑપરેશન શેડ્યૂલ' : 'OPD & Operation Schedule'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(doc.schedules || []).map((s: any) => (
            <div key={s.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-slate-900">{s.dayOfWeek} ({s.sessionType})</div>
                <div className="text-slate-600">{s.roomNumber} · {pick(s.notesEn, s.notesGu)}</div>
              </div>
              <div className="font-bold text-teal-700">{s.startTime} - {s.endTime}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
