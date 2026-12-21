import { Chip } from './ui.jsx';

export default function ListGroupControl({ byDish, onChange, grouped }) {
  return (
    <div className="mb-3">
      <div className="flex gap-2" role="group" aria-label="Group the list by">
        <Chip active={!byDish} onClick={() => onChange('aisle')}>By aisle</Chip>
        <Chip active={byDish} onClick={() => onChange('dish')}>By dish</Chip>
      </div>
      {byDish && (
        <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          {grouped.length === 1 && grouped[0][0] === 'No dish attached'
            ? 'None of these rows came from a dish yet, so there is nothing to group. Rows added from a week of meals will sit under their dish here.'
            : 'Grouped by the dish each row came from. An ingredient shared by two dishes sits under its first dish. The row still lists every meal that needs it under Why am I buying this?.'}
        </p>
      )}
    </div>
  );
}
