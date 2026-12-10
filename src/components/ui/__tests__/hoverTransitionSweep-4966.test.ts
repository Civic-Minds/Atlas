import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// CIV-4966 (follow-up to CIV-4920, Ryan: "The hover on here is not smmooth at all too"): every transition in src/ takes its
// timing from the shared tokens in src/styles.ts. A hover uses HOVER_TRANSITION; anything else names TRANSITION_FAST,
// TRANSITION_BASE or TRANSITION_SLOW. A bare transition-colors or transition-all (Tailwind's default timing) fails here.
const BARE = /transition-(colors|all)(?!\s*\$\{TRANSITION_(FAST|BASE|SLOW)\})/;

describe('no bare transition-colors or transition-all outside the shared styles (CIV-4966)', () => {
  const files = execSync('git ls-files "src/*.ts" "src/*.tsx"', { encoding: 'utf8' }).split('\n')
    .filter(f => f && !f.includes('__tests__') && f !== 'src/styles.ts');
  it('finds the source files', () => expect(files.length).toBeGreaterThan(100));
  it('every transition-colors / transition-all names a shared timing token', () => {
    const bare = files.flatMap(f => readFileSync(f, 'utf8').split('\n').flatMap((line, i) => BARE.test(line) ? [`${f}:${i + 1}`] : []));
    expect(bare).toEqual([]);
  });
});
