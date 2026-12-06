import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TOOLS } from './toolDefs';

// The ChatGPT round (CIV-4321) had the figures from the tools but left them out of its answers. Each line here is the
// tool text that now says what to give; a test per round fail keeps it from being trimmed away.
const desc = (name: string) => TOOLS.find(t => t.name === name)?.description ?? '';
const src = (file: string) => readFileSync(join(import.meta.dirname, file), 'utf8');

describe('tool text steers answers to what the tools return (CIV-4321 round)', () => {
  it('list_agencies is the call for "is X in Atlas?", brand names included (CIV-4324, #2219)', () => {
    expect(desc('list_agencies')).toMatch(/"is X in Atlas\?"/);
    expect(desc('list_agencies')).toMatch(/Never answer what Atlas covers from memory/);
  });
});
