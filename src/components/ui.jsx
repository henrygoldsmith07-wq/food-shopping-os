import { useEffect, useId, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { cx, clamp } from '../lib/utils.js';
import { recipeGlyphFor } from './recipe-icons.jsx';
import { useFoodIcons } from './food-icon-loader.js';

/* ---------- Layout ---------- */

/**
 * `hidden` is how product modes take a section off a screen: the caller asks
 * for it, the section renders nothing, and the data behind it is untouched.
 */
export const Section = ({ title, action, onAction, children, className, hidden }) => (hidden ? null : (
  <section className={cx('px-5', className)}>
    {title && (
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-3">
        <h2 className="text-[0.9375rem] font-bold tracking-tight">{title}</h2>
        {action && (
          <button onClick={onAction} className="tap press text-[0.8125rem] font-semibold" style={{ color: 'var(--accent)' }}>
            {action}
          </button>
        )}
      </div>
    )}
    {children}
  </section>
));

export const Card = ({ children, className, onClick, style, label, ...rest }) => (
  <div
    {...rest}
    onClick={onClick}
    style={style}
    // A card you can tap is a button in everything but the tag, so it gets the
    // role, the tab stop and the keyboard activation that go with one.
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    aria-label={onClick ? label : undefined}
    onKeyDown={onClick ? (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      onClick(event);
    } : undefined}
    className={cx('card p-4', onClick && 'press cursor-pointer', className)}
  >
    {children}
  </div>
);

export const FormError = ({ children, className = '', id }) => (
  <p id={id} role="alert" className={cx('text-[0.75rem] font-semibold', className)} style={{ color: 'var(--danger)' }}>
    {children}
  </p>
);

export const Chip = ({ active, children, onClick, tone, ...props }) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    className="tap press max-w-full shrink-0 rounded-full px-3 py-2 text-[0.8125rem] font-semibold border transition-colors hyphens-auto sm:px-3.5"
    style={
      active
        ? { background: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' }
        : { background: 'var(--card)', color: tone || 'var(--muted)', borderColor: 'var(--line)' }
    }
    {...props}
  >
    {/* Selected state is a tick as well as the fill, so it reads without
        colour alone (MyFitnessPal's goal rows do the same). The tick is
        decorative: aria-pressed already carries the state. */}
    {active && <Check size={13} strokeWidth={3} aria-hidden="true" className="mr-1.5 inline-block shrink-0 align-[-2px]" />}
    {children}
  </button>
);

/**
 * One action menu for mouse, keyboard-adjacent context click and touch.
 * Horizontal swipes are deliberately ignored below 72px to keep normal
 * scrolling from becoming an action.
 */
export const GestureMenu = ({
  children, label, actions = [], onSwipeLeft, onSwipeRight, draggable = false,
  onDragStart, onDragOver, onDrop,
}) => {
  const [open, setOpen] = useState(false);
  const touch = useRef({ x: 0, y: 0, timer: null });
  const menu = useRef(null);
  const row = useRef(null);
  const menuId = useId();
  const cancelLongPress = () => {
    clearTimeout(touch.current.timer);
    touch.current.timer = null;
  };
  useEffect(() => cancelLongPress, []);
  useEffect(() => {
    if (open) menu.current?.querySelector('button')?.focus();
  }, [open]);
  // The menu is a sibling of the row, so its own Escape/arrow handling must
  // live on the menu element; closing must return focus to the trigger row.
  const closeMenu = () => {
    setOpen(false);
    if (row.current?.isConnected) row.current.focus();
  };
  const menuKeys = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = [...(menu.current?.querySelectorAll('[role="menuitem"]') || [])];
    if (!items.length) return;
    const index = items.indexOf(document.activeElement);
    const next = event.key === 'ArrowDown'
      ? (index + 1) % items.length
      : (index <= 0 ? items.length - 1 : index - 1);
    items[next].focus();
  };

  const start = (event) => {
    const point = event.touches[0];
    touch.current.x = point.clientX;
    touch.current.y = point.clientY;
    cancelLongPress();
    touch.current.timer = setTimeout(() => setOpen(true), 550);
  };
  const move = (event) => {
    const point = event.touches[0];
    if (Math.abs(point.clientX - touch.current.x) > 10 || Math.abs(point.clientY - touch.current.y) > 10) {
      cancelLongPress();
    }
  };
  const end = (event) => {
    cancelLongPress();
    const point = event.changedTouches[0];
    const dx = point.clientX - touch.current.x;
    const dy = point.clientY - touch.current.y;
    if (Math.abs(dx) < 72 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx < 0) onSwipeLeft?.();
    else onSwipeRight?.();
  };

  return (
    <div className="relative">
      <div
        ref={row}
        role="group"
        aria-label={`Actions for ${label}`}
        tabIndex={0}
        draggable={draggable}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onContextMenu={(event) => {
          event.preventDefault();
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
            event.preventDefault();
            setOpen(true);
          } else if (event.key === 'Escape') {
            closeMenu();
          }
        }}
        onTouchStart={start}
        onTouchMove={move}
        onTouchEnd={end}
      >
        {/* The menu trigger is a real button — aria-haspopup/aria-expanded
            belong to button semantics, not to the row's role="group". Hidden
            visually: the row already shows its own controls, and keyboard
            users open this menu with Shift+F10 on the row. */}
        <button
          type="button"
          className="sr-only"
          tabIndex={-1}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          aria-label={`More actions for ${label}`}
          onClick={() => setOpen((v) => !v)}
        >
          More actions
        </button>
        {children}
      </div>
      {open && (
        <div
          ref={menu}
          id={menuId}
          role="menu"
          aria-label={`Actions for ${label}`}
          onKeyDown={menuKeys}
          className="absolute right-2 top-2 z-30 min-w-36 overflow-hidden rounded-xl border p-1"
          style={{ background: 'var(--card)', borderColor: 'var(--line)', boxShadow: 'var(--shadow-lg)' }}
        >
          {actions.map((action) => (
            <button
              role="menuitem"
              key={action.label}
              onClick={() => {
                action.onClick();
                closeMenu();
              }}
              className="press block w-full rounded-lg px-3 py-2 text-left text-[0.8125rem] font-bold"
              style={{ color: action.tone === 'danger' ? 'var(--danger)' : 'var(--ink)' }}
            >
              {action.label}
            </button>
          ))}
          <button
            role="menuitem"
            onClick={closeMenu}
            className="press block w-full rounded-lg px-3 py-2 text-left text-[0.75rem] font-semibold"
            style={{ color: 'var(--muted)' }}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
};

export const Pill = ({ children, tone = 'muted' }) => {
  const tones = {
    muted: { background: 'var(--card-2)', color: 'var(--muted)' },
    accent: { background: 'var(--accent-soft)', color: 'var(--accent-deep)' },
    good: { background: 'color-mix(in srgb, var(--good) 14%, transparent)', color: 'var(--good-deep)' },
    warn: { background: 'color-mix(in srgb, var(--warn) 14%, transparent)', color: 'var(--warn-deep)' },
    danger: { background: 'color-mix(in srgb, var(--danger) 14%, transparent)', color: 'var(--danger-deep)' },
    faint: { background: 'var(--card-2)', color: 'var(--faint)' },
  };
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.75rem] font-bold" style={tones[tone]}>
      {children}
    </span>
  );
};

/**
 * An empty state that carries its weight.
 *
 * "Nothing here" is a dead end. This says three things instead: what would be
 * here, why the app can't tell you anything without it, and — where there is
 * one — the button that fixes it. An empty state with no way out of it is just
 * a smaller error message.
 *
 * `note` is for the cases where there is genuinely nothing to do yet: it says
 * so rather than offering a button that wouldn't help.
 */
export const Empty = ({ Icon, title, children, action, onAction, note }) => (
  <Card className="text-center py-8">
    {Icon && <Icon size={28} strokeWidth={1.4} className="mx-auto mb-2.5" style={{ color: 'var(--faint)' }} />}
    {title && <p className="font-bold text-[0.9375rem]">{title}</p>}
    <p className="mx-auto max-w-[34ch] text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>{children}</p>
    {action && onAction && (
      <button
        onClick={onAction}
        className="press mt-3.5 rounded-xl px-5 py-3 text-[0.9375rem] font-extrabold"
        style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
      >
        {action}
      </button>
    )}
    {note && <p className="mt-2.5 text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>{note}</p>}
  </Card>
);
/* ---------- Data viz ---------- */

/** Circular progress ring with centred label. Exposes progressbar semantics so
    screen readers announce the value, not just the painted text; `name` says
    what is being measured (the visible `label` is the figure, not the name). */
export const Ring = ({ value, max, size = 72, stroke = 7, color = 'var(--accent)', label, sub, name }) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = clamp(max ? value / max : 0, 0, 1);
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={Math.max(0, Math.round(max || 0))}
      aria-valuenow={Math.round(clamp(value || 0, 0, max || 0))}
      aria-valuetext={label != null ? `${label}${sub ? ` ${sub}` : ''}` : undefined}
      aria-label={name || 'Progress'}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-extrabold" style={{ fontSize: `${size / 4.4 / 16}rem` }}>{label}</span>
        {sub && <span className="text-[0.75rem] font-semibold mt-0.5" style={{ color: 'var(--faint)' }}>{sub}</span>}
      </div>
    </div>
  );
};

/** Compact sparkline; single series, area under line, dot on last point. */
export const Sparkline = ({ points, width = 120, height = 36, color = 'var(--series-1)' }) => {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const step = width / (points.length - 1);
  const y = (v) => 3 + (height - 6) * (1 - (v - min) / span);
  const path = points.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const lastX = (points.length - 1) * step;
  return (
    <svg width={width} height={height} className="overflow-visible" aria-hidden="true">
      <path d={`${path} L${width},${height} L0,${height} Z`} fill={color} opacity="0.12" />
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx={lastX} cy={y(points[points.length - 1])} r="3.5" fill={color} stroke="var(--card)" strokeWidth="2" />
    </svg>
  );
};

/** Vertical bar chart with rounded data-ends and direct label on peak+last. */
export const Bars = ({ data, height = 96, color = 'var(--series-1)', highlight, format = (v) => v }) => {
  const max = Math.max(...data.map((d) => d.value)) || 1;
  const peak = data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0);
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((d, i) => {
        const hl = highlight === undefined ? i === data.length - 1 : i === highlight;
        const labelled = i === peak || i === data.length - 1;
        return (
          <div key={d.label} className="flex-1 flex flex-col items-center justify-end gap-1 h-full min-w-0">
            {labelled && (
              <span className="text-[0.75rem] font-bold leading-none" style={{ color: 'var(--muted)' }}>
                {format(d.value)}
              </span>
            )}
            <div
              className="w-full rounded-t"
              style={{
                height: `${d.value > 0 ? (d.value / max) * 100 : 0}%`,
                background: hl ? color : 'color-mix(in srgb, ' + color + ' 32%, var(--card-2))',
              }}
            />
            <span className="text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>{d.label}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Thin horizontal progress bar. Exposes progressbar semantics; pass `label`
    wherever the surrounding text does not already name what is measured. A bar
    with no label is decoration beside text that already states the value, so
    it stays out of the accessibility tree rather than announcing a nameless bar. */
export const Meter = ({ value, max, color = 'var(--accent)', height = 6, label }) => {
  const amount = +value || 0;
  const limit = Math.max(0, +max || 0);
  return (
    <div
      className="w-full rounded-full overflow-hidden"
      style={{ background: 'var(--line)', height }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={limit}
      // Expose the real value: callers colour the bar red when over target,
      // and assistive tech must hear the overrun, not a clamped 100%.
      aria-valuenow={Math.round(amount)}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <div
        className="h-full rounded-full"
        style={{
          width: `${limit > 0 ? clamp((amount / limit) * 100, 0, 100) : 0}%`,
          background: color,
        }}
      />
    </div>
  );
};

/* ---------- Overlays ---------- */

/**
 * The sheet overlay lives in its own module (it is the largest single piece of
 * this file, and ui.jsx is held under a 500-line boundary). Re-exported here
 * so every existing `import { Sheet } from "./ui.jsx"` keeps working.
 */
export { default as Sheet } from './Sheet.jsx';

export const Stepper = ({ value, onChange, min = 1, max = 12, label = 'value' }) => (
  // shrink-0 is deliberate — a stepper whose buttons squash is unusable — but
  // it must be allowed to sit on its own line, so the parent row wraps it
  // rather than letting the pair push the page sideways at large text sizes.
  <div className="inline-flex shrink-0 items-center gap-1 rounded-full border px-1 py-1 sm:gap-3 sm:px-2" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
    <button className="tap press h-[24px] w-[24px] rounded-full text-[0.75rem] font-bold sm:h-7 sm:w-7 sm:text-[1rem]" style={{ background: 'var(--card-2)' }} onClick={() => onChange(Math.max(min, value - 1))} aria-label={`Decrease ${label}`}>−</button>
    <span aria-live="polite" aria-atomic="true" className="min-w-3 text-center font-extrabold text-[0.9375rem] sm:min-w-5">{value}</span>
    <button className="tap press h-[24px] w-[24px] rounded-full text-[0.75rem] font-bold sm:h-7 sm:w-7 sm:text-[1rem]" style={{ background: 'var(--accent-soft)', color: 'var(--accent-deep)' }} onClick={() => onChange(Math.min(max, value + 1))} aria-label={`Increase ${label}`}>+</button>
  </div>
);

/**
 * A switch has no text of its own, so the thing it switches has to be passed
 * in — a screen reader announcing "switch, off" tells you nothing about what
 * is off.
 */
export const Toggle = ({ on, onChange, label }) => (
  <button
    onClick={onChange}
    role="switch"
    aria-checked={on}
    aria-label={label}
    className="tap press relative h-7 w-12 rounded-full transition-colors"
    style={{ background: on ? 'var(--accent)' : 'var(--line)' }}
  >
    <span
      className="absolute top-0.5 h-6 w-6 rounded-full shadow transition-transform"
      style={{ background: on ? 'var(--on-accent)' : 'var(--card)', transform: on ? 'translateX(22px)' : 'translateX(2px)', left: 0 }}
    />
  </button>
);

/** Use the same Lucide glyph system as every other product surface. */
export const FoodArt = ({ recipe, className, alt = '' }) => {
  const { family, Icon } = recipeGlyphFor(recipe, useFoodIcons());

  return (
    <div
      className={cx('relative flex items-center justify-center overflow-hidden', className)}
      style={{ background: 'var(--card-2)', color: 'var(--muted)' }}
      data-recipe-family={family}
    >
      <Icon
        role={alt ? 'img' : undefined}
        aria-hidden={alt ? undefined : 'true'}
        focusable="false"
        strokeWidth={1.8}
        className="h-[42%] w-[42%] max-h-16 max-w-16"
      >
        {alt ? <title>{alt}</title> : null}
      </Icon>
    </div>
  );
};
