import { useId, useMemo, useRef, useState } from 'react';
import { FileUp, Check } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { gbp } from '../lib/utils.js';
import { parseReceiptCsv, RECEIPT_CSV_TEMPLATE } from '../lib/receipt-import.js';
import { Card } from './ui.jsx';

/**
 * Bring a grocery history into Forq from pasted or uploaded receipt CSV.
 *
 * One shop record per trip (grouped by date+store), each going through the
 * same `saveReceipt` action as a photographed receipt — so price memory,
 * analytics and pantry reconciliation see imported history exactly like
 * scanned history.
 */
export default function ReceiptCsvImport({ onDone }) {
  const app = useApp();
  const fileRef = useRef(null);
  const editVersionRef = useRef(0);
  const fileReadRef = useRef(0);
  const [text, setText] = useState('');
  const [imported, setImported] = useState(null);
  const [fileError, setFileError] = useState('');
  const [readingFile, setReadingFile] = useState(false);
  const permissionId = useId();
  const fileErrorId = useId();
  const canShop = app.householdAccess?.shopping !== false;
  const canEditPantry = app.householdAccess?.pantry !== false;
  const canImport = canShop && canEditPantry;
  const permissionNote = !canEditPantry
    ? `Pantry editing is off for this profile${!canShop ? ' and shopping is off too' : ''}. An adult can change this under household permissions.`
    : !canShop
      ? 'Shopping is off for this profile. An adult can change this under household permissions.'
      : '';

  const result = useMemo(
    () => (text.trim() ? parseReceiptCsv(text, { today: app.day }) : null),
    [text, app.day],
  );

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const readId = ++fileReadRef.current;
    const editVersion = editVersionRef.current;
    setReadingFile(true);
    setFileError('');
    try {
      const nextText = await file.text();
      if (readId !== fileReadRef.current) return;
      if (editVersion !== editVersionRef.current) {
        setFileError('The file was not applied because you edited the CSV while it was reading. Your newer CSV edit is kept. Choose the file again to replace it.');
        return;
      }
      setText(nextText);
    } catch {
      if (readId === fileReadRef.current) {
        setFileError('This file could not be read. Your existing CSV is kept. Choose the file again or paste the CSV.');
      }
    } finally {
      if (readId === fileReadRef.current) setReadingFile(false);
    }
  };

  const run = () => {
    if (!canImport || !result?.shops.length) return;
    // One import, one undo step — every trip in the file reverts together.
    app.beginImportBatch();
    try {
      result.shops.forEach((shop) => app.saveReceipt(shop));
    } finally {
      app.endImportBatch();
    }
    setImported(result.stats);
    setText('');
  };

  if (imported) {
    return (
      <Card className="text-center py-6">
        <Check size={26} strokeWidth={2.4} className="mx-auto mb-2" style={{ color: 'var(--good)' }} />
        <p className="font-extrabold">
          Imported {imported.parsed} items across {imported.shops} {imported.shops === 1 ? 'trip' : 'trips'}.
          {imported.skipped ? ` ${imported.skipped} row${imported.skipped === 1 ? ' was' : 's were'} skipped.` : ''}
        </p>
        <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
          They count like any recorded shop — price memory and analytics included.
        </p>
        <button onClick={onDone} className="press mt-3.5 rounded-xl px-5 py-3 text-[0.9375rem] font-extrabold" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
          Done
        </button>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-[0.8125rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
        One row per item, grouped into trips by date and store. Columns in any order:
        {' '}<span className="font-bold">date, store, item, qty, price</span>.
      </p>
      <textarea
        value={text}
        onChange={(event) => {
          editVersionRef.current += 1;
          setText(event.target.value);
          setFileError('');
        }}
        rows={8}
        spellCheck={false}
        placeholder={RECEIPT_CSV_TEMPLATE}
        aria-label="Receipt CSV"
        aria-busy={readingFile}
        aria-describedby={fileError ? fileErrorId : undefined}
        className="w-full rounded-xl border p-3 font-mono text-[0.75rem] outline-none"
        style={{ background: 'var(--card-2)', borderColor: 'var(--line)', color: 'var(--ink)' }}
      />
      <div className="flex items-center gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={readingFile}
          aria-describedby={fileError ? fileErrorId : undefined}
          className="press rounded-xl border px-4 py-3 text-[0.8125rem] font-extrabold disabled:opacity-50"
          style={{ borderColor: 'var(--line)' }}
        >
          <span className="inline-flex items-center gap-1.5"><FileUp size={15} /> {readingFile ? 'Reading file…' : 'Choose a .csv file'}</span>
        </button>
        <button
          onClick={run}
          disabled={readingFile || !canImport || !result?.shops.length}
          aria-describedby={permissionNote ? permissionId : undefined}
          className="press flex-1 rounded-xl py-3 text-[0.8125rem] font-extrabold disabled:opacity-50"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          {readingFile
            ? 'Reading file…'
            : !canImport
              ? 'Import permission required'
              : result?.shops.length
                ? `Import ${result.stats.parsed} items from ${result.shops.length} ${result.shops.length === 1 ? 'trip' : 'trips'}`
                : 'Paste or choose a CSV to import'}
        </button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" aria-label="Choose receipt CSV file" onChange={onFile} disabled={readingFile} />
      </div>

      {permissionNote && (
        <p id={permissionId} className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          {permissionNote}
        </p>
      )}

      {fileError && (
        <p id={fileErrorId} className="text-[0.75rem] font-semibold" style={{ color: 'var(--danger)' }}>
          {fileError}
        </p>
      )}

      {!!result?.shops.length && (
        <div className="rounded-xl border p-3" style={{ borderColor: 'var(--line)' }}>
          <p className="mb-1.5 text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
            Preview
          </p>
          <div className="max-h-52 space-y-1.5 overflow-y-auto">
            {result.shops.map((shop) => (
              <div key={`${shop.date}-${shop.store}`} className="flex items-baseline gap-2 text-[0.8125rem] font-semibold">
                <span className="font-extrabold">{shop.store}</span>
                <span style={{ color: 'var(--muted)' }}>{shop.date}</span>
                <span className="ml-auto tabular-nums">{gbp(shop.total, { always: true })}</span>
                <span className="tabular-nums" style={{ color: 'var(--faint)' }}>{shop.items.length} items</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!!result?.errors.length && (
        <div className="rounded-xl border p-3" style={{ borderColor: 'var(--warn)' }}>
          {result.errors.map((error) => (
            <p key={error} className="text-[0.75rem] font-semibold" style={{ color: 'var(--warn)' }}>{error}</p>
          ))}
        </div>
      )}
    </div>
  );
}
