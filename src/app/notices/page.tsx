'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { usePublicResource } from '@/lib/useHospitalData';
import { Bell, Pin } from 'lucide-react';

export default function NoticesPage() {
  const { lang, pick } = useLanguage();
  const { data: notices = [], isLoading } = usePublicResource<any[]>('notices', '/notices');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
        <Bell className="w-7 h-7 text-amber-600" />
        {lang === 'gu' ? 'હોસ્પિટલ જાહેરાતો અને આરોગ્ય કેમ્પ' : 'Hospital Notices & Health Camps'}
      </h1>

      {isLoading ? (
        <div className="h-40 bg-slate-200 rounded-2xl animate-pulse" />
      ) : (
        <div className="space-y-4">
          {notices.map((n: any) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-5 shadow-sm ${
                n.isPinned ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-900 text-white">
                  {n.category}
                </span>
                {n.isPinned && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800">
                    <Pin className="w-3.5 h-3.5" /> Pinned Notice
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-slate-900">{pick(n.titleEn, n.titleGu)}</h2>
              <p className="text-sm text-slate-700 mt-2">{pick(n.contentEn, n.contentGu)}</p>
              <div className="text-xs text-slate-500 mt-3">
                {new Date(n.publishedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
