import PageShell from '../components/ui/PageShell';
import { useHeadwayTiers } from '../hooks/useHeadwayTiers';
import { PAGE_NAMES } from '../../shared/pageNames';
import { LIVE_PRODUCT_COPY, STUDIO_PRODUCT_COPY } from '../../shared/noticeCopy';
import FeatureCard, { featureCardColours, FeatureCardText } from '../components/FeatureCard';
import RequestDemoCard from '../components/RequestDemoCard';
import { DataSourceSection, PageHero } from '../components/FeaturePageSections';

/**
 * CIV-4301: the product pages for Live and Studio (Ryan, 2026-12-05: "build product pages for Live and Studio now"),
 * each shown wherever its product shows and opened from the footer's Product column. Laid out like For Planners and For
 * Researchers from the same shared parts: the hero, feature cards in the frequency tints with alternating sides, "Where
 * the Data Comes From" and the shared Request a demo card. Live's words are LIVE_PRODUCT_COPY, approved by Ryan; Studio's
 * are STUDIO_PRODUCT_COPY, Editorial's on CIV-4304 (its demo line too), with the vehicle-count tool's heading PAGE_NAMES.studioVehicles,
 * "Fleet" (Editorial's pick, CIV-4287). No pictures until the pages have their own.
 */
const PRODUCTS = {
  live: { title: PAGE_NAMES.liveProduct, copy: LIVE_PRODUCT_COPY },
  studio: { title: PAGE_NAMES.studioProduct, copy: STUDIO_PRODUCT_COPY },
} as const;

export default function ProductPage({ product }: { product: keyof typeof PRODUCTS }) {
  const { title, copy } = PRODUCTS[product];
  const cards = Object.values(copy.cards);
  const tiers = useHeadwayTiers();
  const colours = featureCardColours(tiers, [...cards.map(() => false), false]);
  return (
    <PageShell variant="wide">
      <PageHero title={title} intro={copy.intro} />
      <div className="grid gap-5 py-16 sm:py-20">
        {cards.map((card, i) => (
          <FeatureCard key={card.title} title={card.title} color={colours[i]} picture={null} flip={i % 2 === 1}>
            <FeatureCardText {...card} />
          </FeatureCard>
        ))}
      </div>
      <DataSourceSection />
      <div className="pb-16 sm:pb-20">
        <RequestDemoCard color={colours[cards.length]} text={copy.demo} flip={cards.length % 2 === 1} />
      </div>
    </PageShell>
  );
}
