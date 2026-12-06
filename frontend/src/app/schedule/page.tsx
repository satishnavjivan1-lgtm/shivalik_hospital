'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { usePublicResource } from '@/lib/useHospitalData';
import { CalendarDays, Clock } from 'lucide-react';

const DAYS = [
  { key: 'ALL', en: 'All Days', gu: 'બધા વાર' },
  { key: 'MONDAY', en: 'Monday', gu: 'સોમવાર' },
  { key: 'TUESDAY', en: 'Tuesday', gu: 'મંગળવાર' },
  { key: 'WEDNESDAY', en: 'Wednesday', gu: 'બુધવાર' },
  { key: 'THURSDAY', en: 'Thursday', gu: 'ગુરુવાર' },
  { key: 'FRIDAY', en: 'Friday', gu: 'શુક્રવાર' },
  { key: 'SATURDAY', en: 'Saturday', gu: 'શનિવાર' },
  { key: 'SUNDAY', en: 'Sunday', gu: 'રવિવાર' },
];

export default function SchedulePage() {
  const { lang, pick } = useLanguage();
  const { data: schedules = [], isLoading } = usePublicResource<any[]>('schedule', '/schedule');
  const [selectedDay, setSelectedDay] = useState('ALL');
  const [sessionFilter, setSessionFilter] = useState('ALL');

  const filtered = schedules.filter((s: any) => {
    if (selectedDay !== 'ALL' && s.dayOfWeek !== selectedDay) return false;
    if (sessionFilter !== 'ALL' && s.sessionType !== sessionFilter) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 w-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-7 h-7 text-teal-600" />
            {lang === 'gu' ? 'વાર મુજબનું શેડ્યૂલ (સોમવાર થી રવિવાર)' : 'Day-wise Weekly Schedule (Mon - Sun)'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'gu' ? 'OPD, ઓપરેશન અને ઈમરજન્સી શેડ્યૂલ વાર મુજબ જુઓ.' : 'Filter OPD & Operation slots by day and session type.'}
          </p>
        </div>

        <select
          value={sessionFilter}
          onChange={(e) => setSessionFilter(e.target.value)}
          className="border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm font-semibold w-full sm:w-auto"
        >
          <option value="ALL">{lang === 'gu' ? 'બધા સેશન (OPD + OT)' : 'All Sessions'}</option>
          <option value="OPD">OPD</option>
          <option value="OPERATION">OT / Operation</option>
          <option value="SPECIAL_CLINIC">Special Clinic</option>
        </select>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {DAYS.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => setSelectedDay(d.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition ${
              selectedDay === d.key
                ? 'bg-teal-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {lang === 'gu' ? d.gu : d.en}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
      ) : (
        <>
          {/* Mobile Card List (No horizontal scroll needed) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((s: any) => (
              <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">{s.dayOfWeek}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800">
                    {s.sessionType}
                  </span>
                </div>
                <div className="font-bold text-sm text-slate-900">{pick(s.department?.nameEn, s.department?.nameGu)}</div>
                <div className="text-xs text-slate-600">{pick(s.doctor?.nameEn, s.doctor?.nameGu)}</div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-teal-700">
                    <Clock className="w-3.5 h-3.5" /> {s.startTime} - {s.endTime}
                  </span>
                  <span className="text-slate-500 font-medium">{s.roomNumber}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-3xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">{lang === 'gu' ? 'વાર' : 'Day'}</th>
                  <th className="px-4 py-3.5">{lang === 'gu' ? 'સમય' : 'Time'}</th>
                  <th className="px-4 py-3.5">{lang === 'gu' ? 'વિભાગ' : 'Department'}</th>
                  <th className="px-4 py-3.5">{lang === 'gu' ? 'ડૉક્ટર' : 'Doctor'}</th>
                  <th className="px-4 py-3.5">{lang === 'gu' ? 'પ્રકાર / રૂમ' : 'Session / Room'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s: any) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3.5 font-bold text-slate-900">{s.dayOfWeek}</td>
                    <td className="px-4 py-3.5 font-semibold text-teal-700">{s.startTime} - {s.endTime}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">{pick(s.department?.nameEn, s.department?.nameGu)}</td>
                    <td className="px-4 py-3.5 text-slate-700">{pick(s.doctor?.nameEn, s.doctor?.nameGu)}</td>
                    <td className="px-4 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-800 mr-2">
                        {s.sessionType}
                      </span>
                      <span className="text-xs text-slate-500">{s.roomNumber}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
