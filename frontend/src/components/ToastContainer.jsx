import React, { useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext';

const ICONS = {
  success: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  ),
  error: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  warning: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

const TYPE_STYLES = {
  success: {
    wrapper: 'bg-white/80 dark:bg-slate-950/85 border-emerald-500/20 dark:border-emerald-500/30 text-slate-800 dark:text-slate-100 shadow-[0_8px_30px_rgba(16,185,129,0.05)]',
    icon:    'bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-400',
    bar:     'bg-emerald-500',
  },
  error: {
    wrapper: 'bg-white/80 dark:bg-slate-950/85 border-rose-500/20 dark:border-rose-500/30 text-slate-800 dark:text-slate-100 shadow-[0_8px_30px_rgba(244,63,94,0.05)]',
    icon:    'bg-rose-500/10 text-rose-500 dark:bg-rose-500/20 dark:text-rose-400',
    bar:     'bg-rose-500',
  },
  warning: {
    wrapper: 'bg-white/80 dark:bg-slate-950/85 border-amber-500/20 dark:border-amber-500/30 text-slate-800 dark:text-slate-100 shadow-[0_8px_30px_rgba(245,158,11,0.05)]',
    icon:    'bg-amber-500/10 text-amber-500 dark:bg-amber-500/20 dark:text-amber-400',
    bar:     'bg-amber-500',
  },
  info: {
    wrapper: 'bg-white/80 dark:bg-slate-950/85 border-blue-500/20 dark:border-blue-500/30 text-slate-800 dark:text-slate-100 shadow-[0_8px_30px_rgba(59,130,246,0.05)]',
    icon:    'bg-blue-500/10 text-blue-500 dark:bg-blue-500/20 dark:text-blue-400',
    bar:     'bg-blue-500',
  },
};

const Toast = ({ id, message, type, duration }) => {
  const { removeToast } = useToast();
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const styles = TYPE_STYLES[type] || TYPE_STYLES.info;

  // Mount animation
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  const handleDismiss = () => {
    setLeaving(true);
    setTimeout(() => removeToast(id), 350);
  };

  return (
    <div
      style={{
        transition: 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        transform: visible && !leaving ? 'translateX(0) scale(1)' : 'translateX(120%) scale(0.95)',
        opacity: visible && !leaving ? 1 : 0,
      }}
      className={`relative flex items-start gap-3 w-80 rounded-xl border backdrop-blur-xl shadow-2xl p-4 overflow-hidden ${styles.wrapper}`}
    >
      {/* Progress bar */}
      {duration > 0 && (
        <div
          className={`absolute bottom-0 left-0 h-0.5 ${styles.bar}`}
          style={{
            animation: `shrink ${duration}ms linear forwards`,
          }}
        />
      )}

      {/* Icon */}
      <div className={`flex-shrink-0 rounded-lg p-1.5 ${styles.icon}`}>
        {ICONS[type]}
      </div>

      {/* Message */}
      <p className="flex-1 text-sm leading-snug font-medium pt-0.5">{message}</p>

      {/* Close button */}
      <button
        onClick={handleDismiss}
        className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity mt-0.5"
        aria-label="Dismiss"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to   { width: 0%; }
        }
      `}</style>
    </div>
  );
};

const ToastContainer = () => {
  const { toasts } = useToast();

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none"
    >
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <Toast {...t} />
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
