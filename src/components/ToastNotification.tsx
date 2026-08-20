'use client';

import React from 'react';
import { useInventoryStore } from '@/store/useInventoryStore';

export const ToastNotification: React.FC = () => {
  const toasts = useInventoryStore((s) => s.toasts);
  const removeToast = useInventoryStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
      {toasts.map((t) => {
        let style = 'bg-slate-900/90 text-slate-100 border-slate-700/80 shadow-indigo-950/40';
        let icon = 'ℹ️';

        if (t.type === 'success') {
          style = 'bg-emerald-950/90 text-emerald-100 border-emerald-500/40 shadow-emerald-950/40';
          icon = '✅';
        } else if (t.type === 'warn') {
          style = 'bg-amber-950/90 text-amber-100 border-amber-500/40 shadow-amber-950/40';
          icon = '⚠️';
        } else if (t.type === 'error') {
          style = 'bg-red-950/90 text-red-100 border-red-500/40 shadow-red-950/40';
          icon = '🚨';
        }

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border shadow-2xl text-xs font-semibold backdrop-blur-xl transition-all animate-panel-in ${style}`}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-sm">{icon}</span>
              <span>{t.message}</span>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-white font-bold text-sm ml-2 p-0.5 rounded-lg hover:bg-slate-800/50"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
};
