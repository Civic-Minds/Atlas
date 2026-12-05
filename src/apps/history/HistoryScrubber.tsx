import { MAP_SCRUBBER_SLOT, MAP_SCRUBBER_WIDTH } from '../../mapOverlayLayout';
import { PILL_SURFACE, Z_PANEL, CARD_NOTE } from '../../styles';
import Pill from '../../components/ui/Pill';
import { HISTORY_YEAR_HINT, HISTORY_YEAR_LABEL } from '../../../shared/noticeCopy';

export function HistoryScrubber({ availableYears, selectedYear, setSelectedYear }: {
  availableYears: number[];
  selectedYear: number;
  setSelectedYear: (year: number) => void;
}) {
  return (
        <div
          data-map-overlay="history-scrubber"
          className={`${MAP_SCRUBBER_SLOT} ${Z_PANEL} ${MAP_SCRUBBER_WIDTH} ${PILL_SURFACE} gap-2 px-2.5 text-xs`}
          title={HISTORY_YEAR_HINT}
          onPointerDown={event => event.stopPropagation()}
          onPointerMove={event => event.stopPropagation()}
          onWheel={event => event.stopPropagation()}
        >
            <span className={CARD_NOTE}>{availableYears[0]}</span>
            <input
              type="range"
              min={0}
              max={availableYears.length - 1}
              step={1}
              value={Math.max(0, availableYears.indexOf(selectedYear))}
              onChange={e => setSelectedYear(availableYears[Number(e.target.value)])}
              aria-label={HISTORY_YEAR_LABEL}
              className="time-scrubber-range flex-1 min-w-0"
            />
            {/* The latest year shows once: while the chip is on it, the end label is left out (CIV-400, CIV-444). */}
            {selectedYear !== availableYears[availableYears.length - 1] && (
              <span className={CARD_NOTE}>{availableYears[availableYears.length - 1]}</span>
            )}
            <Pill as="span" selected>{selectedYear}</Pill>
        </div>
  );
}
