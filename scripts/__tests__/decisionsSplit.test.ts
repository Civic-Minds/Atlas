/**
 * CIV-3790 split DECISIONS.md into an index plus docs/product/decisions/ (monthly logs and one rules file per topic).
 * A commit from a stale tree (e0a681e41, CIV-3783) deleted the folder and put the old 1,366-line file back. This fails
 * if the folder goes missing or the index grows back into the whole log.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DIR = 'docs/product/decisions';
const INDEX = 'docs/product/DECISIONS.md';
/** The index lists topics and months; well over this means the log came back into it. */
const INDEX_MAX_LINES = 200;

describe('DECISIONS stays split (CIV-3790)', () => {
  it('keeps the decisions folder with its monthly logs and topic rules', () => {
    expect(existsSync(DIR)).toBe(true);
    const files = readdirSync(DIR);
    expect(files.filter(f => /^\d{4}-\d{2}\.md$/.test(f)).length).toBeGreaterThan(0);
    expect(files.filter(f => /^rules-.+\.md$/.test(f)).length).toBeGreaterThan(0);
  });

  it(`keeps DECISIONS.md an index, under ${INDEX_MAX_LINES} lines, with no decision log in it`, () => {
    const text = readFileSync(INDEX, 'utf8');
    expect(text.split('\n').length).toBeLessThan(INDEX_MAX_LINES);
    expect(text).not.toMatch(/^## Decision log/m);
  });

  it('links every rules file it names to a file that exists', () => {
    const text = readFileSync(INDEX, 'utf8');
    const linked = [...text.matchAll(/\]\((decisions\/[^)#]+\.md)/g)].map(m => m[1]);
    expect(linked.length).toBeGreaterThan(0);
    for (const path of linked) expect(existsSync(`docs/product/${path}`), path).toBe(true);
  });
});
