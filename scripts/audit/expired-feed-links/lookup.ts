import Anthropic from '@anthropic-ai/sdk';
import { todayUtcYmd } from '../../../shared/feedAvailability';
import { isKnownFeedUrl, parseFinderAnswer } from './agencies';
import { checkLink } from './linkCheck';
import { statsLine } from './usage';
import type { AgencyResult, AskModel, AskStats, FetchLike, FinderAgency, FinderAnswer } from './types';

/** One agency: ask the model, validate the answer, drop a link Atlas already uses, check the link. */
export async function findForAgency(
  agency: FinderAgency,
  askModel: AskModel,
  fetchImpl: FetchLike = fetch,
  today = todayUtcYmd(),
  log: (line: string) => void = () => undefined,
  signal?: AbortSignal,
): Promise<AgencyResult> {
  let answer: FinderAnswer | null;
  const used: { stats?: AskStats } = {};
  const logStats = () => { if (used.stats) log(statsLine(agency.slug, used.stats)); };
  try {
    answer = parseFinderAnswer(await askModel(agency, signal, stats => { used.stats = stats; }));
    logStats();
  } catch (error) {
    logStats();
    // Rate limits and API errors cost this agency its answer, never the whole run.
    const status = error instanceof Anthropic.APIError ? ` (HTTP ${error.status})` : '';
    log(`${agency.slug}: lookup failed${status}: ${error instanceof Error ? error.message.slice(0, 200) : String(error)}`);
    // A lookup that a spending cap stopped is "not fully checked", not an error.
    const cap = used.stats?.cap;
    return cap && !(error instanceof Anthropic.APIError) ? { kind: 'capped', cap } : { kind: 'error' };
  }
  if (!answer) {
    log(`${agency.slug}: the answer did not fit the expected shape`);
    return { kind: 'error' };
  }
  if (answer.outcome === 'nothing_found') {
    // With a cap reached, "nothing found" would claim more than the lookup did.
    const cap = used.stats?.cap;
    return cap ? { kind: 'capped', cap, checkedUrls: answer.checkedUrls } : { kind: 'nothing', checkedUrls: answer.checkedUrls };
  }
  if (answer.outcome === 'service_ended') return { kind: 'ended', sourcePageUrl: answer.sourcePageUrl };
  if (isKnownFeedUrl(answer.linkUrl, agency.knownFeedUrls)) {
    return { kind: 'nothing', reason: 'the search only turned up the link Atlas already uses', checkedUrls: [answer.sourcePageUrl] };
  }
  return {
    kind: 'link',
    linkUrl: answer.linkUrl,
    sourcePageUrl: answer.sourcePageUrl,
    check: await checkLink(answer.linkUrl, fetchImpl, today, { signal }),
  };
}
