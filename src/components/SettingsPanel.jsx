import { useRef, useState } from 'react';
import { Download, Lock, RotateCcw, Upload } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { DemoHouseholdEntry } from './DemoWalkthrough.jsx';
import BackendPanel from './BackendPanel.jsx';
import PrivacyPanel from './PrivacyPanel.jsx';
import { Card, Section, Toggle } from './ui.jsx';
import { ACCENT_UNLOCKS } from '../data/quests.js';
import StorageHealth from './StorageHealth.jsx';
import InstallAppRow from './InstallAppRow.jsx';
import PlanRow from './PlanRow.jsx';

const THEME_OPTIONS = [['system', 'Match phone'], ['light', 'Light'], ['dark', 'Dark']];

const UNLOCK_COLOURS = {
  sage: 'var(--swatch-sage)', clay: 'var(--swatch-clay)', ink: 'var(--swatch-ink)',
};
const ACCENTS = [
  ['mono', 'var(--ink)'],
  ['forest', 'var(--swatch-forest)'],
  ['ocean', 'var(--swatch-ocean)'],
  ['wine', 'var(--swatch-wine)'],
  ['honey', 'var(--swatch-honey)'],
];

/**
 * The settings that were buried inside the "You" dashboard scroll.
 *
 * Appearance, sync, data and privacy are decisions, not day-to-day activity —
 * they change rarely and should never compete with today's numbers for
 * attention. Moving them behind one Settings card keeps "You" about you while
 * giving every configurable thing a single, findable home. Privacy & data is
 * its own section because it carries the highest stakes: nothing about
 * storage, deletion or what leaves the device hides next to an accent picker.
 */
export default function SettingsPanel() {
  const app = useApp();
  const importRef = useRef(null);
  const [dataStatus, setDataStatus] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  /** Your data, as the JSON it is stored as — yours to keep or move. */
  const exportData = () => {
    // The demo kitchen is never saved, so there is nothing to back up from
    // it — say so instead of handing over example data as forq-<day>.json.
    if (app.isDemoMode) {
      setDataStatus('This is the demo kitchen, which is never saved. Exit the demo to back up your own data.');
      return;
    }
    const blob = new Blob([app.exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forq-${app.day}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const importData = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const result = app.restoreData(await file.text());
    setDataStatus(result.ok ? 'Backup restored.' : result.error);
  };

  return (
    <div className="space-y-5">
      <Section title="Appearance" className="">
        <Card className="space-y-4">
          <div>
            <p id="theme-label" className="font-bold text-[0.9375rem]">Theme</p>
            <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>Match phone follows your phone&apos;s light or dark setting</p>
            {/* A three-way choice, not a dark-mode switch: the default follows the phone. */}
            <div role="radiogroup" aria-labelledby="theme-label" className="mt-2 grid grid-cols-3 gap-1 rounded-xl border p-1" style={{ borderColor: 'var(--line)', background: 'var(--card-2)' }}>
              {THEME_OPTIONS.map(([id, label], index) => {
                const selected = (app.theme || 'system') === id;
                // Radio semantics promise arrow-key selection and one tab stop.
                const onKeyDown = (event) => {
                  const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
                    : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
                  if (!delta) return;
                  event.preventDefault();
                  const next = (index + delta + THEME_OPTIONS.length) % THEME_OPTIONS.length;
                  app.setTheme(THEME_OPTIONS[next][0]);
                  event.currentTarget.parentElement
                    ?.querySelectorAll('[role="radio"]')[next]?.focus();
                };
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onKeyDown={onKeyDown}
                    onClick={() => app.setTheme(id)}
                    className="tap rounded-lg px-2 py-2 text-[0.8125rem] font-bold transition-colors"
                    style={selected ? { background: 'var(--card)', color: 'var(--ink)', boxShadow: 'var(--shadow-sm)' } : { color: 'var(--muted)' }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="font-bold text-[0.9375rem] mb-2">Accent colour</p>
            <div className="flex flex-wrap gap-3">
              {ACCENTS.map(([id, hex]) => (
                <button
                  key={id}
                  onClick={() => app.setAccent(id)}
                  aria-label={`${id} accent`}
                  aria-pressed={app.accent === id}
                  className="tap press h-9 w-9 rounded-full border-4"
                  style={{ background: hex, borderColor: app.accent === id ? 'var(--ink)' : 'transparent' }}
                />
              ))}
              {ACCENT_UNLOCKS.map(({ id, level }) => {
                const open = app.game.accents.includes(id);
                return (
                  <button
                    key={id}
                    onClick={() => open && app.setAccent(id)}
                    aria-label={open ? id : `${id} — unlocks at level ${level}`}
                    disabled={!open}
                    className="tap press relative h-9 w-9 rounded-full border-4 flex items-center justify-center"
                    style={{
                      background: UNLOCK_COLOURS[id],
                      borderColor: app.accent === id ? 'var(--ink)' : 'transparent',
                      opacity: open ? 1 : 0.35,
                    }}
                  >
                    {!open && <Lock size={12} color="var(--on-accent)" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              Three more arrive at levels 4, 8 and 12. The five you started with never go away.
            </p>
          </div>
        </Card>
      </Section>

      <PlanRow />

      <InstallAppRow />

      <BackendPanel />

      <Section title="Privacy & data" className="">
        <Card className="space-y-3">
          <DemoHouseholdEntry />
          <StorageHealth />
          <p className="text-[0.75rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
            Browser storage is not encrypted. Anyone with access to this browser profile can
            access it. Export a backup before clearing site data or changing devices.
          </p>
          <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            Your local copy contains {Object.keys(app.log).length} logged day{Object.keys(app.log).length === 1 ? '' : 's'},
            {' '}{app.pantry.length} pantry item{app.pantry.length === 1 ? '' : 's'}, {app.shops.length} recorded shop{app.shops.length === 1 ? '' : 's'}, {' '}{app.cooked.length} meal{app.cooked.length === 1 ? '' : 's'} cooked.
          </p>
          <button
            type="button" onClick={() => setPrivacyOpen((open) => !open)} aria-expanded={privacyOpen}
            className="press w-full rounded-xl border px-4 py-3 text-left text-[0.9375rem] font-extrabold"
            style={{ borderColor: 'var(--line)' }}
          >
            {privacyOpen ? 'Hide privacy, storage & deletion' : 'Privacy, storage & deletion'}
          </button>
          {privacyOpen && (
            <div className="rounded-xl border p-4" style={{ borderColor: 'var(--line)' }}>
              <PrivacyPanel />
            </div>
          )}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={exportData}
              className="press rounded-xl border py-3 text-[0.9375rem] font-extrabold"
              style={{ borderColor: 'var(--line)' }}
            >
              <span className="inline-flex items-center gap-1.5"><Download size={15} /> Export</span>
            </button>
            <button
              onClick={() => importRef.current?.click()}
              className="press rounded-xl border py-3 text-[0.9375rem] font-extrabold"
              style={{ borderColor: 'var(--line)' }}
            >
              <span className="inline-flex items-center gap-1.5"><Upload size={15} /> Restore</span>
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              onChange={importData}
              className="hidden"
              aria-label="Restore Forq backup"
            />
            <button
              onClick={() => (confirmReset ? app.reset() : setConfirmReset(true))}
              className="press rounded-xl border py-3 text-[0.9375rem] font-extrabold"
              style={{ borderColor: confirmReset ? 'var(--danger)' : 'var(--line)', color: confirmReset ? 'var(--danger)' : 'var(--ink)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw size={15} /> {confirmReset ? 'Tap to confirm' : 'Reset app'}
              </span>
            </button>
          </div>
          {dataStatus && (
            <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
              {dataStatus}
            </p>
          )}
        </Card>
      </Section>

    </div>
  );
}