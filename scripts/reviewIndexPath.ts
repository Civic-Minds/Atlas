/**
 * CIV-3882: review pages on the 5182 dev server live at public/_review/<name>/index.html. A link to the folder
 * (/_review/<name>/ or /_review/<name>) fell through to the app and showed Atlas's 404 page. Dev-only: the Vite
 * config's review-index middleware uses this to redirect /_review/<name> to /_review/<name>/ (so the page's relative
 * image links resolve) and to serve index.html for /_review/<name>/.
 */
export type ReviewIndexAction = { redirect: string } | { rewrite: string } | null;

export function reviewIndexAction(url: string, hasIndex: (name: string) => boolean): ReviewIndexAction {
  const [path, query] = url.split(/\?(.*)/s);
  const m = /^\/_review\/([\w.-]+)(\/?)$/.exec(path);
  if (!m || m[1].startsWith('.') || !hasIndex(m[1])) return null;
  const suffix = query ? `?${query}` : '';
  return m[2] ? { rewrite: `/_review/${m[1]}/index.html${suffix}` } : { redirect: `/_review/${m[1]}/${suffix}` };
}

/**
 * CIV-4723: review pages now live in one shared folder (Atlas-worktrees/_review, linked as public/_review in each
 * checkout). Vite's public-file list doesn't see pages added through that link after the server starts, so the
 * middleware serves /_review/ files from the folder itself. Returns the file's path inside `dir`, or null for anything
 * outside it, a dot-file or a URL that isn't under /_review/.
 */
export function reviewFilePath(url: string, dir: string): string | null {
  const path = decodeURIComponent(url.split('?')[0]);
  const m = /^\/_review\/(.+)$/.exec(path);
  if (!m || m[1].split('/').some(part => !part || part.startsWith('.'))) return null;
  return `${dir.replace(/\/$/, '')}/${m[1]}`;
}

/** The content types review pages use; anything else goes as a download. */
export const REVIEW_CONTENT_TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml',
  mp4: 'video/mp4', webm: 'video/webm', txt: 'text/plain; charset=utf-8', csv: 'text/csv; charset=utf-8', md: 'text/plain; charset=utf-8',
};
