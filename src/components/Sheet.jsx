import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { cx } from '../lib/utils.js';
import { MOTION_EASE, SHEET_ENTER_MS, SHEET_EXIT_MS } from '../lib/motion.js';

/**
 * Bottom sheet / full-screen page overlay. Dismisses on backdrop tap, Escape,
 * or swipe-down. Owns its own focus management: focus moves in on open and
 * returns to the opener on close, and Tab cycles inside the topmost sheet.
 *
 * Split out of ui.jsx to keep that module inside the 500-line boundary
 * (tests/invariants.test.js); the public surface is unchanged and re-exported
 * from ui.jsx, so importers need no new path.
 */
export default function Sheet({ open, onClose, children, full = false, title, label }) {
  const [render, setRender] = useState(open);
  const [dragY, setDragY] = useState(0);
  const panel = useRef(null);
  const previousFocus = useRef(null);
  const titleId = useId();
  const touch = useRef({ startY: null, scroller: null }).current;
  useEffect(() => {
    if (open) setRender(true);
    else {
      const t = setTimeout(() => setRender(false), SHEET_EXIT_MS);
      return () => clearTimeout(t);
    }
  }, [open]);
  useEffect(() => {
    if (!open) return;
    setDragY(0);
    previousFocus.current = document.activeElement;
    const timer = setTimeout(() => {
      const focusable = panel.current?.querySelector('[data-initial-focus]') || panel.current?.querySelector(
        '[autofocus], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      (focusable || panel.current)?.focus();
    }, 0);
    return () => {
      clearTimeout(timer);
      if (previousFocus.current?.isConnected) previousFocus.current.focus();
      else {
        // Filtering can remove the opener while a nested editor is open.
        const remaining = document.querySelectorAll('[role="dialog"][aria-modal="true"]:not([aria-hidden="true"])');
        const parent = remaining[remaining.length - 1];
        (parent?.querySelector('[data-return-focus]') || parent || document.getElementById('main'))?.focus?.();
      }
    };
  }, [open]);
  // Escape must close the topmost sheet even when focus is not inside it.
  //
  // The panel's own onKeyDown is a React synthetic handler, so it only fires
  // while focus sits within the panel. Focus routinely is not: a sheet that
  // opened, handed focus to a control, and then had that control removed (a
  // meal picked, a row deleted) leaves document.body focused, and Escape then
  // does nothing at all — the overlay stays up, still swallowing pointer
  // events, with no keyboard route out. A capture-phase document listener
  // catches it wherever focus happens to be.
  //
  // Only the last open modal acts, so stacked sheets dismiss one at a time.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      const modals = [...document.querySelectorAll('[aria-modal="true"]:not([aria-hidden="true"])')];
      if (modals.length && modals[modals.length - 1] !== panel.current) return;
      event.stopPropagation();
      onClose();
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  if (!render) return null;
  const onTouchStart = (e) => {
    touch.scroller = e.currentTarget.querySelector('[data-sheet-scroll]');
    touch.startY = e.touches[0].clientY;
  };
  const onTouchMove = (e) => {
    if (touch.startY === null) return;
    const dy = e.touches[0].clientY - touch.startY;
    if (dy > 0 && (!touch.scroller || touch.scroller.scrollTop <= 0)) setDragY(dy);
  };
  const onTouchEnd = () => {
    setDragY((dy) => {
      if (dy > 110) onClose();
      return 0;
    });
    touch.startY = null;
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ pointerEvents: open ? 'auto' : 'none' }}
    >
      <div
        className="sheet-backdrop absolute inset-0"
        style={{ background: 'var(--scrim)', opacity: open ? 1 : 0, transition: `opacity ${open ? SHEET_ENTER_MS : SHEET_EXIT_MS}ms ${MOTION_EASE}` }}
        onClick={onClose}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-hidden={open ? undefined : true}
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : (label || 'Dialog')}
        tabIndex={-1}
        className={cx('sheet-up relative w-full max-w-lg flex flex-col', full ? 'h-full' : 'max-h-[92%] rounded-t-3xl')}
        style={{
          background: 'var(--bg)',
          transition: dragY ? 'none' : `transform ${open ? SHEET_ENTER_MS : SHEET_EXIT_MS}ms ${MOTION_EASE}`,
          transform: open ? `translateY(${dragY}px)` : 'translateY(30px)',
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            onClose();
            return;
          }
          if (event.key !== 'Tab') return;
          const open = [...document.querySelectorAll('[aria-modal="true"]:not([aria-hidden="true"])')];
          if (open.length && open[open.length - 1] !== event.currentTarget) return;
          const focusable = [...event.currentTarget.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          )].filter((element) => {
            if (element.closest('[aria-hidden="true"]')) return false;
            const style = typeof window !== 'undefined' ? window.getComputedStyle(element) : null;
            return style?.display !== 'none' && style?.visibility !== 'hidden';
          });
          if (!focusable.length) {
            event.preventDefault();
            event.currentTarget.focus();
            return;
          }
          const first = focusable[0], last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          } else if (!event.currentTarget.contains(document.activeElement)) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        {!full && <div className="mx-auto mt-2.5 mb-1 h-1 w-10 rounded-full shrink-0" style={{ background: 'var(--line)' }} />}
        {title && (
          <div className="flex items-center justify-between px-5 pt-3 pb-2 shrink-0">
            <h2 id={titleId} className="text-lg font-extrabold tracking-tight">{title}</h2>
            <button
              onClick={onClose}
              aria-label="Close"
              className="tap press flex h-10 w-10 items-center justify-center rounded-full"
              style={{ background: 'var(--card-2)', color: 'var(--muted)' }}
            >
              <X size={18} strokeWidth={2.4} />
            </button>
          </div>
        )}
        <div
          data-sheet-scroll
          tabIndex={0}
          className="overflow-y-auto no-scrollbar flex-1 overscroll-contain"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
