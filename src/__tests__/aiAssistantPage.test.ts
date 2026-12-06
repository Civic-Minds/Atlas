import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// CIV-3254 (Ryan, 2026-11-28, picked 1: "keep the card the same visibility as the feature"): the AI assistant page and
// its About card share ONE switch, FEATURES.aiAssistant, and their words come only from AI_ASSISTANT_COPY.
const src = (f: string) => readFileSync(join(import.meta.dirname, '..', f), 'utf8');

describe('the AI assistant page and its About card (CIV-3254)', () => {
  it('the route and the About card read the same one switch', () => {
    expect(src('main.tsx')).toMatch(/FEATURES\.aiAssistant && <Route path=\{FEATURE_ROUTES\.studioAi\}/);
    expect(src('pages/AboutPage.tsx')).toMatch(/FEATURES\.aiAssistant && <section/);
    expect(src('../shared/rules/flags.ts')).toMatch(/aiAssistant: AI_ASSISTANT_ENABLED/);
  });

  it('is hidden in the public build (dev server only, like For Planners)', () => {
    expect(src('../shared/rules/flags.ts')).toMatch(/export const AI_ASSISTANT_ENABLED = typeof import\.meta !== 'undefined' && !!import\.meta\.env && !!import\.meta\.env\.DEV;/);
  });

  it('types no words of its own: every line comes from AI_ASSISTANT_COPY', () => {
    const page = src('pages/AiAssistantPage.tsx').replace(/\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\}/g, '');
    expect(page).not.toMatch(/>\s*[A-Za-z][^<{]*</);
    expect(page).not.toMatch(/(?:title|text|intro)="[^"]+"/);
  });
});

// CIV-4220: the tested-AIs card names the app the questions were asked in (the tally's own name, e.g. Claude Code), read
// from MCP_TEST_TALLY, never renamed or typed on the page.
describe('the AI assistant page tested-AIs card (CIV-4220)', () => {
  it('takes each app name straight from the test tally', () => {
    const page = src('pages/AiAssistantPage.tsx');
    expect(page).toMatch(/MCP_TEST_TALLY\.apps\.map\(a => \(\{ app: a\.app,/);
    expect(page).not.toMatch(/'Claude Code'|'Claude'|'Gemini'|'Codex'/);
  });
});
