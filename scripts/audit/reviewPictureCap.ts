/**
 * CIV-4965: a review page shows at most two pictures, today and the one picture that decides the question (Ryan,
 * 2026-12-09: "why the fuck do we need ths mamy screenshots", "I dont look at 90 % of the pics"). More pass only when
 * the page carries Ryan's own ask: `Ryan asked for more: "<his words>"`, quoted. Pictures are <img>, <video> and
 * <picture> elements and CSS url() images, counted outside HTML comments.
 */
export const REVIEW_PICTURE_CAP = 2;

const MORE_MARKER = /Ryan asked for more:\s*["“][^"”]{3,}["”]/;

/** The page's HTML without its comments (the template's checklist lives in one). */
function withoutComments(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

export function reviewPictureCount(html: string): number {
  const body = withoutComments(html);
  const tags = body.match(/<(img|video|picture)\b/gi)?.length ?? 0;
  const cssImages = body.match(/url\(\s*['"]?[^'")]+\.(png|jpe?g|gif|webp|svg)['"]?\s*\)/gi)?.length ?? 0;
  // A <picture> wraps an <img>: count the pair once.
  const pictures = body.match(/<picture\b/gi)?.length ?? 0;
  return tags - pictures + cssImages;
}

/** The reason a page fails the cap, or null when it passes. The marker counts anywhere on the page, comments included. */
export function reviewPictureProblem(html: string): string | null {
  const count = reviewPictureCount(html);
  if (count <= REVIEW_PICTURE_CAP) return null;
  if (MORE_MARKER.test(html)) return null;
  return `${count} pictures; the cap is ${REVIEW_PICTURE_CAP} (today and the deciding picture). More need Ryan's own ask on the page: Ryan asked for more: "<his words>"`;
}
