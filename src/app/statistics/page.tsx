'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { useHospitalStats } from '@/lib/useHospitalData';
import { Activity, Pill, Users, Stethoscope, Clock } from 'lucide-react';

export default function StatisticsPage() {
  const { lang, dict } = useLanguage();
  const { data: stats, isLoading } = useHospitalStats();

  const cards = [
    {
      value: `${(stats?.successfulOperations ?? 2840).toLocaleString('en-IN')}+`,
      label: dict.stats.operations,
      icon: Activity,
      bar: 'from-teal-500 to-emerald-500',
      soft: 'bg-teal-50 text-teal-700',
    },
    {
      value: (stats?.dailyMedicineRecipients ?? 86).toLocaleString('en-IN'),
      label: dict.stats.dailyMedicine,
      icon: Pill,
      bar: 'from-emerald-500 to-green-500',
      soft: 'bg-emerald-50 text-emerald-700',
    },
    {
      value: (stats?.monthlyMedicineRecipients ?? 2150).toLocaleString('en-IN'),
      label: lang === 'gu' ? 'માસિક દવા લેનાર દર્દીઓ' : 'Monthly Medicine Recipients',
      icon: Users,
      bar: 'from-blue-500 to-indigo-500',
      soft: 'bg-blue-50 text-blue-700',
    },
    {
      value: `${(stats?.totalMedicineRecipients ?? 38400).toLocaleString('en-IN')}+`,
      label: dict.stats.totalMedicine,
      icon: Stethoscope,
      bar: 'from-violet-500 to-purple-500',
      soft: 'bg-indigo-50 text-indigo-700',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 w-full min-w-0">
      <div className="rounded-3xl bg-gradient-to-r from-teal-900 to-slate-900 text-white p-6 sm:p-8 shadow-lg animate-fade-up">
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          {lang === 'gu' ? 'ઑપરેશન અને દવા વિતરણના આંકડા' : 'Operations & Medicine Recipients Statistics'}
        </h1>
        <p className="text-xs sm:text-sm text-teal-100 mt-1.5">
          {lang === 'gu'
            ? 'હોસ્પિટલમાં સફળતાપૂર્વક થયેલાં ઑપરેશનો અને દવા લેનાર દર્દીઓના લાઇવ આંકડા.'
            : 'Live impact statistics updated directly from hospital operations & pharmacy counter.'}
        </p>
      </div>

      {isLoading && !stats ? (
        <div className="h-48 bg-slate-200 rounded-3xl animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((c, idx) => {
            const Icon = c.icon;
            return (
              <div
                key={idx}
                style={{ animationDelay: `${idx * 90}ms` }}
                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm card-hover animate-fade-up"
              >
                <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${c.bar} mb-4`} />
                <div className={`w-11 h-11 rounded-2xl ${c.soft} flex items-center justify-center mb-3 animate-float-slow`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="text-3xl font-extrabold text-slate-900">{c.value}</div>
                <div className="text-sm font-semibold text-slate-600 mt-1">{c.label}</div>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm card-hover space-y-2 animate-fade-up-delay-2">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-teal-600" />
          {lang === 'gu' ? 'મેડિકલ સ્ટોર / દવા વિતરણ સમય' : 'Pharmacy & Medicine Counter Timings'}
        </h2>
        <p className="text-sm text-slate-600">
          {lang === 'gu'
            ? 'હોસ્પિટલ પરિસરમાં જ મેડિકલ સ્ટોર ૨૪ કલાક (ઈમરજન્સી સ્ટોક સહિત) ઉપલબ્ધ છે. OPD દર્દીઓ માટે સવારે 9:00 થી રાત્રે 9:00 અને ઈમરજન્સી દર્દીઓ માટે ૨૪ કલાક.'
            : 'In-house medical store is available 24 hours for IPD/Emergency care and 9:00 AM - 9:00 PM for OPD prescriptions.'}
        </p>
      </div>
    </div>
  );
}
