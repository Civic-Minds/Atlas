import { fireEvent, render, screen } from '@testing-library/react';
import type React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SHOW_MORE_RESULTS_LABEL } from '../../../../shared/noticeCopy';
import { SearchResultsList } from '../SearchResultsList';

// #2098 (CIV-3794): "Show more results" closed the results: pressing it took focus from the search box, and the box's
// blur timer hid the list before the click landed.
describe('"Show more results"', () => {
  it('keeps focus in the search box when pressed, and shows more when clicked', () => {
    const onShowMoreResults = vi.fn();
    const props = {
      query: 'king', displayAgencyGroups: [], displayRouteResults: [], agencySections: { inView: [], elsewhere: [] },
      routeSections: { inView: [], elsewhere: [] }, stopSections: { inView: [], elsewhere: [] }, routesFirst: false,
      agencyResultsHeadLabel: '', routeResultsHeadLabel: '', matchedAgencyGroups: [], selectedRoute: null,
      setSelectedRoute: () => {}, setQuery: () => {}, saveRecentSearch: () => {}, displayForRouteKey: () => ({ headway: 5, limited: false }),
      hasMoreResults: true, onShowMoreResults,
    };
    render(<SearchResultsList {...(props as unknown as React.ComponentProps<typeof SearchResultsList>)} />);
    const button = screen.getByRole('button', { name: SHOW_MORE_RESULTS_LABEL });
    // fireEvent returns false when the handler called preventDefault: the press doesn't move focus.
    expect(fireEvent.mouseDown(button)).toBe(false);
    fireEvent.click(button);
    expect(onShowMoreResults).toHaveBeenCalledOnce();
  });
});
