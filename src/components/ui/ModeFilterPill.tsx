import Pill from './Pill';
import { PILL_COUNT } from '../../styles';

/**
 * A mode filter pill with its route count ("Subway/Metro 4"): one look for the agency card and
 * History's agency view, so the same control never drifts between them.
 */
export default function ModeFilterPill({ label, count, selected, onClick, title }: {
  label: string;
  count: number;
  selected: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <Pill onClick={onClick} selected={selected} title={title} className="px-2">
      {label}
      {/* The count in the top bar's tab style ("Live 9"): never bold (CIV-3320). */}
      <span className={selected ? 'font-normal opacity-80' : PILL_COUNT}> {count}</span>
    </Pill>
  );
}
