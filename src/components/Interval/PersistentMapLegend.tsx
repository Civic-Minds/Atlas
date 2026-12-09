import { MapLegendCard } from '../ui/MapLegendCard';
import { useHeadwayTiers } from '../../hooks/useHeadwayTiers';
import { MAP_KEY_FREQUENCY, MAP_KEY_FREQUENCY_UNIT, MAP_LEGEND_LABEL } from '../../../shared/noticeCopy';
import { headwayTierNumber } from '../../../shared/headwayText';
import { ContextKey } from './ContextLegend';
import type { ContextMetric } from '../../utils/contextLayer';

/**
 * The map's colour key. It reads the same palette as the map, so with colour-vision mode on it shows the friendly colours.
 * CIV-3980 (Ryan, 2026-12-04, picked 1: one colour bar): the heading "Frequency", then one bar with each step named under it.
 * The "Selected or in your filters" / "Other routes" rows ("Then remove those two things") and the on-demand coverage note
 * ("1", remove it; the About page keeps it) are gone.
 * CIV-4077 (Ryan, 2026-12-05): the heading reads "Frequency in minutes", "in minutes" not bold, and the steps are bare numbers
 * ("≤10"); Infrequent keeps its word. CIV-4686 (Ryan, 2026-12-08: "could it say Frequency in mins w the colours beside it instead
 * to make it a little shorter"): "Frequency (min)" sits left of the bar on its row, the numbers under the bar.
 */
export function PersistentMapLegend({ contextMetric = null }: { /** The population / income shading that is on, if any: its scale joins this card. */ contextMetric?: ContextMetric | null } = {}) {
  const tiers = useHeadwayTiers();
  return (
    // CIV-4909: the card takes its content's width (w-max), so it always wraps the bar and the numbers; MapLegendCard's
    // max-w still caps it at the screen.
    <MapLegendCard label={MAP_LEGEND_LABEL} className="w-max">
      <div className="space-y-1">
        {/* CIV-4908 (Ryan: "do u see the isue"): every step's colour and its number are placed in the same grid column
            (gridColumn i + 2), so each number is centred under its own colour, never left to auto-placement. Each column is
            at least as wide as its number, so the numbers never run together (Infrequent's column is the widest). */}
        <div data-legend-bar className="grid items-center gap-y-1" style={{ gridTemplateColumns: `auto repeat(${tiers.length}, minmax(max-content, 1fr))` }}>
          <p className="pr-2 text-xs whitespace-nowrap text-[var(--text-muted)]" style={{ gridColumn: 1, gridRow: 1 }}><span className="font-bold">{MAP_KEY_FREQUENCY}</span> {MAP_KEY_FREQUENCY_UNIT}</p>
          {tiers.map((tier, i) => <span key={tier.label} data-legend-step={i} aria-hidden="true" className={`h-2 ${i === 0 ? 'rounded-l-full' : ''} ${i === tiers.length - 1 ? 'rounded-r-full' : ''}`} style={{ background: tier.color, gridColumn: i + 2, gridRow: 1 }} />)}
          {tiers.map((tier, i) => <span key={`n-${tier.label}`} data-legend-number={i} className="px-1 text-center text-xs leading-tight whitespace-nowrap text-[var(--text-primary)]" style={{ gridColumn: i + 2, gridRow: 2 }}>{Number.isFinite(tier.max) ? headwayTierNumber(tier.max) : tier.label}</span>)}
        </div>
        {contextMetric && <div className="border-t border-[var(--border-primary)] mt-1.5 pt-1.5"><ContextKey metric={contextMetric} /></div>}
      </div>
    </MapLegendCard>
  );
}
