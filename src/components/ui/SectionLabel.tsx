import type { ReactNode } from 'react';

type Props = { children: ReactNode; className?: string; onDark?: boolean; as?: 'div' | 'h2' };

/** Small label above a section, with a recording-style tick. Text gold is the AA-safe shade for its background. */
export default function SectionLabel({ children, className = 'mb-6', onDark = false, as: Tag = 'div' }: Props) {
  return (
    <Tag
      className={`m-0 flex items-center gap-3 ${onDark ? 'text-gold-light' : 'text-gold-ink'} text-[12px] font-bold uppercase tracking-[0.22em] font-heading ${className}`}
    >
      <span aria-hidden="true" className="flex items-end gap-[3px]">
        <i className="h-2 w-[3px] rounded-full bg-gold" />
        <i className="h-4 w-[3px] rounded-full bg-gold" />
        <i className="h-2.5 w-[3px] rounded-full bg-gold" />
      </span>
      {children}
    </Tag>
  );
}
