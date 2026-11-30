import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// #2023 (CIV-3516): an agency's displayArea is a metro area in TEXT.md's words, "Greater Toronto and Hamilton Area",
// never "&" (GO read "Greater Toronto & Hamilton Area" on its page and card).
const DIR = join(__dirname, '../../config/agencies');

describe('agency displayArea wording', () => {
  it('no agency config writes "&" in its displayArea', () => {
    const bad = readdirSync(DIR).filter(f => f.endsWith('.json')).flatMap(f => {
      const area = (JSON.parse(readFileSync(join(DIR, f), 'utf8')) as { displayArea?: unknown }).displayArea;
      return typeof area === 'string' && area.includes('&') ? [`${f}: ${area}`] : [];
    });
    expect(bad).toEqual([]);
  });
});
