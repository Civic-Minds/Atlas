import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { publishedJson, setPublishedFileSource } from '../publishedFiles';
import { agencyFileCache } from '../agencyFileCache';

// CIV-4013: atlas-live-read reads the published route, stops and trips files through its read-only R2 binding, and a failed
// read is logged, never dropped silently.
describe('published files', () => {
  afterEach(() => { setPublishedFileSource(null); vi.restoreAllMocks(); });

  it('reads through the bucket by the URL path when the Worker sets its binding, never fetching', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const keys: string[] = [];
    setPublishedFileSource(async key => { keys.push(key); return '{"t1":{"d":0,"h":"Union"}}'; });
    expect(await publishedJson('ttc', '-trips')).toEqual({ t1: { d: 0, h: 'Union' } });
    expect(keys).toEqual(['atlas/ttc-trips.json']);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('names the file when the bucket has none', async () => {
    setPublishedFileSource(async () => null);
    await expect(publishedJson('ttc', '-stops')).rejects.toThrow('atlas/ttc-stops.json: not in the data bucket');
  });

  it('names the file and the status when the public URL refuses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('challenge', { status: 403 }));
    await expect(publishedJson('ttc', '')).rejects.toThrow('atlas/ttc.json: HTTP 403');
  });

  it('logs a failed read with the agency and why', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const get = agencyFileCache(async () => { throw new Error('atlas/ttc-trips.json: HTTP 403'); }, () => new Map());
    expect(await get('ttc', 0)).toEqual(new Map());
    expect(err).toHaveBeenCalledWith(expect.stringContaining('ttc: published file read failed'));
    expect(err).toHaveBeenCalledWith(expect.stringContaining('atlas/ttc-trips.json: HTTP 403'));
  });

  it('atlas-live-read binds the public data bucket and only ever reads it', () => {
    expect(readFileSync('workers/atlas-live-read/wrangler.jsonc', 'utf8')).toMatch(/"binding": "ATLAS_DATA", "bucket_name": "atlas"/);
    const src = readFileSync('workers/atlas-live-read/src/index.ts', 'utf8') + readFileSync('local-api/publishedFiles.ts', 'utf8');
    expect(src).not.toMatch(/ATLAS_DATA[^\n]*\.(put|delete|createMultipartUpload)\(|(boundData|data)\.(put|delete|createMultipartUpload)\(/);
  });
});
