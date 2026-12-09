import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import DocsPageLayout from '../DocsPageLayout';

const shellProps: Array<Record<string, unknown>> = [];
vi.mock('../PageShell', () => ({ default: ({ children, ...props }: { children: ReactNode }) => { shellProps.push(props); return <main>{children}</main>; } }));

describe('DocsPageLayout contents menu (#1717)', () => {
  it('shows the "On this page" menu when it has entries', () => {
    render(<DocsPageLayout contents={{ items: [{ id: 'a', label: 'A' }] }}><p>Text</p></DocsPageLayout>);
    expect(screen.getByRole('navigation', { name: 'On this page' })).toBeTruthy();
  });

  it('shows nothing and moves the text to its usual column when the menu has no entries', () => {
    const { container } = render(<DocsPageLayout contents={{ title: 'Analytics', items: [] }}><p>Text</p></DocsPageLayout>);
    expect(screen.queryByRole('navigation', { name: 'On this page' })).toBeNull();
    expect(screen.queryByText('On this page')).toBeNull();
    expect(container.querySelector('article')!.className).toContain('lg:col-start-2');
  });

  // CIV-4535 (Ryan: "i liked the sidebar table of contents"): a wide page keeps the menu too.
  it('keeps the menu on a wide page that has one', () => {
    render(<DocsPageLayout width="wide" contents={{ items: [{ id: 'a', label: 'A' }] }}><p>Text</p></DocsPageLayout>);
    expect(screen.getByRole('navigation', { name: 'On this page' })).toBeTruthy();
    expect(screen.getByText('Text')).toBeTruthy();
  });

  // CIV-4614 (Ryan: "I never asked for it to be wider"): the menu doesn't widen the page past the other wide pages.
  it('a wide page with the menu keeps the usual width', () => {
    shellProps.length = 0;
    render(<DocsPageLayout width="wide" contents={{ items: [{ id: 'a', label: 'A' }] }}><p>Text</p></DocsPageLayout>);
    expect(shellProps.at(-1)?.maxWidth).toBeUndefined();
  });

  // CIV-4614 (Ryan: "add a line below the last link in the table of contents then add these below it w the arrow beside them").
  it('lists page links under a line below the section links, each with an arrow', () => {
    const { container } = render(<DocsPageLayout width="wide" contents={{ items: [{ id: 'a', label: 'A' }], links: [{ href: '/internal/mcp/tools', label: 'Tools' }, { href: '/internal/mcp/setup', label: 'Connect' }] }}><p>Text</p></DocsPageLayout>);
    const box = container.querySelector('[data-contents-links]')!;
    expect(box.className).toMatch(/\bborder-t\b/);
    expect([...box.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href'), !!a.querySelector('svg')])).toEqual([['Tools', '/internal/mcp/tools', true], ['Connect', '/internal/mcp/setup', true]]);
  });
});

// #1525 (CIV-4930, Ryan: the "On this page" menu doesn't stay put when scrolling on wide pages like MCP): a sticky list only
// sticks while its container is taller than it. On every page width the list sits in one shared column stretched to the
// article's height, never one sized to the list.
describe('the sticky "On this page" list has room to stick (#1525)', () => {
  for (const width of ['reading', 'wide'] as const) {
    it(`${width} page: the list's container runs the grid row's full height`, () => {
      render(<DocsPageLayout width={width} contents={{ items: [{ id: 'a', label: 'A' }] }}><p>Text</p></DocsPageLayout>);
      const nav = screen.getByRole('navigation', { name: 'On this page' });
      expect(nav.className).toContain('lg:sticky');
      // Both widths place the menu through the same column (Ryan: "they should share the same framework code").
      const column = nav.parentElement!;
      expect(column.hasAttribute('data-contents-column')).toBe(true);
      expect(column.className.split(/\s+/)).toContain('lg:self-stretch');
      expect(column.parentElement!.className.split(/\s+/)).toContain('lg:grid');
    });
  }
});
