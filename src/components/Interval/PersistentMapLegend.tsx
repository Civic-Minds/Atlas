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
 * ("≤10"); Infrequent keeps its word.
 */
export function PersistentMapLegend({ contextMetric = null }: { /** The population / income shading that is on, if any: its scale joins this card. */ contextMetric?: ContextMetric | null } = {}) {
  const tiers = useHeadwayTiers();
  return (
    <MapLegendCard label={MAP_LEGEND_LABEL}>
      <div className="space-y-1">
        <p className="text-xs text-[var(--text-muted)]"><span className="font-bold">{MAP_KEY_FREQUENCY}</span> {MAP_KEY_FREQUENCY_UNIT}</p>
        <div>
          <div className="flex h-2 overflow-hidden rounded-full">
            {tiers.map(tier => <span key={tier.label} aria-hidden="true" className="flex-1" style={{ background: tier.color }} />)}
          </div>
          <div className="mt-1 flex">
            {tiers.map(tier => <span key={tier.label} className="flex-1 text-center text-xs leading-tight text-[var(--text-primary)]">{Number.isFinite(tier.max) ? headwayTierNumber(tier.max) : tier.label}</span>)}
          </div>
        </div>
        {contextMetric && <div className="border-t border-[var(--border-primary)] mt-1.5 pt-1.5"><ContextKey metric={contextMetric} /></div>}
      </div>
    </MapLegendCard>
  );
}
