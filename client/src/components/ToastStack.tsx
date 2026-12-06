import { X } from 'lucide-react';
import { useStore } from '@/stores/useStore';
import { cn } from '@/lib/utils';

export function ToastStack() {
  const toasts = useStore((s) => s.toasts);
  const dismissToast = useStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[80] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            'pointer-events-auto flex items-start justify-between gap-3 border px-4 py-3 text-[#F7F5F0]',
            toast.tone === 'error'
              ? 'border-[#9E5A38] bg-[#9E5A38]'
              : toast.tone === 'cedar'
                ? 'border-[#9E5A38] bg-[#151413]'
                : 'border-[#2E2C29] bg-[#151413]'
          )}
        >
          <div className="min-w-0">
            <p className="font-mono text-xs font-medium tracking-[0.12em] uppercase">
              {toast.title}
            </p>
            {toast.detail && (
              <p className="mt-0.5 text-xs text-[#DFDAD0]">{toast.detail}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(toast.id)}
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center text-[#DFDAD0] hover:text-[#FFFFFF]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
