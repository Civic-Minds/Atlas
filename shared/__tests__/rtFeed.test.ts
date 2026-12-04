import { describe, expect, it } from 'vitest';
import { DEFAULT_API_KEY_PARAM, FEED_TIMEOUT_MS, withFeedKey } from '../rtFeed';
import { FEED_TIMEOUT_MS as ARCHIVER_TIMEOUT } from '../../workers/gtfs-rt-archiver/src/fetchFeed';
import { liveRecorderFeed } from '../liveRecorderFeeds';
import { LIVE_POLLING_ROUTES } from '../livePollingConfig';

// CIV-4000: one key rule and one time limit for every live-feed read.
describe('rtFeed', () => {
  it('puts a key in the URL under "apikey" unless the config names another parameter, or in an apikey header', () => {
    expect(DEFAULT_API_KEY_PARAM).toBe('apikey');
    expect(withFeedKey('https://x/feed', { apiKeyParam: 'k 1' }).url).toBe('https://x/feed?apikey=k%201');
    expect(withFeedKey('https://x/feed?a=1', { apiKeyParam: 'k', apiKeyParamName: 'key' }).url).toBe('https://x/feed?a=1&key=k');
    expect(withFeedKey('https://x/feed', { apiKeyHeader: 'h' }, { 'User-Agent': 'u' })).toEqual({ url: 'https://x/feed', headers: { 'User-Agent': 'u', apikey: 'h' } });
    expect(withFeedKey('https://x/feed', {})).toEqual({ url: 'https://x/feed', headers: {} });
  });

  it('the archiver reads the same time limit', () => {
    expect(ARCHIVER_TIMEOUT).toBe(FEED_TIMEOUT_MS);
  });

  it("the recorder's feed list names the same default key parameter", () => {
    const keyed = LIVE_POLLING_ROUTES.find(r => r.apiKeyParamEnvVar && !r.apiKeyParamName);
    if (!keyed) return;
    const feed = liveRecorderFeed(keyed.slug);
    if (feed?.apiKey && 'param' in feed.apiKey) expect(feed.apiKey.param).toBe(DEFAULT_API_KEY_PARAM);
  });
});
