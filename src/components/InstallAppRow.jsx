import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { canPromptInstall, isIos, isStandalone, promptInstall, subscribeInstall } from '../lib/install.js';
import { Card, Section } from './ui.jsx';

/**
 * "Install Forq" — the app ships a manifest and a service worker, so it can be
 * installed, but nothing in the app ever invited the install. Chrome and Edge
 * fire `beforeinstallprompt`; iOS Safari never does, so it gets the Share hint.
 */
export default function InstallAppRow() {
  const [ready, setReady] = useState(() => canPromptInstall());
  const [installed, setInstalled] = useState(() => isStandalone());
  const [status, setStatus] = useState('');

  useEffect(() => subscribeInstall(() => {
    setReady(canPromptInstall());
    setInstalled(isStandalone());
  }), []);

  if (installed) return null;

  const install = async () => {
    const outcome = await promptInstall();
    setReady(canPromptInstall());
    if (outcome === 'accepted') setStatus('Installing Forq — look for it on your home screen or app list.');
    else if (outcome === 'dismissed') setStatus('No problem — you can install any time from here.');
  };

  return (
    <Section title="Install app" className="">
      <Card className="space-y-2">
        <p className="font-bold text-[0.9375rem]">Install Forq</p>
        {ready ? (
          <>
            <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              Add Forq to your home screen. It opens like an app and keeps working offline.
            </p>
            <button
              type="button"
              onClick={install}
              className="press w-full rounded-xl border py-3 text-[0.9375rem] font-extrabold"
              style={{ borderColor: 'var(--line)' }}
            >
              <span className="inline-flex items-center gap-1.5"><Download size={15} /> Install Forq</span>
            </button>
          </>
        ) : (
          <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {isIos()
              ? 'On iPhone or iPad: tap Share, then Add to Home Screen.'
              : 'In your browser menu, choose Install app or Add to Home Screen.'}
          </p>
        )}
        {status && <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{status}</p>}
      </Card>
    </Section>
  );
}
[exit status 0]