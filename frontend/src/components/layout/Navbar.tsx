'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { Menu, X, Globe, Stethoscope, CalendarPlus, Lock } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname() || '/';
  const { lang, toggleLang, dict } = useLanguage();
  const [open, setOpen] = useState(false);

  const navLinks = [
    { href: '/', label: dict.nav.home },
    { href: '/departments', label: dict.nav.departments },
    { href: '/doctors', label: dict.nav.doctors },
    { href: '/facilities', label: dict.nav.facilities },
    { href: '/ayushman', label: dict.nav.ayushman },
    { href: '/family-front', label: dict.nav.familyFront },
    { href: '/notices', label: dict.nav.notices },
    { href: '/contact', label: dict.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 min-w-0">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white flex items-center justify-center shadow-md shadow-teal-600/20 shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div className="leading-tight min-w-0">
            <div className="font-extrabold text-slate-900 text-xs sm:text-base truncate">
              {dict.hospitalName}
            </div>
            <div className="text-[10px] sm:text-[11px] text-teal-700 font-semibold truncate">
              ICU &amp; Laparoscopic Center · Khambhalia
            </div>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-0.5">
          {navLinks.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? 'bg-teal-50 text-teal-700 shadow-sm ring-1 ring-teal-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            href="/book-case"
            className="hidden sm:inline-flex items-center gap-1.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-md shadow-teal-600/20 transition active:scale-95"
          >
            <CalendarPlus className="w-4 h-4" />
            {dict.nav.bookCase}
          </Link>

          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-[11px] sm:text-xs font-extrabold px-2 sm:px-2.5 py-1.5 rounded-xl transition active:scale-95"
            title="Switch Gujarati / English"
          >
            <Globe className="w-3.5 h-3.5 text-teal-700" />
            {lang === 'gu' ? 'EN' : 'ગુજ'}
          </button>

          <Link
            href="/admin"
            className="hidden md:inline-flex items-center gap-1 border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold px-2.5 py-1.5 rounded-xl transition"
          >
            <Lock className="w-3.5 h-3.5" />
            {dict.nav.admin}
          </Link>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="xl:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition"
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="xl:hidden border-t border-slate-200 bg-white/95 backdrop-blur px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-2 shadow-lg animate-fade-up">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${
                pathname === item.href
                  ? 'bg-teal-50 text-teal-700 ring-1 ring-teal-200'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/book-case"
            onClick={() => setOpen(false)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-teal-600 text-white text-center"
          >
            {dict.nav.bookCase}
          </Link>
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white text-center"
          >
            {dict.nav.admin}
          </Link>
        </div>
      )}
    </header>
  );
}
