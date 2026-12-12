import { useEffect, useRef, useState } from 'react';
import Card, { CARD_TITLE } from '../components/ui/Card';
import ResearchTile from '../components/ResearchTile';
import { Clock, MapPin, Repeat } from 'lucide-react';
import { FEATURE_ROUTES, FEATURES } from '../../shared/config';
import { ATLAS_MODE } from '../../shared/rules/flags';
import { HOME_PATH } from '../../shared/rules/paths';
import { PAGE_NAMES } from '../../shared/pageNames';
import PageShell from '../components/ui/PageShell';
import ArrowLink from '../components/ui/ArrowLink';
import AppLink from '../components/ui/AppLink';
import { PageHero } from '../components/FeaturePageSections';
import { newestResearch } from '../data/research';
import { useHeadwayTiers } from '../hooks/useHeadwayTiers';
import { DOCS_PATH } from '../../shared/pagePaths';
import { aboutProductsHeading, ATLAS_MAP_ONE_LINE, MAP_LINK, PRODUCT_SUBHEADINGS, ABOUT_CLOSER_HEADING, ABOUT_HEADLINE, ABOUT_QUESTIONS, ABOUT_RESEARCH_HEADING, AI_ASSISTANT_COPY, ATLAS_INTRO_TEXT, ATLAS_MAP_SUMMARY, READ_HOW_ATLAS_WORKS, EXPLORE_RESEARCH_LABEL, WHAT_ATLAS_SHOWS_LABEL } from '../../shared/noticeCopy';
import FeatureCard, { featureCardAsset } from '../components/FeatureCard';

/** "Explore our research" (Ryan) shows the newest research, so a new page appears here without editing this one (CIV-1205). */
const KEEP_LOOKING_COUNT = 3;

/** The stories sit slightly tilted, like stickers (CIV-1206 D); each straightens on hover or keyboard focus. */
const STORY_TILT = [-1.5, 1, -0.75];
/** Which frequency colour each of Where / When / How often takes (CIV-1789): the first, third and fourth tiers. */
const QUESTION_TIERS = [0, 2, 3];

/** Where / When / How often, each on a pale tint of one frequency colour with its icon in that colour (CIV-1206 D). Words: ABOUT_QUESTIONS. */
const QUESTION_ICONS = [MapPin, Clock, Repeat];
const QUESTIONS = ABOUT_QUESTIONS.map((q, i) => ({ ...q, Icon: QUESTION_ICONS[i] }));

/**
 * CIV-5108 (Ryan: "thought we were gonna put some product/feature cards above the xplore our reserach", and of the Where /
 * When / How often cards: "This here is weak ngl"): what Atlas is, as one card per product with a real picture of it and a
 * link, in place of those cards; and the hero's picture as a short loop of the map zooming out (Ryan: "like the vid we took for
 * linkedin"). A dev-only trial on ?productCards until Ryan picks it; words from Editorial (CIV-4304). ?productCards=small
 * shows them at today's card size with a small picture (Ryan: "I was thinking maybe normal size cards but idk u tell me
 * should we see how both look firs"), so either can ship.
 */
const productCardsTrial = (): 'full' | 'small' | null => {
  if (ATLAS_MODE !== 'dev' || typeof location === 'undefined') return null;
  // A dev-only trial switch, not a map link key (urlSchema), so it is read here and never written.
  const params = new URLSearchParams(location.search);
  const value = params.has('productCards') ? params.get('productCards') : null;
  return value === null ? null : value === 'small' ? 'small' : 'full';
};

/**
 * CIV-5109: the hero clip on the same switch. Ryan of the zoom-out: "No tth ebiggest fan idk should we be more creative";
 * ?heroClip=day plays Marketing's "A day in 7 seconds" (one city's colours stepping through the day's periods) instead.
 */
const HERO_CLIPS = { zoom: '/assets/about/atlas-zoom-out', day: '/assets/about/atlas-day' } as const;
const heroClipTrial = (): string => {
  const params = new URLSearchParams(location.search);
  return params.get('heroClip') === 'day' ? HERO_CLIPS.day : HERO_CLIPS.zoom;
};

/** The product cards, each shown where its product is (FEATURES), with a real screenshot of it (CIV-5116). */
const PRODUCT_CARDS = [
  { show: true, title: PAGE_NAMES.map, line: ATLAS_MAP_ONE_LINE, link: MAP_LINK, href: HOME_PATH, picture: '/assets/cards/map-route' },
  { show: FEATURES.live, title: PAGE_NAMES.liveProduct, line: PRODUCT_SUBHEADINGS.live, link: `See ${PAGE_NAMES.liveProduct}`, href: FEATURE_ROUTES.liveProduct, picture: '/assets/cards/live' },
  { show: FEATURES.studio, title: PAGE_NAMES.studioProduct, line: PRODUCT_SUBHEADINGS.studio, link: `See ${PAGE_NAMES.studioProduct}`, href: FEATURE_ROUTES.studioProduct, picture: '/assets/cards/studio' },
  { show: FEATURES.aiAssistant, title: PAGE_NAMES.aiAssistant, line: PRODUCT_SUBHEADINGS.mcp, link: `See ${PAGE_NAMES.aiAssistant}`, href: FEATURE_ROUTES.mcpProduct, picture: `${featureCardAsset('card-mcp-ask')}-desktop` },
];

/** One row on a wide screen, however many products are shown. */
const PRODUCT_COLUMNS: Record<number, string> = { 1: 'sm:grid-cols-1', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

/** True while the box is wider inside than out: only then is the story row a scroller worth a keyboard stop. */
function useOverflows<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Wider screens show the row unscrolled (overflow visible), where the tilted tiles' corners alone would count as overflow.
    const check = () => setOverflows(getComputedStyle(el).overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1);
    check();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, overflows };
}

export default function AboutPage() {
  const tiers = useHeadwayTiers();
  const stories = useOverflows<HTMLDivElement>();
  const productCards = productCardsTrial();
  const products = PRODUCT_CARDS.filter(c => c.show);
  return (
    <PageShell variant="wide">

        {/* The headline beside a picture of the map (CIV-1206 D, Ryan: "a picture of the Atlas map beside the headline"):
            Toronto's routes in their frequency colours, without the base map's street names. */}
        <PageHero
          title={ABOUT_HEADLINE}
          intro={ATLAS_MAP_SUMMARY}
          picture={productCards ? heroClipTrial() : '/assets/about/atlas-routes-toronto'}
          clip={productCards !== null}
          actions={FEATURES.researchApps && <AppLink to={FEATURE_ROUTES.research} className="inline-flex h-11 items-center rounded-full border border-[var(--border-primary)] px-5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-btn-hover)]">{EXPLORE_RESEARCH_LABEL}</AppLink>}
        />

        {productCards ? <section className="py-16 sm:py-20" aria-labelledby="products-heading">
          <h2 id="products-heading" className="max-w-2xl text-balance text-3xl font-black tracking-tight sm:text-4xl">{aboutProductsHeading(products.length)}</h2>
          <div className={`mt-10 grid gap-5 sm:grid-cols-2 ${PRODUCT_COLUMNS[products.length] ?? ''}`}>
            {products.map(({ title, line, link, href, picture }, i) => (
              <Card key={title} tone={{ tint: tiers[i % tiers.length].color }} padding="regular" picture={picture} pictureSize={productCards} className="flex flex-col">
                <h3 className={CARD_TITLE}>{title}</h3>
                <p className="mt-2 flex-1 text-base leading-7 text-[var(--text-secondary)]">{line}</p>
                <div className="mt-4"><ArrowLink href={href}>{link}</ArrowLink></div>
              </Card>
            ))}
          </div>
        </section> : <section className="py-16 sm:py-20" aria-label={WHAT_ATLAS_SHOWS_LABEL}>
          <h2 id="questions-heading" className="max-w-2xl text-balance text-3xl font-black tracking-tight sm:text-4xl">Understand the network beyond the route map.</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {QUESTIONS.map(({ title, body, Icon }, i) => {
              // CIV-1789 (Ryan's pick): three frequency colours in order, as on the planners cards.
              const color = tiers[QUESTION_TIERS[i]].color;
              return (
                <Card key={title} tone={{ tint: color }} padding="regular">
                  <Icon className="h-9 w-9" strokeWidth={2.25} style={{ color }} aria-hidden="true" />
                  <h3 className={`mt-4 ${CARD_TITLE}`}>{title}</h3>
                  <p className="mt-2 text-base leading-7 text-[var(--text-secondary)]">{body}</p>
                </Card>
              );
            })}
          </div>
        </section>}

        {/* Ryan (2026-12-10, picked 1): "explore our research should be below a couple feature cards": the research row sits
            below the three feature cards, above the MCP card; the hero's "Explore our research" button stays. */}
        {FEATURES.researchApps && <section className="pb-16 sm:pb-20">
          <h2 id="research-heading" className="text-3xl font-black tracking-tight sm:text-4xl">{ABOUT_RESEARCH_HEADING}</h2>
          {/* Phones: one row to swipe, the next story peeking at the edge and each snapping into place (Ryan: "a carousel").
              While it scrolls it is a keyboard stop, so the arrow keys move it; wider screens show the stories three across.
              The row, not the section, is the landmark named by the heading, so it is announced once. */}
          <div
            ref={stories.ref}
            role="region"
            aria-labelledby="research-heading"
            tabIndex={stories.overflows ? 0 : undefined}
            className="-mx-6 mt-10 flex snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto px-6 py-3 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-[var(--accent)] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-8 sm:overflow-visible sm:px-0 sm:py-0"
          >
            {newestResearch(KEEP_LOOKING_COUNT).map((entry, i) => (
              <div key={entry.href} className="flex w-[80%] shrink-0 snap-start sm:w-auto">
                <ResearchTile entry={entry} tilt={STORY_TILT[i % STORY_TILT.length]} />
              </div>
            ))}
          </div>
        </section>}

        {/* CIV-3254 (Ryan, 2026-11-28: "keep the card the same visibility as the feature"): the AI assistant card shows only
            where its page does, on the one switch FEATURES.aiAssistant. */}
        {!productCards && FEATURES.aiAssistant && <section className="pb-16 sm:pb-20">
          <FeatureCard title={AI_ASSISTANT_COPY.aboutCard.title} color={tiers[1].color} picture={null}>
            <p>{AI_ASSISTANT_COPY.aboutCard.text}</p>
            <ArrowLink href={FEATURE_ROUTES.mcpProduct}>{AI_ASSISTANT_COPY.aboutCard.link}</ArrowLink>
          </FeatureCard>
        </section>}

        <section className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <h2 className="max-w-xs text-2xl font-black tracking-tight">{ABOUT_CLOSER_HEADING}</h2>
          <div className="space-y-5 text-base leading-7 text-[var(--text-muted)]">
            <p>{ATLAS_INTRO_TEXT}</p>
            <ArrowLink href={DOCS_PATH}>{READ_HOW_ATLAS_WORKS}</ArrowLink>
          </div>
        </section>

    </PageShell>
  );
}
