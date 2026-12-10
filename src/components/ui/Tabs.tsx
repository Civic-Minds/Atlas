import type { ReactNode } from 'react';
import { HOVER_TRANSITION } from '../../styles';

/**
 * CIV-4623 (Ryan, on the MCP link card's pill tabs: "How are these tabs lmfao"): one set of tabs, underlined at full text
 * size, for content that switches in place (a card's Permissions / Calls, the links table's kinds). A switcher that only
 * changes a figure (days, time of day) stays a PillGroup. Guard: sharedUiGuard ("hand-rolled tabs", "tabs drawn as pills").
 */
export default function Tabs<T extends string>({ label, options, value, onChange }: { label: string; options: ReadonlyArray<readonly [T, ReactNode]>; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-5 border-b border-[var(--border-primary)]">
      {options.map(([k, text]) => {
        const on = value === k;
        return (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(k)}
            onKeyDown={e => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
              const i = options.findIndex(([o]) => o === k);
              const next = options[(i + (e.key === 'ArrowRight' ? 1 : options.length - 1)) % options.length][0];
              onChange(next);
              (e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role=tab]')[options.findIndex(([o]) => o === next)])?.focus();
            }}
            className={`-mb-px border-b-2 pb-2 text-sm font-bold ${HOVER_TRANSITION} ${on ? 'border-[var(--accent)] text-[var(--text-primary)]' : 'border-transparent text-[var(--text-dim)] hover:text-[var(--text-primary)]'}`}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}
