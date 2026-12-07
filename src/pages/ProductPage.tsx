import PageShell from '../components/ui/PageShell';
import { useHeadwayTiers } from '../hooks/useHeadwayTiers';
import { PAGE_NAMES } from '../../shared/pageNames';
import { LIVE_PRODUCT_COPY } from '../../shared/noticeCopy';
import FeatureCard, { featureCardColours } from '../components/FeatureCard';
import RequestDemoCard from '../components/RequestDemoCard';
import { DataSourceSection, PageHero } from '../components/FeaturePageSections';

/**
 * CIV-4301: Live's product page (Ryan, 2026-12-05: product pages for Live and Studio, shown wherever the product shows),
 * opened from the footer's Product column. Laid out like For Planners and For Researchers from the same shared parts:
 * the hero, feature cards in the frequency tints with alternating sides, "Where the Data Comes From" and the shared
 * Request a demo card. Every word is in LIVE_PRODUCT_COPY, approved by Ryan. No pictures until the page has its own.
 * Studio's page joins once its vehicle-count tool has a name (CIV-4304).
 */
const cards = Object.values(LIVE_PRODUCT_COPY.cards);

export default function ProductPage() {
  const tiers = useHeadwayTiers();
  const colours = featureCardColours(tiers, [...cards.map(() => false), false]);
  return (
    <PageShell variant="wide">
      <PageHero title={PAGE_NAMES.liveProduct} intro={LIVE_PRODUCT_COPY.intro} />
      <div className="grid gap-5 py-16 sm:py-20">
        {cards.map((card, i) => (
          <FeatureCard key={card.title} title={card.title} color={colours[i]} picture={null} flip={i % 2 === 1}>
            <p>{card.text}</p>
          </FeatureCard>
        ))}
      </div>
      <DataSourceSection />
      <div className="pb-16 sm:pb-20">
        <RequestDemoCard color={colours[cards.length]} text={LIVE_PRODUCT_COPY.demo} flip={cards.length % 2 === 1} />
      </div>
    </PageShell>
  );
}
