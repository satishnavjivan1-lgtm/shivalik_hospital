'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { usePublicResource } from '@/lib/useHospitalData';

export default function FacilitiesPage() {
  const { lang, pick } = useLanguage();
  const { data: facilities = [], isLoading } = usePublicResource<any[]>('facilities', '/facilities');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 w-full min-w-0">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8 shadow-lg animate-fade-up">
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          {lang === 'gu' ? 'હોસ્પિટલની સુવિધાઓ અને સારવાર' : 'Hospital Facilities & Services'}
        </h1>
        <p className="text-xs sm:text-sm text-teal-100 mt-1.5 max-w-2xl">
          {lang === 'gu'
            ? '૨૪x૭ ઈમરજન્સી, આધુનિક ICU, લેપ્રોસ્કોપિક OT, મેડિકલ સ્ટોર અને ફેમિલી ફ્રન્ટ સુવિધાઓ.'
            : 'Complete medical infrastructure for patients and families in Jamkhambhaliya.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading
            ? [1, 2, 3, 4].map((i) => <div key={i} className="h-36 bg-slate-200 rounded-3xl animate-pulse" />)
            : facilities.map((f: any, idx: number) => (
                <div
                  key={f.id}
                  style={{ animationDelay: `${idx * 70}ms` }}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm card-hover animate-fade-up"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700">
                      {f.category}
                    </span>
                    {f.is24x7 && (
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 animate-pulse">
                        24x7
                      </span>
                    )}
                  </div>
                  <div className="h-1 w-10 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 my-2.5" />
                  <h2 className="font-bold text-slate-900 text-base">{pick(f.titleEn, f.titleGu)}</h2>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{pick(f.descriptionEn, f.descriptionGu)}</p>
                  <div className="text-xs font-semibold text-slate-500 mt-3">{f.timingText}</div>
                </div>
              ))}
        </div>

        <div className="space-y-4">
          <div className="group bg-white rounded-3xl border border-slate-200 p-4 shadow-sm box-animate animate-box-in">
            <h3 className="font-bold text-sm text-slate-900 mb-3">
              {lang === 'gu' ? 'ઉપલબ્ધ સારવાર (ICU & ટ્રોમા સેન્ટર)' : 'Available Surgical Treatments'}
            </h3>
            <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
              <img
                src="/images/icu-trauma-services.webp"
                alt="ICU & Trauma Services"
                className="w-full h-auto object-contain img-zoom"
              />
            </div>
          </div>
          <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm box-animate animate-box-in space-y-3">
            <h3 className="font-bold text-sm text-slate-900">
              {lang === 'gu' ? 'હોસ્પિટલ સુવિધાઓ — OT, ICU, વોર્ડ અને મેડિકલ સ્ટોર' : 'OT, ICU, Wards & Medical Store'}
            </h3>
            <div className="group rounded-2xl overflow-hidden h-44 bg-slate-100 border border-slate-100">
              <img src="/images/hospital/hospital-icu-ward.webp" alt="ICU and Critical Care Ward" className="w-full h-full object-cover object-center img-zoom" />
            </div>
            <div className="group rounded-2xl overflow-hidden h-44 bg-slate-100 border border-slate-100">
              <img src="/images/facility-ot-icu.webp" alt="Modular Laser OT" className="w-full h-full object-cover object-center img-zoom" />
            </div>
            <div className="group rounded-2xl overflow-hidden h-44 bg-slate-100 border border-slate-100">
              <img src="/images/hospital/hospital-corridor-ot.webp" alt="Surgical OT Corridor" className="w-full h-full object-cover object-center img-zoom" />
            </div>
            <div className="group rounded-2xl overflow-hidden h-44 bg-slate-100 border border-slate-100">
              <img src="/images/facility-pharmacy.webp" alt="Hospital Medical Store" className="w-full h-full object-cover object-center img-zoom" />
            </div>
            <div className="group rounded-2xl overflow-hidden h-44 bg-slate-100 border border-slate-100">
              <img src="/images/hospital/hospital-ward-corridor.webp" alt="Indoor Rooms Wing" className="w-full h-full object-cover object-center img-zoom" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
