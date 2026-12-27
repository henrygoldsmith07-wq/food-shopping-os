/**
 * Install prompt plumbing for the PWA.
 *
 * Browsers fire `beforeinstallprompt` once, early, when the app is installable.
 * The event is captured at app start and kept until the person taps Install in
 * Settings; calling prompt() later replays the browser's own install dialog.
 * iOS Safari never fires the event, so the row falls back to the Share hint.
 */
let deferredPrompt = null;
const listeners = new Set();
let boundWindow = null;

const notify = () => listeners.forEach((listener) => listener());

export function initInstallPrompt(win = typeof window !== 'undefined' ? window : null) {
  if (!win || boundWindow === win) return () => {};
  boundWindow = win;
  const onPrompt = (event) => {
    event.preventDefault();
    deferredPrompt = event;
    notify();
  };
  const onInstalled = () => {
    deferredPrompt = null;
    notify();
  };
  win.addEventListener('beforeinstallprompt', onPrompt);
  win.addEventListener('appinstalled', onInstalled);
  return () => {
    win.removeEventListener('beforeinstallprompt', onPrompt);
    win.removeEventListener('appinstalled', onInstalled);
    if (boundWindow === win) boundWindow = null;
  };
}

export function canPromptInstall() {
  return Boolean(deferredPrompt);
}

export async function promptInstall() {
  const event = deferredPrompt;
  if (!event) return 'unavailable';
  deferredPrompt = null;
  try {
    await event.prompt();
    const choice = await event.userChoice;
    notify();
    return choice?.outcome ?? 'dismissed';
  } catch {
    notify();
    return 'unavailable';
  }
}

export function subscribeInstall(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isStandalone(win = typeof window !== 'undefined' ? window : null) {
  if (!win) return false;
  if (win.matchMedia?.('(display-mode: standalone)')?.matches) return true;
  return win.navigator?.standalone === true;
}

export function isIos(win = typeof window !== 'undefined' ? window : null) {
  if (!win) return false;
  const nav = win.navigator || {};
  const ua = nav.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  return nav.platform === 'MacIntel' && (nav.maxTouchPoints || 0) > 1;
}
