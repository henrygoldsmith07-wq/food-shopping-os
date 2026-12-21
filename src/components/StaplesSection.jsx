import { Chip, Section } from './ui.jsx';
import { Glyph } from './icons.jsx';

/**
 * The "Due soon" staples strip: what your own shop rhythm says you're about
 * to run out of. Split out of ShopTab.jsx to stay inside the 500-line module
 * boundary; the tab passes its state down.
 */
export default function StaplesSection({ staples, staplesDue, store, onAdd }) {
  if (staplesDue.length === 0) return null;
  return (
    <Section className="" title="Due soon — you buy these on a rhythm">
      <p className="text-[0.75rem] font-semibold mb-2.5" style={{ color: 'var(--muted)' }}>
        Read off your own shop history — how often you actually restock, not a guess.
      </p>
      <div className="flex flex-wrap gap-2">
        {staplesDue.slice(0, 8).map((staple) => (
          <Chip
            key={staple.name}
            onClick={() => onAdd({ name: staple.name, emoji: staple.emoji, qty: '', store })}>
            <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
              <Glyph e={staple.emoji} name={staple.name} size={14} style={{ color: 'var(--muted)' }} /> {staple.name}
              <span className="text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>
                {staple.since} days · every ~{staple.cadence}
              </span>
            </span>
          </Chip>
        ))}
      </div>
      {staples.length > staplesDue.length && (
        <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>
          {staples.length - staplesDue.length} more tracked staple{staples.length - staplesDue.length === 1 ? '' : 's'} not due yet.
        </p>
      )}
    </Section>
  );
}
