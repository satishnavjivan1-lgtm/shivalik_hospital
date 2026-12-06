'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { clearAdminToken, getAdminToken } from '@/lib/api';
import {
  LayoutDashboard,
  ClipboardList,
  Pill,
  Wallet,
  Users,
  BarChart3,
  Building2,
  Stethoscope,
  CalendarDays,
  Bell,
  Activity,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';

const ADMIN_NAV = [
  { href: '/admin', label: 'Overview & Cache', icon: LayoutDashboard },
  { href: '/admin/cases', label: 'Online Patient Cases', icon: ClipboardList },
  { href: '/admin/pharmacy', label: 'Medical / Pharmacy', icon: Pill },
  { href: '/admin/billing', label: 'Billing & Recovery', icon: Wallet },
  { href: '/admin/staff', label: 'Staff & Salary', icon: Users },
  { href: '/admin/accounts', label: 'Income & Expense P&L', icon: BarChart3 },
  { href: '/admin/stats', label: 'Operations & Med Stats', icon: Activity },
  { href: '/admin/departments', label: 'Departments', icon: Building2 },
  { href: '/admin/doctors', label: 'Doctors & Duty', icon: Stethoscope },
  { href: '/admin/facilities', label: 'Facilities', icon: Building2 },
  { href: '/admin/schedule', label: 'Weekly Schedule', icon: CalendarDays },
  { href: '/admin/notices', label: 'Notices & Inquiries', icon: Bell },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/admin';
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      router.replace('/admin/login');
    } else {
      setReady(true);
    }
  }, [router, pathname]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600 text-sm">
        Checking Admin Session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-100 flex flex-col transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <div className="font-bold text-white text-sm">Shivalik Hospital ERP</div>
            <div className="text-[11px] text-teal-400">Admin &amp; Accounts Control</div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                  active ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-teal-300 hover:bg-slate-800"
          >
            <ExternalLink className="w-4 h-4" />
            View Public Portal
          </Link>
          <button
            type="button"
            onClick={() => {
              clearAdminToken();
              router.push('/admin/login');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-300 hover:bg-red-950/60"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="lg:pl-64 flex-1 flex flex-col w-full min-w-0">
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-slate-900 text-white px-4 flex items-center justify-between">
          <button type="button" onClick={() => setMobileOpen(true)} className="p-1.5 rounded-lg hover:bg-slate-800">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm">Shivalik Admin ERP</span>
          <Link href="/" className="text-xs text-teal-300 font-semibold">
            Portal
          </Link>
        </header>
        <main className="p-4 sm:p-6 w-full max-w-7xl min-w-0 mx-auto">{children}</main>
      </div>
    </div>
  );
}
