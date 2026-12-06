'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  variant: ToastVariant;
  title: string;
  detail?: string;
}

interface ToastContextValue {
  notify: (variant: ToastVariant, title: string, detail?: string) => void;
  success: (title: string, detail?: string) => void;
  error: (title: string, detail?: string) => void;
  info: (title: string, detail?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (variant: ToastVariant, title: string, detail?: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, variant, title, detail }]);
      setTimeout(() => {
        dismiss(id);
      }, 5500);
    },
    [dismiss]
  );

  const success = useCallback((title: string, detail?: string) => notify('success', title, detail), [notify]);
  const error = useCallback((title: string, detail?: string) => notify('error', title, detail), [notify]);
  const info = useCallback((title: string, detail?: string) => notify('info', title, detail), [notify]);

  return (
    <ToastContext.Provider value={{ notify, success, error, info }}>
      {children}
      {/* Sticky non-blocking notification bar pinned cleanly at the top center */}
      <div
        aria-live="polite"
        className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-1.5rem)] max-w-xl flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => {
          const isSuccess = t.variant === 'success';
          const isError = t.variant === 'error';
          const Icon = isSuccess ? CheckCircle2 : isError ? AlertCircle : Info;

          const containerCls = isSuccess
            ? 'bg-emerald-950/95 border-emerald-400/50 text-white shadow-emerald-900/25'
            : isError
            ? 'bg-red-950/95 border-red-400/50 text-white shadow-red-900/25'
            : 'bg-slate-900/95 border-teal-400/50 text-white shadow-slate-900/25';

          const barCls = isSuccess ? 'bg-emerald-400' : isError ? 'bg-red-400' : 'bg-teal-400';
          const iconCls = isSuccess ? 'text-emerald-300' : isError ? 'text-red-300' : 'text-teal-300';

          return (
            <div
              key={t.id}
              role="status"
              className={`pointer-events-auto relative overflow-hidden rounded-2xl border backdrop-blur-md shadow-2xl px-4 py-3 flex items-start gap-3 animate-sticky-down ${containerCls}`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconCls}`} />
              <div className="min-w-0 flex-1">
                <div className="text-xs sm:text-sm font-extrabold leading-snug">{t.title}</div>
                {t.detail && <div className="text-[11px] sm:text-xs text-white/85 mt-0.5 leading-snug">{t.detail}</div>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
              <div className={`absolute bottom-0 left-0 h-0.5 ${barCls} animate-toast-timer`} />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      notify: () => {},
      success: () => {},
      error: () => {},
      info: () => {},
    };
  }
  return ctx;
}
