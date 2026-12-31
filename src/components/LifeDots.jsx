import { Check } from 'lucide-react';

/**
 * Life Dots — a week (or a short set of picks) as one dot per slot.
 *
 * Filled dots are planned, a filled dot with a tick is done, hollow rings are
 * still open, and a muted dot is a night off. The row reads like a row of
 * marbles on the kitchen table and mirrors the Week Jar's count in figures.
 */
export default function LifeDots({ dots = [], size = 'md', className = '', label }) {
  const px = size === 'lg' ? 22 : size === 'sm' ? 12 : 16;
  const icon = size === 'lg' ? 12 : size === 'sm' ? 8 : 10;
  const planned = dots.filter((dot) => dot.state === 'planned' || dot.state === 'done').length;
  const aria = label || `${planned} of ${dots.length} planned`;
  return (
    <div
      className={`flex items-start justify-between gap-1 ${className}`}
      role="img"
      aria-label={aria}
    >
      {dots.map((dot) => {
        const on = dot.state === 'planned' || dot.state === 'done';
        return (
          <span key={dot.key} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span
              className={`grid place-items-center rounded-full transition-colors ${on ? 'life-dot' : ''}`}
              style={{
                width: px,
                height: px,
                background: on ? 'var(--screen-accent)' : dot.state === 'off' ? 'var(--surface-2)' : 'transparent',
                border: on ? 'none' : `1.5px ${dot.state === 'off' ? 'solid var(--line)' : 'dashed var(--line)'}`,
                color: 'var(--on-accent)',
                boxShadow: on ? 'inset 0 1px 0 rgba(255,255,255,.35), 0 4px 10px -4px color-mix(in srgb, var(--screen-accent) 70%, transparent)' : 'none',
              }}
            >
              {dot.state === 'done' && <Check size={icon} strokeWidth={3.2} aria-hidden="true" />}
              {dot.state === 'off' && <span aria-hidden="true" style={{ width: icon * 0.7, height: 1.5, background: 'var(--ink-3)', borderRadius: 2 }} />}
            </span>
            {dot.label && (
              <span className="text-[0.75rem] font-bold leading-none" style={{ color: on ? 'var(--ink)' : 'var(--ink-3)' }}>
                {dot.label}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
