import PageShell from '../components/ui/PageShell';
import ArrowLink from '../components/ui/ArrowLink';
import { useHeadwayTiers } from '../hooks/useHeadwayTiers';
import { PAGE_NAMES } from '../../shared/pageNames';
import { AI_ASSISTANT_COPY, LIVE_PRODUCT_COPY, mcpProductCopy, STUDIO_PRODUCT_COPY, type FeatureCardCopy } from '../../shared/noticeCopy';
import { FEATURES, FEATURE_ROUTES } from '../../shared/rules/flags';
import { coverageAgenciesText } from '../../shared/rules/coverage';
import { redistributionExcludedSlugs } from '../../shared/rules/redistribution';
import { countOf } from '../../shared/overflowText';
import { appsForStudioPage } from '../../shared/mcpTestTally';
import FeatureCard, { featureCardColours, FeatureCardText } from '../components/FeatureCard';
import RequestDemoCard from '../components/RequestDemoCard';
import { DataSourceSection, PageHero } from '../components/FeaturePageSections';

/**
 * CIV-4301: the product pages for Live and Studio (Ryan, 2026-12-05: "build product pages for Live and Studio now"),
 * each shown wherever its product shows and opened from the footer's Product column. Laid out like For Planners and For
 * Researchers from the same shared parts: the hero, feature cards in the frequency tints with alternating sides, "Where
 * the Data Comes From" and the shared Request a demo card. Live's words are LIVE_PRODUCT_COPY, approved by Ryan; Studio's
 * are STUDIO_PRODUCT_COPY, Editorial's on CIV-4304 (its demo line too), with the vehicle-count tool's heading PAGE_NAMES.studioVehicles,
 * "Fleet" (Editorial's pick, CIV-4287). CIV-4543: the hosted MCP's page is the third, in AI_ASSISTANT_COPY's words
 * (mcpProductCopy); its coverage counts and tested apps come from their shared sources. No pictures until the pages have
 * their own.
 */
type ProductCopy = { intro: string; cards: readonly FeatureCardCopy[]; demo: string };

/** CIV-4220, CIV-4287: an AI app is named only once it qualifies (appsForStudioPage); with none, the card stays off. */
function mcpCopy(): ProductCopy {
  const coverage = AI_ASSISTANT_COPY.coverage(coverageAgenciesText(), countOf(redistributionExcludedSlugs().length, 'agency', 'agencies'));
  const testedApps = appsForStudioPage();
  const tested = testedApps.length ? AI_ASSISTANT_COPY.tested(testedApps.map(a => ({ app: a.app, questions: countOf(a.questions, 'question') }))) : null;
  return mcpProductCopy(coverage, tested);
}

const PRODUCTS = {
  live: { title: PAGE_NAMES.liveProduct, copy: (): ProductCopy => ({ ...LIVE_PRODUCT_COPY, cards: Object.values(LIVE_PRODUCT_COPY.cards) }) },
  studio: { title: PAGE_NAMES.studioProduct, copy: (): ProductCopy => ({ ...STUDIO_PRODUCT_COPY, cards: Object.values(STUDIO_PRODUCT_COPY.cards) }) },
  mcp: { title: PAGE_NAMES.aiAssistant, copy: mcpCopy },
} as const;

/** CIV-4543 (Editorial): Studio's AI card links to the MCP's page, where that page shows (FEATURES.aiAssistant). */
const cardLink = (card: FeatureCardCopy) =>
  FEATURES.aiAssistant && card === STUDIO_PRODUCT_COPY.cards.ai ? FEATURE_ROUTES.mcpProduct : null;

export default function ProductPage({ product }: { product: keyof typeof PRODUCTS }) {
  const { title, copy: getCopy } = PRODUCTS[product];
  const copy = getCopy();
  const tiers = useHeadwayTiers();
  const colours = featureCardColours(tiers, [...copy.cards.map(() => false), false]);
  return (
    <PageShell variant="wide">
      <PageHero title={title} intro={copy.intro} />
      <div className="grid gap-5 py-16 sm:py-20">
        {copy.cards.map((card, i) => {
          const href = cardLink(card);
          return (
            <FeatureCard key={card.title} title={card.title} color={colours[i]} picture={null} flip={i % 2 === 1}>
              <FeatureCardText {...card} />
              {href && <ArrowLink href={href}>{AI_ASSISTANT_COPY.aboutCard.link}</ArrowLink>}
            </FeatureCard>
          );
        })}
      </div>
      <DataSourceSection />
      <div className="pb-16 sm:pb-20">
        <RequestDemoCard color={colours[copy.cards.length]} text={copy.demo} flip={copy.cards.length % 2 === 1} />
      </div>
    </PageShell>
  );
}
