import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import useBodyScrollLock from '../../hooks/useBodyScrollLock';

/* Light-mode building blocks shared by every admin screen. */

export function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`bg-white border border-slate-200 rounded-2xl shadow-sm ${className}`}>
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-blue-950">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}

export function DataTable({ head, children, empty }) {
  const rows = React.Children.count(children);
  if (!rows) {
    return <div className="py-12 text-center text-sm text-slate-500">{empty || 'Nothing here yet.'}</div>;
  }
  return (
    <div className="overflow-x-auto -mx-4 px-4 sm:-mx-6 sm:px-6">
      <table className="w-full text-left border-collapse text-xs min-w-[640px]">
        <thead>
          <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-y border-slate-200">
            {head.map((h, i) => <th key={i} className="py-3 px-3 first:pl-4 last:pr-4 whitespace-nowrap">{h}</th>)}
          </tr>
        </thead>
        <tbody className="text-slate-600 [&>tr]:transition-colors [&>tr:hover]:bg-slate-50/80">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = '' }) {
  return <td className={`py-3.5 px-3 first:pl-4 last:pr-4 border-b border-slate-100 align-top ${className}`}>{children}</td>;
}

export function Btn({ children, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-blue-950 hover:bg-blue-900 text-white shadow-sm',
    ghost: 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-cyan-300 hover:text-cyan-700',
    danger: 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-200',
  };
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold px-3.5 py-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-slate-500">{hint}</span>}
    </label>
  );
}

export const inputClass =
  'w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-colors disabled:opacity-50 disabled:bg-slate-100';

export function Modal({ open, onClose, title, children, footer, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useBodyScrollLock(open);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-blue-950/50 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
    >
      <div className={`bg-white border border-slate-200 rounded-3xl shadow-2xl w-full my-4 sm:my-8 overflow-hidden ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <header className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-200 bg-white">
          <h3 className="text-base font-semibold tracking-tight text-blue-950">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-full border border-slate-200 text-slate-500 hover:text-blue-950 hover:bg-slate-50 flex items-center justify-center transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </header>
        <div className="p-4 sm:p-6 space-y-4 max-h-[min(72vh,calc(100dvh-11rem))] overflow-y-auto text-slate-700">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-2.5 px-4 sm:px-6 py-4 border-t border-slate-200 bg-slate-50">{footer}</footer>}
      </div>
    </div>
  );
}

export function Toast({ message, tone = 'ok', onDismiss }) {
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [message, onDismiss]);

  if (!message) return null;
  return (
    <div className={`fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 max-w-sm z-[60] px-4 py-3 rounded-2xl text-sm font-medium shadow-xl border ${
      tone === 'error'
        ? 'bg-red-50 border-red-200 text-red-700'
        : 'bg-white border-cyan-200 text-blue-950'
    }`}>
      {message}
    </div>
  );
}
