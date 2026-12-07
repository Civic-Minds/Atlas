import PageShell from '../components/ui/PageShell';
import { useHeadwayTiers } from '../hooks/useHeadwayTiers';
import { PAGE_NAMES } from '../../shared/pageNames';
import { AI_ASSISTANT_COPY, type FeatureCardCopy } from '../../shared/noticeCopy';
import { coverageAgenciesText } from '../../shared/rules/coverage';
import { redistributionExcludedSlugs } from '../../shared/rules/redistribution';
import { countOf } from '../../shared/overflowText';
import { appsForStudioPage } from '../../shared/mcpTestTally';
import FeatureCard, { featureCardColours } from '../components/FeatureCard';
import RequestDemoCard from '../components/RequestDemoCard';
import { PageHero } from '../components/FeaturePageSections';

/**
 * "Atlas Studio for AI Assistants" (CIV-3254; Ryan, 2026-11-28, picked 1): the feature page for the hosted MCP, built now
 * and hidden like For Planners (FEATURES.aiAssistant, the same switch as its About card), public the day the tool opens
 * to the public. Laid out like For Planners from the shared parts: the hero, feature cards in the frequency tints, and
 * the shared Request a demo card as the one ask. Every word is in AI_ASSISTANT_COPY, proposed and waiting on Ryan's OK.
 */
const { cards } = AI_ASSISTANT_COPY;

/** A card's text with its `emphasis` word in italics (CIV-4287: Ryan's own card text italicises "existing"). */
function CardText({ text, emphasis }: FeatureCardCopy) {
  const at = emphasis ? text.indexOf(emphasis) : -1;
  if (!emphasis || at < 0) return <p>{text}</p>;
  return <p>{text.slice(0, at)}<em>{emphasis}</em>{text.slice(at + emphasis.length)}</p>;
}

export default function AiAssistantPage() {
  const tiers = useHeadwayTiers();
  const coverage = AI_ASSISTANT_COPY.coverage(coverageAgenciesText(), countOf(redistributionExcludedSlugs().length, 'agency', 'agencies'));
  // CIV-4220: the AI apps tested, named as the tally names them, from the CIV-4221 tally. CIV-4287: an app is named only
  // once it qualifies (appsForStudioPage: 300 graded, 9 in 10 right); with none, the card stays off.
  const testedApps = appsForStudioPage();
  const tested = testedApps.length ? AI_ASSISTANT_COPY.tested(testedApps.map(a => ({ app: a.app, questions: countOf(a.questions, 'question') }))) : null;
  const [cAsk, cExample, cCovers, cCoverage, cTested, cHosted, cPrivacy, cAccess] = featureCardColours(tiers, [false, false, false, false, false, false, false, false]);
  return (
    <PageShell variant="wide">
      {/* No picture until the page has its own (a placeholder was not asked for). */}
      <PageHero title={PAGE_NAMES.aiAssistant} intro={AI_ASSISTANT_COPY.intro} />
      <div className="grid gap-5 py-16 sm:py-20">
        <FeatureCard title={cards.ask.title} color={cAsk} picture={null}><p>{cards.ask.text}</p></FeatureCard>
        <FeatureCard title={cards.example.title} color={cExample} picture={null} flip><p>{cards.example.text}</p></FeatureCard>
        <FeatureCard title={cards.covers.title} color={cCovers} picture={null}><p>{cards.covers.text}</p></FeatureCard>
        <FeatureCard title={coverage.title} color={cCoverage} picture={null} flip><p>{coverage.text}</p></FeatureCard>
        {tested && <FeatureCard title={tested.title} color={cTested} picture={null}><p>{tested.text}</p></FeatureCard>}
        <FeatureCard title={cards.hosted.title} color={cHosted} picture={null} flip><CardText {...cards.hosted} /></FeatureCard>
        <FeatureCard title={cards.privacy.title} color={cPrivacy} picture={null}><p>{cards.privacy.text}</p></FeatureCard>
      </div>
      <div className="pb-16 sm:pb-20">
        <RequestDemoCard color={cAccess} text={AI_ASSISTANT_COPY.access} />
      </div>
    </PageShell>
  );
}
