/**
 * CIV-4412: `npm run -s find-rule -- "<words>"` from any Atlas worktree. Prints up to 8 places where the rule, shared
 * value or past answer lives, each as file:line (or issue / item ID) and its words. `--limit N` for more;
 * `--refresh` re-copies the GitHub issue titles (gh, read-only) into ~/.cache/atlas-find-rule.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { FIND_RULE_CACHE, hitLine, loadChunks, search } from './findRule';

const args = process.argv.slice(2);
const repo = resolve(import.meta.dirname, '../..');

if (args.includes('--refresh')) {
  mkdirSync(FIND_RULE_CACHE, { recursive: true });
  const raw = execFileSync('gh', ['issue', 'list', '--repo', 'Civic-Minds/Atlas', '--state', 'all', '--limit', '3000', '--json', 'number,title,state'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(join(FIND_RULE_CACHE, 'github-issues.json'), raw);
  console.log(`Copied ${JSON.parse(raw).length} issue titles to ${FIND_RULE_CACHE}.`);
  process.exit(0);
}

const li = args.indexOf('--limit');
const limit = li >= 0 ? Math.max(1, Number(args[li + 1]) || 8) : 8;
const query = args.filter((a, i) => !a.startsWith('--') && (li < 0 || i !== li + 1)).join(' ').trim();
if (!query) { console.log('Usage: npm run -s find-rule -- "<words>" [--limit N] | --refresh'); process.exit(1); }

const hits = search(loadChunks(repo), query, limit);
if (!hits.length) console.log(`Nothing found for "${query}". Try fewer or other words; if it isn't written down, ask (and log the answer).`);
for (const h of hits) console.log(hitLine(h));
