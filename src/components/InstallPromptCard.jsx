import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { canPromptInstall, isIos, isStandalone, promptInstall, subscribeInstall } from '../lib/install.js';
import { Card } from './ui.jsx';

/**
 * "Install Forq" on Home, offered once a shop has been recorded: the person
 * has just used the list in a shop, which is when a home-screen icon and
 * offline access are worth having. Dismissible; hidden once installed, in
 * the demo kitchen, and on browsers that offer no install action at all.
 */
export default function InstallPromptCard() {
  const app = useApp();
  const [ready, setReady] = useState(() => canPromptInstall());
  const [installed, setInstalled] = useState(() => isStandalone());
  const [done, setDone] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => subscribeInstall(() => {
    setReady(canPromptInstall());
    setInstalled(isStandalone());
  }), []);

  if (installed || done || app.isDemoMode || app.installPromptDismissed) return null;
  if (!app.shops?.length) return null;
  const ios = isIos();
  if (!ready && !ios && !status) return null;

  const install = async () => {
    const outcome = await promptInstall();
    setReady(canPromptInstall());
    if (outcome === 'accepted') setStatus('Installing Forq — look for it on your home screen or app list.');
    else setDone(true);
  };

  return (
    <div className="px-5">
      <Card className="flex items-start gap-3 !p-4">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <Download size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[0.9375rem] font-extrabold">Install Forq</p>
          <p className="mt-0.5 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {status || (ready
              ? 'Add Forq to your home screen. It opens like an app and keeps working offline.'
              : 'On iPhone or iPad: tap Share, then Add to Home Screen.')}
          </p>
          {ready && (
            <button
              type="button"
              onClick={install}
              className="tap press mt-2 text-[0.8125rem] font-extrabold"
              style={{ color: 'var(--accent)' }}
            >
              Install Forq →
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={app.dismissInstallPrompt}
          className="tap press text-[0.75rem] font-bold"
          style={{ color: 'var(--muted)' }}
        >
          Dismiss
        </button>
      </Card>
    </div>
  );
}
