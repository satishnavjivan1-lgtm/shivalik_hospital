'use client';

import React from 'react';
import { PhoneCall, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import Link from 'next/link';

export function EmergencyBar() {
  const { dict } = useLanguage();
  return (
    <div className="bg-gradient-to-r from-red-800 via-red-700 to-rose-700 text-white text-[11px] sm:text-xs py-1.5 px-3 border-b border-red-900/30">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 font-bold tracking-wide">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-85" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="truncate">{dict.open24x7}</span>
          </span>
          <Link
            href="/ayushman"
            className="hidden md:inline-flex items-center gap-1 bg-amber-400 text-slate-950 font-extrabold px-2.5 py-0.5 rounded-full text-[11px] hover:bg-amber-300 transition shadow-sm"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {dict.ayushmanBadge}
          </Link>
        </div>
        <a
          href="tel:07984060653"
          className="inline-flex items-center gap-1.5 font-extrabold bg-white/15 hover:bg-white/25 px-2.5 py-0.5 rounded-full transition shrink-0"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>079840 60653</span>
        </a>
      </div>
    </div>
  );
}
