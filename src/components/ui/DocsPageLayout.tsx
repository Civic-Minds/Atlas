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
      contents?: { title?: string; items: readonly ContentsItem[]; links?: readonly { href: string; label: string }[]; back?: { href: string; label: string } };
    }
  | {
      /**
       * Data pages (agency, area, agencies index): full-width content in the roomier landing-page gutter. With `contents`
       * (CIV-4535, Ryan: "i liked the sidebar table of contents"), the same side menu as reading pages, in the same column
       * width (CIV-4614, Ryan: "I never asked for it to be wider"); wide tables scroll in ScrollX.
       */
      width: 'wide';
      contents?: { title?: string; items: readonly ContentsItem[]; links?: readonly { href: string; label: string }[]; back?: { href: string; label: string } };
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
        <MenuGrid menu={menu} columns="lg:grid-cols-[12rem_minmax(0,1fr)]" menuClassName="pt-10 sm:pt-14">{article}</MenuGrid>
      </PageShell>
    );
  }
  const article = (
    <article className={`space-y-8 ${menu ? '' : 'lg:col-start-2'} ${articleClassName}`.replace(/\s+/g, ' ').trim()}>
      {children}
      {method && <section data-research-method className="mt-10 border-t border-[var(--border-primary)] pt-8">{method}</section>}
    </article>
  );
  return (
    <PageShell>
      <MenuGrid menu={menu} columns="lg:grid-cols-[12rem_minmax(0,42rem)]" className="mt-10">{article}</MenuGrid>
    </PageShell>
  );
}

/**
 * #1525 / CIV-4930 (Ryan: "idgi because they should share the same framework code"): the one way both widths place the
 * side menu next to the text. The menu's column runs the article's full height (self-stretch), so the sticky list has
 * room to stay put while the page scrolls; a column sized to the list alone scrolled away with the page.
 */
function MenuGrid({ menu, columns, className = '', menuClassName = '', children }: {
  menu: Props['contents'] | undefined;
  columns: string;
  className?: string;
  menuClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className={`${className} lg:grid ${columns} lg:gap-12 lg:items-start`.trim()}>
      {menu && <div data-contents-column className={`lg:self-stretch ${menuClassName}`.trim()}><PageContents title={menu.title} items={menu.items} links={menu.links} back={menu.back} /></div>}
      {children}
    </div>
  );
}
