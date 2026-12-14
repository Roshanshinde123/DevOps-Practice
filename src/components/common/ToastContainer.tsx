import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const styleMap = {
            success: {
              wrap: 'border-[#D8D2C7] bg-white/95 text-[#343A40]',
              icon: <CheckCircle2 className="h-5 w-5 text-[#2F6F5E]" />,
            },
            error: {
              wrap: 'border-rose-200 bg-white/95 text-[#343A40]',
              icon: <AlertCircle className="h-5 w-5 text-rose-600" />,
            },
            warning: {
              wrap: 'border-[#A68B65]/50 bg-white/95 text-[#343A40]',
              icon: <TriangleAlert className="h-5 w-5 text-[#A68B65]" />,
            },
            info: {
              wrap: 'border-[#D8D2C7] bg-white/95 text-[#343A40]',
              icon: <Info className="h-5 w-5 text-[#172B4D]" />,
            },
          }[toast.type];

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 backdrop-blur-xl shadow-panel ${styleMap.wrap}`}
            >
              <div className="mt-0.5 shrink-0">{styleMap.icon}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#172B4D]">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-[#52677F]">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
