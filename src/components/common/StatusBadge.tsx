import React from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { NominationStatus } from '../../types';

interface StatusBadgeProps {
  status: NominationStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const styles: Record<NominationStatus, string> = {
    Pending:
      'bg-amber-500/15 text-amber-300 border-amber-400/30 shadow-[0_0_20px_-6px_rgba(245,158,11,0.45)]',
    Accepted:
      'bg-emerald-500/15 text-emerald-300 border-emerald-400/35 shadow-[0_0_20px_-6px_rgba(16,185,129,0.5)]',
    Rejected:
      'bg-rose-500/15 text-rose-300 border-rose-400/35 shadow-[0_0_20px_-6px_rgba(244,63,94,0.45)]',
  };

  const Icon =
    status === 'Accepted' ? CheckCircle2 : status === 'Rejected' ? XCircle : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium tracking-wide ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      } ${styles[status]}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {status}
    </span>
  );
};
