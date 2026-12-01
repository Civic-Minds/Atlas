import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script, no types
import { recorderSources, RECORDER_ENTRY } from '../live/recorder-sources.mjs';

// CIV-3658: the daily deploy reports commits that change the files the Live recorder bundles since its last deploy.
describe('recorder-sources lists what the Live recorder bundles', () => {
  const files: string[] = recorderSources();
  it('starts from the Worker and follows its shared Live imports', () => {
    expect(files).toContain(RECORDER_ENTRY);
    expect(files).toContain('workers/gtfs-rt-archiver/src/v2.ts');
    expect(files).toContain('shared/liveJoin.ts');
    expect(files).toContain('shared/livePollingConfig.ts');
  });
  it('leaves out tests and anything outside the repo', () => {
    expect(files.some(f => /\.test\.|node_modules|^\.\./.test(f))).toBe(false);
  });
});
