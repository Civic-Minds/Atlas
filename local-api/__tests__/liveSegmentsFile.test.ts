import { describe, expect, it } from 'vitest';
import { listedSegmentsFile } from '../liveSegmentsFile';

/** CIV-3188: the build names files by route_id; the map and Studio ask by the route number riders know. */
const names = new Map([
  ['601', { shortName: 'blue', displayName: 'Viva Blue' }],
  ['60102', { shortName: 'blue', displayName: 'Viva Blue' }],
  ['98', { shortName: '98', displayName: 'Yonge' }],
  ['004', { shortName: '4', displayName: 'Lewis Farms' }],
]);
const filesOf = (contents: Record<string, string>) => ({
  list: async () => Object.keys(contents),
  read: async (n: string) => contents[n] ?? null,
});

describe('which analysis file answers a route (CIV-3188)', () => {
  it('finds a route by its number through its route_id', async () => {
    const files = filesOf({ 'edmonton-004-segments.json': '{"observations":40}' });
    expect(await listedSegmentsFile(files, 'edmonton', '4', async () => names)).toBe('edmonton-004-segments.json');
  });
  it('keeps an exact name first (Studio asks Hamilton by route_id)', async () => {
    const files = filesOf({ 'hamilton-5780-segments.json': '{}' });
    expect(await listedSegmentsFile(files, 'Hamilton', '5780', async () => new Map())).toBe('hamilton-5780-segments.json');
  });
  it('picks the file with the most observations where one number has several route_ids', async () => {
    const files = filesOf({ 'yrt-601-segments.json': '{"observations":900}', 'yrt-60102-segments.json': '{"observations":12}' });
    expect(await listedSegmentsFile(files, 'yrt', 'blue', async () => names)).toBe('yrt-601-segments.json');
    expect(await listedSegmentsFile(files, 'yrt', 'BLUE', async () => names)).toBe('yrt-601-segments.json');
  });
  it('answers nothing for a route with no file, and never echoes the request', async () => {
    const files = filesOf({ 'yrt-601-segments.json': '{}' });
    expect(await listedSegmentsFile(files, 'yrt', '98', async () => names)).toBeNull();
    expect(await listedSegmentsFile(files, 'yrt', '../x', async () => names)).toBeNull();
  });
});
