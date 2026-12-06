'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { usePublicResource } from '@/lib/useHospitalData';
import { ArrowLeft, CalendarDays, Stethoscope } from 'lucide-react';

const DEPT_IMAGES: Record<string, string> = {
  'general-laparoscopic-surgery': '/images/dept-surgery.webp',
  'icu-trauma-emergency': '/images/dept-icu-trauma.webp',
  'endoscopy-endourology': '/images/dept-endoscopy.webp',
  'general-medicine-opd': '/images/dept-medicine.webp',
  'pharmacy-diagnostics': '/images/dept-pharmacy-lab.webp',
};

export default function DepartmentDetailPage() {
  const params = useParams();
  const id = String(params?.id || '');
  const { lang, pick } = useLanguage();
  const { data: dept, isLoading } = usePublicResource<any>(`dept-${id}`, `/departments/${id}`);

  if (isLoading) return <div className="max-w-5xl mx-auto p-6 text-slate-500">Loading department...</div>;
  if (!dept) return <div className="max-w-5xl mx-auto p-6 text-red-600">Department not found.</div>;

  const imgSrc = DEPT_IMAGES[dept.slug] || '/images/facility-ot-icu.webp';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 w-full min-w-0">
      <Link href="/departments" className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:underline">
        <ArrowLeft className="w-4 h-4" /> {lang === 'gu' ? 'બધા વિભાગો' : 'All Departments'}
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-md animate-fade-up grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 h-52 md:h-auto bg-slate-100">
          <img src={imgSrc} alt={dept.nameEn} className="w-full h-full object-cover" />
        </div>
        <div className="md:col-span-7 p-6 flex flex-col justify-center">
          <div className="text-xs font-extrabold text-teal-700 uppercase">{dept.floorLocation}</div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">{pick(dept.nameEn, dept.nameGu)}</h1>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">{pick(dept.descriptionEn, dept.descriptionGu)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3 card-hover">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-teal-600" />
            {lang === 'gu' ? 'વિભાગના ડૉક્ટર્સ' : 'Assigned Doctors'}
          </h2>
          {(dept.doctors || []).map((doc: any) => (
            <Link
              key={doc.id}
              href={`/doctors/${doc.id}`}
              className="block p-3.5 rounded-2xl border border-slate-100 hover:bg-teal-50/40 hover:border-teal-200 transition"
            >
              <div className="font-bold text-sm text-slate-900">{pick(doc.nameEn, doc.nameGu)}</div>
              <div className="text-xs text-teal-700 font-semibold">{doc.qualification}</div>
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3 card-hover">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-teal-600" />
            {lang === 'gu' ? 'સાપ્તાહિક શેડ્યૂલ' : 'Department Schedule'}
          </h2>
          {(dept.schedules || []).map((s: any) => (
            <div key={s.id} className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between text-xs border border-slate-100">
              <div>
                <div className="font-bold text-slate-800">{s.dayOfWeek} · {s.sessionType}</div>
                <div className="text-slate-600">{pick(s.doctor?.nameEn, s.doctor?.nameGu)}</div>
              </div>
              <div className="font-bold text-teal-700">{s.startTime} - {s.endTime}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
