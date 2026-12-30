import { useId } from 'react';

/**
 * The Week Jar — Forq's visual anchor (29 Dec 2026 design pass).
 *
 * A real glass jar with one marble per dinner night of the week: filled
 * marbles for planned dinners, dashed hollows for the open nights. The
 * physical object carries the week's state at a glance, the way a jar of
 * saved coins does, and the big numeral beside it says the same thing in
 * figures. Decorative on its own; the caller renders the count in text.
 */
export default function WeekJar({ filled = 0, total = 7, size = 112, label }) {
  const raw = useId();
  const id = raw.replace(/[^a-zA-Z0-9_-]/g, '');
  const count = Math.max(0, Math.min(total, Math.round(filled)));
  const slots = [
    [39, 120], [60, 120], [81, 120],
    [39, 99], [60, 99], [81, 99],
    [60, 78],
  ];
  const aria = label || `${count} of ${total} dinners planned`;
  return (
    <svg
      width={size}
      height={Math.round(size * 1.25)}
      viewBox="0 0 120 150"
      role="img"
      aria-label={aria}
      className="week-jar shrink-0"
    >
      <defs>
        <linearGradient id={`jar-glass-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--surface)" stopOpacity="0.96" />
          <stop offset="52%" stopColor="var(--surface-2)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--surface)" stopOpacity="0.98" />
        </linearGradient>
        <radialGradient id={`jar-marble-${id}`} cx="34%" cy="28%" r="78%">
          <stop offset="0%" stopColor="color-mix(in srgb, var(--screen-accent) 34%, #ffffff)" />
          <stop offset="46%" stopColor="var(--screen-accent)" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--screen-accent) 72%, #000000)" />
        </radialGradient>
        <linearGradient id={`jar-lid-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--surface-2)" />
          <stop offset="100%" stopColor="var(--line)" />
        </linearGradient>
      </defs>

      {/* contact shadow on the kitchen table */}
      <ellipse cx="60" cy="143.5" rx="43" ry="4.5" fill="#000000" opacity="0.13" />

      {/* glass body */}
      <path
        d="M32 24 L32 34 C24 39 19 47 19 57 L19 119 C19 133 29 142 43 142 L77 142 C91 142 101 133 101 119 L101 57 C101 47 96 39 88 34 L88 24 Z"
        fill={`url(#jar-glass-${id})`}
        stroke="var(--line)"
        strokeWidth="1.6"
      />
      {/* inner base tint */}
      <ellipse cx="60" cy="133" rx="30" ry="6.5" fill="var(--screen-accent)" opacity="0.09" />

      {/* marbles: filled from the bottom up */}
      {slots.slice(0, total).map(([cx, cy], index) => {
        const isFilled = index < count;
        return isFilled ? (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r="10.6" fill={`url(#jar-marble-${id})`} />
            <circle cx={cx} cy={cy} r="10.6" fill="none" stroke="color-mix(in srgb, var(--screen-accent) 70%, #000000)" strokeOpacity="0.28" strokeWidth="1" />
            <ellipse cx={cx - 3.2} cy={cy - 3.6} rx="3" ry="2.2" fill="#ffffff" opacity="0.6" transform={`rotate(-28 ${cx - 3.2} ${cy - 3.6})`} />
          </g>
        ) : (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="10.2"
            fill="var(--surface)"
            fillOpacity="0.45"
            stroke="var(--line)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        );
      })}

      {/* glass shine: a long soft highlight down the left, a short one right */}
      <path d="M27 62 C25.5 70 25.5 78 25.5 86 L25.5 114" fill="none" stroke="var(--jar-shine)" strokeWidth="4" strokeLinecap="round" />
      <path d="M93 68 C94.5 74 94.5 80 94.5 86" fill="none" stroke="var(--jar-shine)" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />

      {/* neck band + lid */}
      <rect x="31" y="18" width="58" height="7" rx="2.5" fill={`url(#jar-lid-${id})`} stroke="var(--line)" strokeWidth="1.3" />
      <rect x="36" y="6" width="48" height="13" rx="4.5" fill={`url(#jar-lid-${id})`} stroke="var(--line)" strokeWidth="1.3" />
      <path d="M44 10.5 L44 15 M52 10.5 L52 15 M60 10.5 L60 15 M68 10.5 L68 15 M76 10.5 L76 15" stroke="var(--line)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
