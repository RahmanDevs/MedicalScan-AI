import { CheckCircle2, Clock, Cpu, Inbox } from 'lucide-react';

const STATE_CONFIG = {
  ingestion: {
    label: 'Antrean PACS',
    className: 'bg-subtle text-ink-secondary border-line-strong',
    Icon: Inbox,
  },
  inference: {
    label: 'Inferensi AI',
    className: 'bg-subtle text-ink border-line-strong',
    Icon: Cpu,
  },
  review: {
    label: 'Menunggu Ekspertise',
    className: 'bg-critical-soft text-critical-ink border-critical-border',
    Icon: Clock,
  },
  verified: {
    label: 'Tervalidasi DPJP',
    className: 'bg-clinical-soft text-clinical-ink border-clinical-border',
    Icon: CheckCircle2,
  },
};

export function StatusBadge({ stateCode }) {
  const config = STATE_CONFIG[stateCode] || STATE_CONFIG.ingestion;
  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{config.label}</span>
    </span>
  );
}

export function ConfidencePill({ value, stateCode }) {
  if (stateCode === 'ingestion') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-ink-muted" />
        Dalam Antrean
      </span>
    );
  }

  if (stateCode === 'inference') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink-secondary">
        <span className="h-1.5 w-1.5 rounded-full bg-clinical" />
        Memproses
      </span>
    );
  }

  const formatted = Number(value || 0).toFixed(1).replace('.', ',');
  return (
    <span className="tabular-nums inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-clinical-ink">
      <span className="h-1.5 w-1.5 rounded-full bg-clinical" />
      {formatted}%
    </span>
  );
}
