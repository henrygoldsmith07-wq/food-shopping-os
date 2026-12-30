/**
 * The one thing this screen is for, parked where a thumb already is.
 *
 * Every screen used to open with a wall of equal-weight controls and leave you
 * to work out which one was the point. Each now names its single most likely
 * next move and puts it in the bottom third of the phone, above the tab bar —
 * the only part of a large screen you can reach without shifting your grip.
 *
 * The label changes with the state of the thing, because the most likely next
 * move does: an empty week wants filling, a full one wants shopping for. It is
 * never a shortcut to something the screen can't currently do — a disabled
 * primary action would be a worse lie than no primary action.
 *
 * 29 Dec 2026: one big pill in the screen's accent, lifted off the page, with
 * the label and its short hint on a single line so it never reads as two
 * stacked sentences.
 */
export default function PrimaryAction({ label, onClick, hint }) {
  return (
    <div
      className="primary-action fixed left-1/2 z-30 w-full max-w-lg -translate-x-1/2 px-5"
      style={{ bottom: 'calc(4.75rem + env(safe-area-inset-bottom))' }}
    >
      <button
        onClick={onClick}
        className="press pill-btn w-full text-[0.9375rem] font-extrabold hyphens-auto wrap-anywhere"
        style={{ minHeight: '3.5rem', paddingInline: '1rem', boxShadow: '0 18px 36px -14px color-mix(in srgb, var(--screen-accent) 75%, transparent), var(--edge-top)' }}
      >
        <span className="min-w-0">{label}</span>
        {hint && <span className="shrink-0 rounded-full px-2 py-0.5 text-[0.75rem] font-extrabold opacity-90" style={{ background: 'color-mix(in srgb, var(--on-accent) 14%, transparent)' }}>{hint}</span>}
      </button>
    </div>
  );
}
