import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

export type ToastVariant = 'success' | 'info' | 'warning';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="surface-card p-3 d-flex align-items-start gap-2 border-sky-soft"
            style={{
              borderLeft: `4px solid ${
                toast.variant === 'success'
                  ? '#10b981'
                  : toast.variant === 'warning'
                  ? '#d97706'
                  : '#0ea5e9'
              }`,
            }}
          >
            <div className="mt-1">
              {toast.variant === 'success' && <CheckCircle2 size={18} className="text-success" />}
              {toast.variant === 'info' && <Info size={18} className="text-sky-primary" />}
              {toast.variant === 'warning' && <AlertTriangle size={18} className="text-warning" />}
            </div>
            <div className="flex-grow-1 small fw-medium text-dark">{toast.message}</div>
            <button
              type="button"
              className="btn btn-sm p-0 border-0 text-muted"
              onClick={() => dismiss(toast.id)}
              aria-label="Close notification"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
