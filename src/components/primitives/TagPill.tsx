'use client';

/**
 * Simple pill used for tags in dark theme.
 */
export interface TagPillProps {
  text: string;
}

export default function TagPill({ text }: TagPillProps): JSX.Element {
  return (
    <span className="text-xs px-2 py-1 bg-slate-800 text-slate-300 rounded-full">
      {text}
    </span>
  );
}

