'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { usePublicResource } from '@/lib/useHospitalData';
import { Building2, Users, ArrowRight, Sparkles } from 'lucide-react';

const DEPT_IMAGES: Record<string, string> = {
  'general-laparoscopic-surgery': '/images/dept-surgery.webp',
  'icu-trauma-emergency': '/images/dept-icu-trauma.webp',
  'endoscopy-endourology': '/images/dept-endoscopy.webp',
  'general-medicine-opd': '/images/dept-medicine.webp',
  'pharmacy-diagnostics': '/images/dept-pharmacy-lab.webp',
};

export default function DepartmentsPage() {
  const { lang, pick } = useLanguage();
  const { data: departments = [], isLoading } = usePublicResource<any[]>('departments', '/departments');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 w-full min-w-0">
      {/* Container Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-teal-900 to-emerald-900 text-white p-6 sm:p-8 shadow-xl animate-fade-up relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-teal-400/20 blur-2xl" />
        <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-xs font-bold text-teal-200 mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Shivalik Specialty Wings
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          {lang === 'gu' ? 'હોસ્પિટલના વિભાગો' : 'Hospital Departments'}
        </h1>
        <p className="text-xs sm:text-sm text-teal-100/90 mt-2 max-w-2xl">
          {lang === 'gu'
            ? 'જનરલ અને લેપ્રોસ્કોપિક સર્જરી, આઈ.સી.યુ. અને ટ્રોમા, એન્ડોસ્કોપી, જનરલ મેડિસિન અને મેડિકલ સ્ટોર વિભાગોની સંપૂર્ણ વિગત.'
            : 'Explore dedicated surgical, ICU trauma, endoscopy, general medicine and diagnostic departments at Shivalik Hospital.'}
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-72 rounded-3xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((d: any, idx: number) => {
            const imgSrc = DEPT_IMAGES[d.slug] || '/images/facility-ot-icu.webp';
            return (
              <Link
                key={d.id}
                href={`/departments/${d.id}`}
                style={{ animationDelay: `${idx * 80}ms` }}
                className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm card-hover hover:border-teal-400 flex flex-col justify-between animate-fade-up"
              >
                <div>
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-slate-100">
                    <img
                      src={imgSrc}
                      alt={d.nameEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 bg-white/95 text-teal-800 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow">
                        <Building2 className="w-3.5 h-3.5" />
                        {d.floorLocation}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="h-1 w-10 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 mb-3 transition-all duration-300 group-hover:w-20" />
                    <h2 className="text-lg font-extrabold text-slate-900 group-hover:text-teal-700 transition">
                      {pick(d.nameEn, d.nameGu)}
                    </h2>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {pick(d.descriptionEn, d.descriptionGu)}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-teal-700">
                  <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-full border border-slate-200 text-slate-700">
                    <Users className="w-3.5 h-3.5 text-teal-600" />
                    {d._count?.doctors ?? 0} {lang === 'gu' ? 'ડૉક્ટર્સ' : 'Doctors'}
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    {lang === 'gu' ? 'વિગત જુઓ' : 'View Details'} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
