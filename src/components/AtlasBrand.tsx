import { ATLAS_MODE } from '../../shared/config';
import ModeTag from './ModeTag';
import { siteModeLabel, siteModeOnHost } from '../../shared/siteMode';
import { PREVIEW_SITE_URL } from '../../shared/rules/paths';
import { ATLAS_BYLINE } from '../../shared/noticeCopy';

// #2123: the preview site runs the Beta build, so the word comes from where the page is served, not the build alone.
const MODE_TAG = siteModeLabel(siteModeOnHost(ATLAS_MODE, typeof window === 'undefined' ? '' : window.location.hostname, PREVIEW_SITE_URL));

/**
 * The wordmark's words as a screen reader should say them: "Atlas Internal by Civic Minds" (CIV-3838). A logo's spoken
 * name starts with these, so it says what's on screen (axe label-content-name-mismatch).
 */
export function atlasBrandText(): string {
  return MODE_TAG ? ATLAS_BYLINE.replace(/^Atlas/, `Atlas ${MODE_TAG}`) : ATLAS_BYLINE;
}

/** Wordmark only; use AtlasLogo for the logo. Same look at every width. page: the larger wordmark used in the content-page header, sized against its nav links. */
export default function AtlasBrand({ size = 'compact', hideByline = false }: { size?: 'compact' | 'page'; hideByline?: boolean }) {
  const page = size === 'page';
  return (
    <span className="inline-flex items-center gap-2">
      {/* items-start + text-left: inside the map header's home <button> the lines were centred to each other.
          With a mode word (CIV-1692) the lines are right-aligned instead, so "by Civic Minds" ends under the word. */}
      <span className={`flex flex-col ${MODE_TAG ? 'items-end text-right' : 'items-start text-left'} gap-px`}>
        <span className={`${page ? 'text-lg' : 'text-sm'} leading-none font-black text-[var(--text-primary)] whitespace-nowrap`}>
          Atlas
          {/* CIV-1692 (Ryan, option 1): the word on the wordmark's line, same font and size, lighter weight and muted. */}
          {MODE_TAG && <ModeTag word={MODE_TAG} />}
        </span>
        {/* CIV-3838: a space between the lines (not drawn in a flex column), so the text reads "… by Civic Minds", not "…by". */}
        {' '}
        <span className={`${page ? 'text-[13px] leading-none text-[var(--text-muted)]' : 'text-2xs leading-none text-[var(--text-dim)]'} ${hideByline ? 'hidden sm:block' : ''}`}>by Civic Minds</span>
      </span>
    </span>
  );
}
