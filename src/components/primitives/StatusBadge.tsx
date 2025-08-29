'use client';

/**
 * Small badge for displaying status like 'submitted' or 'draft' with dark-theme friendly colors.
 */
export interface StatusBadgeProps {
  status: 'submitted' | 'draft' | string;
}

export default function StatusBadge({ status }: StatusBadgeProps): JSX.Element {
  const cls =
    status === 'submitted'
      ? 'bg-emerald-900/30 text-emerald-300'
      : 'bg-amber-900/30 text-amber-300';

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${cls}`}>
      {status}
    </span>
  );
}

