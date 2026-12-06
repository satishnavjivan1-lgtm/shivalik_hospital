'use client';

import React, { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { makeQueryClient } from '@/lib/queryClient';
import { LanguageProvider, useLanguage } from '@/lib/i18n';
import { ToastProvider } from '@/lib/toast';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { EmergencyBar } from '@/components/layout/EmergencyBar';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AdminShell } from '@/components/layout/AdminShell';
import { Home, Stethoscope, CalendarPlus, PhoneCall, ShieldCheck } from 'lucide-react';

function MobileBottomNav() {
  const pathname = usePathname() || '/';
  const { lang } = useLanguage();

  const items = [
    { href: '/', label: lang === 'gu' ? 'હોમ' : 'Home', icon: Home },
    { href: '/doctors', label: lang === 'gu' ? 'ડૉક્ટર' : 'Doctors', icon: Stethoscope },
    { href: '/book-case', label: lang === 'gu' ? 'ઓનલાઇન કેસ' : 'Book Case', icon: CalendarPlus, primary: true },
    { href: '/ayushman', label: lang === 'gu' ? 'આયુષ્માન' : 'PMJAY', icon: ShieldCheck },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-[0_-8px_24px_-8px_rgba(0,0,0,0.12)]">
      {items.map((it) => {
        const Icon = it.icon;
        const active = pathname === it.href;
        if (it.primary) {
          return (
            <Link
              key={it.href}
              href={it.href}
              className="-mt-5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-3.5 py-2.5 rounded-2xl shadow-lg shadow-teal-600/30 flex flex-col items-center gap-0.5 text-[10px] font-extrabold active:scale-95 transition"
            >
              <Icon className="w-4 h-4" />
              <span>{it.label}</span>
            </Link>
          );
        }
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-bold transition ${
              active ? 'text-teal-700' : 'text-slate-500'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{it.label}</span>
          </Link>
        );
      })}
      <a
        href="tel:07984060653"
        className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-bold text-red-600"
      >
        <PhoneCall className="w-4 h-4 animate-pulse" />
        <span>{lang === 'gu' ? 'ફોન' : 'Call'}</span>
      </a>
    </nav>
  );
}

export function ClientProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());
  const pathname = usePathname() || '/';
  const isAdmin = pathname.startsWith('/admin');
  const isAdminLogin = pathname === '/admin/login';

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ToastProvider>
          {isAdminLogin ? (
            <main className="min-h-screen w-full overflow-x-hidden bg-slate-100">{children}</main>
          ) : isAdmin ? (
            <AdminShell>{children}</AdminShell>
          ) : (
            <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 w-full min-w-0 overflow-x-hidden pb-16 md:pb-0">
              <EmergencyBar />
              <Navbar />
              <main className="flex-1 w-full min-w-0">{children}</main>
              <Footer />
              <MobileBottomNav />
            </div>
          )}
        </ToastProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
