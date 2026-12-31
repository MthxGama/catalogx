'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, variant: ToastVariant) => {
    const id = Date.now() + Math.floor(Math.random() * 10000);
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const api = useMemo<ToastContextValue>(
    () => ({
      success: (msg) => pushToast(msg, 'success'),
      error: (msg) => pushToast(msg, 'error'),
      info: (msg) => pushToast(msg, 'info'),
    }),
    [pushToast]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              role="status"
              className={`animate-fade-in rounded-xl px-4 py-3 text-sm font-semibold shadow-lg border flex items-start justify-between gap-3 ${
                t.variant === 'success'
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : t.variant === 'error'
                    ? 'bg-red-600 text-white border-red-700'
                    : 'bg-gray-900 text-white border-gray-800'
              }`}
            >
              <span className="leading-snug">{t.message}</span>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="text-white/80 hover:text-white text-xs font-bold shrink-0 cursor-pointer"
                aria-label="Fechar aviso"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast deve ser usado dentro de um ToastProvider.');
  }
  return ctx;
}
