import { useEffect, useRef, useState } from 'react';
import { Undo2, X } from 'lucide-react';
import { TOAST_READING_SECONDS } from '../lib/motion.js';

/**
 * One readable notice pattern. Time pauses while the pointer or keyboard focus
 * is inside, dismiss is always available, and errors can persist until dismissed.
 * The container never takes focus; role=status/alert supplies the announcement.
 */
export default function Toast({
  message,
  onUndo,
  onDismiss,
  seconds = TOAST_READING_SECONDS,
  persistent = false,
  className = '',
  style,
}) {
  const [visible, setVisible] = useState(Boolean(message));
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const remaining = useRef(seconds * 1000);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => { onDismissRef.current = onDismiss; }, [onDismiss]);
  useEffect(() => {
    if (!message) {
      setVisible(false);
      return;
    }
    remaining.current = seconds * 1000;
    setVisible(true);
  }, [message, seconds]);

  useEffect(() => {
    if (!message || !visible || persistent || hovered || focusWithin) return undefined;
    const started = Date.now();
    const timer = setTimeout(() => {
      setVisible(false);
      onDismissRef.current?.();
    }, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - started));
    };
  }, [message, visible, persistent, hovered, focusWithin]);

  if (!message || !visible) return null;
  const dismiss = () => {
    setVisible(false);
    onDismiss?.();
  };

  return (
    <div
      role={persistent ? 'alert' : 'status'}
      aria-live={persistent ? 'assertive' : 'polite'}
      aria-atomic="true"
      className={`toast flex items-center gap-3 rounded-xl border px-4 py-2.5 ${className}`}
      style={{ borderColor: 'var(--line)', background: 'var(--card-2)', color: 'var(--ink)', ...style }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
      }}
    >
      <p className="min-w-0 flex-1 text-[0.8125rem] font-bold leading-relaxed">{message}</p>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="press inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[0.75rem] font-extrabold"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          <Undo2 size={14} aria-hidden="true" /> Undo
        </button>
      )}
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss notification"
        className="press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        style={{ color: 'inherit' }}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
