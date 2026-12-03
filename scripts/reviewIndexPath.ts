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
