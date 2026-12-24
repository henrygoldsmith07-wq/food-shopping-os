     1	import { useEffect, useState } from 'react';
     2	import { Download } from 'lucide-react';
     3	import { canPromptInstall, isIos, isStandalone, promptInstall, subscribeInstall } from '../lib/install.js';
     4	import { Card, Section } from './ui.jsx';
     5	
     6	/**
     7	 * "Install Forq" — the app ships a manifest and a service worker, so it can be
     8	 * installed, but nothing in the app ever invited the install. Chrome and Edge
     9	 * fire `beforeinstallprompt`; iOS Safari never does, so it gets the Share hint.
    10	 */
    11	export default function InstallAppRow() {
    12	  const [ready, setReady] = useState(() => canPromptInstall());
    13	  const [installed, setInstalled] = useState(() => isStandalone());
    14	  const [status, setStatus] = useState('');
    15	
    16	  useEffect(() => subscribeInstall(() => {
    17	    setReady(canPromptInstall());
    18	    setInstalled(isStandalone());
    19	  }), []);
    20	
    21	  if (installed) return null;
    22	
    23	  const install = async () => {
    24	    const outcome = await promptInstall();
    25	    setReady(canPromptInstall());
    26	    if (outcome === 'accepted') setStatus('Installing Forq — look for it on your home screen or app list.');
    27	    else if (outcome === 'dismissed') setStatus('No problem — you can install any time from here.');
    28	  };
    29	
    30	  return (
    31	    <Section title="Install app" className="">
    32	      <Card className="space-y-2">
    33	        <p className="font-bold text-[0.9375rem]">Install Forq</p>
    34	        {ready ? (
    35	          <>
    36	            <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
    37	              Add Forq to your home screen. It opens like an app and keeps working offline.
    38	            </p>
    39	            <button
    40	              type="button"
    41	              onClick={install}
    42	              className="press w-full rounded-xl border py-3 text-[0.9375rem] font-extrabold"
    43	              style={{ borderColor: 'var(--line)' }}
    44	            >
    45	              <span className="inline-flex items-center gap-1.5"><Download size={15} /> Install Forq</span>
    46	            </button>
    47	          </>
    48	        ) : (
    49	          <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
    50	            {isIos()
    51	              ? 'On iPhone or iPad: tap Share, then Add to Home Screen.'
    52	              : 'In your browser menu, choose Install app or Add to Home Screen.'}
    53	          </p>
    54	        )}
    55	        {status && <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{status}</p>}
    56	      </Card>
    57	    </Section>
    58	  );
    59	}
