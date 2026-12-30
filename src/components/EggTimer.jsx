import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

/**
 * A real egg on the Cook tab.
 *
 * Not a timer card: an egg. The dial around it is the minutes left, the yolk
 * is the doneness — runny amber for a soft egg at 6 minutes, jam for 7,
 * opaque pale yellow for a hard egg at 9 — and the wobble dies down as the
 * yolk sets. The object shows the state; nothing else on the screen has to.
 *
 * The chime is two sine notes from the Web Audio API, so it needs no asset.
 * The live region says what is left once a minute so a screen reader follows
 * the same countdown the numeral does.
 */
export const EGG_PRESETS = [
  { id: 'soft', label: 'Soft', minutes: 6, note: 'Runny yolk, set white' },
  { id: 'jammy', label: 'Jammy', minutes: 7, note: 'Set white, jammy centre' },
  { id: 'hard', label: 'Hard', minutes: 9, note: 'Firm all the way through' },
];

const circle = 2 * Math.PI * 92;

const clock = (seconds) => {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  return m + ':' + String(s % 60).padStart(2, '0');
};

const yolkLook = (preset, set) => {
  if (preset === 'soft') return { color: '#f0a12e', gloss: 0.5, matte: 0, rim: 0.35 };
  if (preset === 'jammy') return { color: set > 0.6 ? '#d97818' : '#e8961f', gloss: 0.5 - 0.35 * set, matte: 0.25 * set, rim: 0.35 + 0.3 * set };
  return { color: set > 0.5 ? '#f3d076' : '#f0a12e', gloss: 0.5 - 0.5 * set, matte: 0.6 * set, rim: 0.35 + 0.55 * set };
};

export default function EggTimer() {
  const [presetId, setPresetId] = useState('jammy');
  const [running, setRunning] = useState(false);
  const [deadline, setDeadline] = useState(null);
  const [left, setLeft] = useState(null);
  const [done, setDone] = useState(false);
  const audioRef = useRef(null);
  const announcedRef = useRef(null);

  const preset = EGG_PRESETS.find((p) => p.id === presetId) || EGG_PRESETS[1];
  const total = preset.minutes * 60;
  const remaining = left == null ? total : left;
  const set = Math.min(1, Math.max(0, (total - remaining) / total));
  const minutesLeft = Math.ceil(remaining / 60);
  const look = yolkLook(presetId, set);

  const chime = useCallback(() => {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      if (!audioRef.current) audioRef.current = new Ctor();
      const ctx = audioRef.current;
      const now = ctx.currentTime;
      [659.25, 987.77].forEach((frequency, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = frequency;
        const at = now + index * 0.18;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.2, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(at);
        osc.stop(at + 0.78);
      });
    } catch { /* no audio in this browser */ }
  }, []);

  useEffect(() => {
    if (!running || deadline == null) return undefined;
    const tick = () => {
      const secondsLeft = (deadline - Date.now()) / 1000;
      if (secondsLeft <= 0) {
        setLeft(0);
        setRunning(false);
        setDone(true);
        chime();
        return;
      }
      setLeft(secondsLeft);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running, deadline, chime]);

  const start = () => {
    const from = left ?? total;
    setDeadline(Date.now() + from * 1000);
    setDone(false);
    setRunning(true);
  };

  const pause = () => {
    setLeft(deadline == null ? left : Math.max(0, (deadline - Date.now()) / 1000));
    setRunning(false);
  };

  const reset = () => {
    setRunning(false);
    setDeadline(null);
    setLeft(null);
    setDone(false);
  };

  const pickPreset = (id) => {
    setPresetId(id);
    setRunning(false);
    setDeadline(null);
    setLeft(null);
    setDone(false);
  };

  const status = useMemo(() => {
    if (done) return 'Ready. Take it out and crack the top.';
    if (running) return minutesLeft + (minutesLeft === 1 ? ' minute' : ' minutes') + ' left.';
    if (left != null && left < total) return clock(left) + ' left, paused.';
    return 'Not started';
  }, [done, running, minutesLeft, left, total]);

  useEffect(() => {
    if (!running || done) return;
    if (announcedRef.current !== minutesLeft) announcedRef.current = minutesLeft;
  }, [running, done, minutesLeft]);

  return (
    <section className="egg-timer" aria-label="Egg timer">
      <div>
        <h2 className="text-[0.9375rem] font-extrabold">The {preset.minutes}-minute egg</h2>
        <p className="mt-0.5 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{preset.note}</p>
      </div>
      <div className="segmented mt-3 w-full" role="group" aria-label="How do you want it">
        {EGG_PRESETS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={preset.id === option.id}
            onClick={() => pickPreset(option.id)}
            className={'segmented-btn flex-1 justify-center ' + (preset.id === option.id ? 'is-on' : '')}
          >
            {option.label} <span className="font-semibold opacity-70">{option.minutes}</span>
          </button>
        ))}
      </div>

      <div className={'egg-stage' + (done ? ' is-done' : '') + (running ? ' is-running' : '')}>
        <svg viewBox="0 0 200 200" className="egg-dial" role="img" aria-label={'An egg, ' + preset.label.toLowerCase() + ', ' + status}>
          <circle cx="100" cy="100" r="92" fill="var(--egg-pan)" />
          <circle cx="100" cy="100" r="92" fill="none" stroke="var(--line)" strokeWidth="8" />
          <circle
            cx="100" cy="100" r="92" fill="none" stroke="var(--screen-accent, var(--accent))" strokeWidth="8"
            strokeLinecap="round" strokeDasharray={circle} strokeDashoffset={circle * (1 - set)}
            transform="rotate(-90 100 100)" style={{ transition: 'stroke-dashoffset 0.4s linear' }}
          />
          <ellipse cx="100" cy="103" rx="54" ry="62" fill="var(--egg-white)" />
          <g className="egg-yolk-group" style={{ '--egg-wobble-amp': String(Math.max(0, 1 - set * 1.1)), transformOrigin: '100px 103px' }}>
            <circle cx="100" cy="103" r={30} fill={look.color} opacity={1 - look.matte * 0.25} />
            <circle cx="100" cy="103" r={30} fill="none" stroke="#c97a10" strokeWidth="1.5" opacity={look.rim * 0.6} />
            <ellipse cx="89" cy="92" rx="10" ry="6.5" fill="#ffffff" opacity={look.gloss} />
          </g>
        </svg>
        <p className="numeral egg-clock" aria-hidden="true">{done ? '0:00' : clock(remaining)}</p>
      </div>

      <p className="egg-status" aria-live="polite">{status}</p>

      <div className="mt-3 flex items-center justify-center gap-2">
        {done || !running ? (
          <button type="button" onClick={start} className="press pill-btn egg-btn">
            {done ? <><RotateCcw size={15} /> Run it again</> : <><Play size={15} /> {left != null && left < total ? 'Carry on' : 'Start the ' + preset.minutes + '-minute egg'}</>}
          </button>
        ) : (
          <button type="button" onClick={pause} className="press pill-btn egg-btn">
            <Pause size={15} /> Pause
          </button>
        )}
        {(running || (left != null && left < total)) && (
          <button type="button" onClick={reset} className="press pill-btn pill-btn-quiet egg-btn" aria-label="Reset the egg timer">
            <RotateCcw size={15} /> Reset
          </button>
        )}
      </div>
    </section>
  );
}
