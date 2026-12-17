// An estimated date cannot establish what the pack says. Keep guesses
// out of use-first, shopping and reminders, including old draft rows.
export function confirmedExpiry(item) {
  if (item.expiryEstimated || !/^\d{4}-\d{2}-\d{2}$/.test(item.expiry || '')) return null;
  const date = new Date(item.expiry + 'T12:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === item.expiry
    ? item.expiry : null;
}
