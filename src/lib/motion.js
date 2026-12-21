export const SHEET_ENTER_MS = 260;
export const SHEET_EXIT_MS = Math.round(SHEET_ENTER_MS * 0.7);
export const MOTION_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const TOAST_READING_SECONDS = 8;

export const preferredScrollBehavior = () => (
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ? 'auto' : 'smooth'
);
