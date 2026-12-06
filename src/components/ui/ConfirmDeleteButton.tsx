'use client';

import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';

export function ConfirmDeleteButton({
  onConfirm,
  label = 'Delete',
  compact = true,
}: {
  onConfirm: () => Promise<void> | void;
  label?: string;
  compact?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const t = setTimeout(() => setConfirming(false), 3500);
    return () => clearTimeout(t);
  }, [confirming]);

  async function handleClick() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={handleClick}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold transition animate-sticky-down disabled:opacity-50 shrink-0"
      >
        <Trash2 className="w-3 h-3" />
        {busy ? '...' : 'Confirm?'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title={label}
      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 text-xs font-semibold transition shrink-0"
    >
      <Trash2 className="w-3.5 h-3.5" />
      {!compact && <span>{label}</span>}
    </button>
  );
}
