     1	/**
     2	 * Install prompt plumbing for the PWA.
     3	 *
     4	 * Browsers fire `beforeinstallprompt` once, early, when the app is installable.
     5	 * The event is captured at app start and kept until the person taps Install in
     6	 * Settings; calling prompt() later replays the browser's own install dialog.
     7	 * iOS Safari never fires the event, so the row falls back to the Share hint.
     8	 */
     9	let deferredPrompt = null;
    10	const listeners = new Set();
    11	let boundWindow = null;
    12	
    13	const notify = () => listeners.forEach((listener) => listener());
    14	
    15	export function initInstallPrompt(win = typeof window !== 'undefined' ? window : null) {
    16	  if (!win || boundWindow === win) return () => {};
    17	  boundWindow = win;
    18	  const onPrompt = (event) => {
    19	    event.preventDefault();
    20	    deferredPrompt = event;
    21	    notify();
    22	  };
    23	  const onInstalled = () => {
    24	    deferredPrompt = null;
    25	    notify();
    26	  };
    27	  win.addEventListener('beforeinstallprompt', onPrompt);
    28	  win.addEventListener('appinstalled', onInstalled);
    29	  return () => {
    30	    win.removeEventListener('beforeinstallprompt', onPrompt);
    31	    win.removeEventListener('appinstalled', onInstalled);
    32	    if (boundWindow === win) boundWindow = null;
    33	  };
    34	}
    35	
    36	export function canPromptInstall() {
    37	  return Boolean(deferredPrompt);
    38	}
    39	
    40	export async function promptInstall() {
    41	  const event = deferredPrompt;
    42	  if (!event) return 'unavailable';
    43	  deferredPrompt = null;
    44	  event.prompt();
    45	  const choice = await event.userChoice;
    46	  notify();
    47	  return choice?.outcome ?? 'dismissed';
    48	}
    49	
    50	export function subscribeInstall(listener) {
    51	  listeners.add(listener);
    52	  return () => listeners.delete(listener);
    53	}
    54	
    55	export function isStandalone(win = typeof window !== 'undefined' ? window : null) {
    56	  if (!win) return false;
    57	  if (win.matchMedia?.('(display-mode: standalone)')?.matches) return true;
    58	  return win.navigator?.standalone === true;
    59	}
    60	
    61	export function isIos(win = typeof window !== 'undefined' ? window : null) {
    62	  if (!win) return false;
    63	  const nav = win.navigator || {};
    64	  const ua = nav.userAgent || '';
    65	  if (/iPad|iPhone|iPod/.test(ua)) return true;
    66	  return nav.platform === 'MacIntel' && (nav.maxTouchPoints || 0) > 1;
    67	}
