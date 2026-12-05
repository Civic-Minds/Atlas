import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { countOf } from '../../../../shared/overflowText';
import { searchGroupHeadLabel } from '../../../../shared/noticeCopy';

// The stops heading is built in sidebar/useSearchDisplay.ts, the agencies and routes headings in SidebarControls.tsx.
const source = readFileSync(resolve(import.meta.dirname, '../SidebarControls.tsx'), 'utf8')
  + readFileSync(resolve(import.meta.dirname, '../sidebar/useSearchDisplay.ts'), 'utf8');
const copyDir = resolve(import.meta.dirname, '../../../../shared/noticeCopy');
const copy = [`${copyDir}.ts`, ...readdirSync(copyDir).map(f => resolve(copyDir, f))].map(f => readFileSync(f, 'utf8')).join('\n');

describe('search result headings count with countOf', () => {
  it('reads "1 match", not "1 matches"', () => {
    expect(countOf(1, 'match', 'matches')).toBe('1 match');
    expect(countOf(2, 'match', 'matches')).toBe('2 matches');
    expect(searchGroupHeadLabel('agencies', 1)).toBe('Agencies · 1 match');
  });

  // CIV-3874: the headings come from one helper (searchGroupHeadLabel), which counts through countOf.
  it('builds the Agencies, Routes and Stops headings through countOf', () => {
    expect(copy).toMatch(/export function searchGroupHeadLabel[\s\S]*?countOf\(total, 'match', 'matches'\)/);
    for (const group of ['agencies', 'routes', 'stops']) expect(source).toContain(`searchGroupHeadLabel('${group}'`);
    expect(source).not.toMatch(/matches['`]/);
    expect(source).not.toMatch(/totalMatches\} matches/);
  });
});
