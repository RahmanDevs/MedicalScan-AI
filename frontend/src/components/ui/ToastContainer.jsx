import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useClinical } from '../../context/ClinicalContextObject';

const TONE_STYLES = {
  success: {
    bar: 'border-l-clinical',
    icon: CheckCircle2,
    iconColor: 'text-clinical',
  },
  critical: {
    bar: 'border-l-critical',
    icon: AlertCircle,
    iconColor: 'text-critical',
  },
  info: {
    bar: 'border-l-ink-secondary',
    icon: Info,
    iconColor: 'text-ink-secondary',
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useClinical();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const style = TONE_STYLES[toast.tone] || TONE_STYLES.success;
        const Icon = style.icon;

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 rounded-xl border border-line border-l-4 ${style.bar} bg-surface p-3.5 shadow-lg shadow-ink/5`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-ink">{toast.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="rounded-md p-1 text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
