import type { ReactNode } from 'react';
import PageContents from '../PageContents';
import PageShell from './PageShell';

type ContentsItem = { id: string; label: string };

type Props = {
  /** Extra classes for the content column (text size and colour differ between pages). */
  articleClassName?: string;
  /** A research page's "Method" section: at the end of the text column on reading pages, PageShell's slot on wide ones. */
  method?: ReactNode;
  children: ReactNode;
} & (
  | {
      /**
       * Reading pages (Docs, Terms, Privacy, Changelog, Research): a 12rem side column and a 42rem text column.
       * With `contents`, the side column holds the "On this page" menu, which sticks below the sticky site
       * header on wide screens and collapses above the text on phones. Without it the side column stays empty,
       * so the text lines up with the menu pages.
       */
      width?: 'reading';
      contents?: { title?: string; items: readonly ContentsItem[]; links?: readonly { href: string; label: string }[] };
    }
  | {
      /**
       * Data pages (agency, area, agencies index): full-width content in the roomier landing-page gutter. With `contents`
       * (CIV-4535, Ryan: "i liked the sidebar table of contents"), the same side menu as reading pages, in the same column
       * width (CIV-4614, Ryan: "I never asked for it to be wider"); wide tables scroll in ScrollX.
       */
      width: 'wide';
      contents?: { title?: string; items: readonly ContentsItem[]; links?: readonly { href: string; label: string }[] };
    }
);

/**
 * The one layout for docs-style pages: page shell, optional section menu, content width and section spacing.
 * The site header stays pinned to the top while scrolling on every page that uses it.
 */
export default function DocsPageLayout({ width = 'reading', contents, articleClassName = '', method, children }: Props) {
  // A menu with no entries (a page whose data didn't load, #1717) shows nothing, as on pages without one.
  const menu = contents && contents.items.length > 0 ? contents : undefined;
  if (width === 'wide') {
    const article = <article className={`pb-16 pt-10 sm:pt-14 ${articleClassName}`.trim()}>{children}</article>;
    if (!menu) return <PageShell variant="wide" method={method}>{article}</PageShell>;
    return (
      <PageShell variant="wide" method={method}>
        <div className="lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12 lg:items-start">
          <div className="pt-10 sm:pt-14"><PageContents title={menu.title} items={menu.items} links={menu.links} /></div>
          {article}
        </div>
      </PageShell>
    );
  }
  return (
    <PageShell>
      <div className="mt-10 lg:grid lg:grid-cols-[12rem_minmax(0,42rem)] lg:gap-12 lg:items-start">
        {menu && <PageContents title={menu.title} items={menu.items} links={menu.links} />}
        <article className={`space-y-8 ${menu ? '' : 'lg:col-start-2'} ${articleClassName}`.replace(/\s+/g, ' ').trim()}>
          {children}
          {method && <section data-research-method className="mt-10 border-t border-[var(--border-primary)] pt-8">{method}</section>}
        </article>
      </div>
    </PageShell>
  );
}
