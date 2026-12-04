import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// On-demand is on (beta). The partial-coverage line left the map key (CIV-3980, Ryan 2026-12-04: "1", remove it); the filter panels keep it.
vi.mock('../../../../shared/config', async importOriginal => {
  const actual = await importOriginal<typeof import('../../../../shared/config')>();
  return { ...actual, FEATURES: { ...actual.FEATURES, onDemand: true } };
});
vi.mock('../../../context/ColorVisionContext', () => ({ useColorVision: () => ({ colorVisionFriendly: false, setColorVisionFriendly: () => {} }) }));

import { PersistentMapLegend } from '../PersistentMapLegend';
import { ON_DEMAND_PARTIAL_COVERAGE } from '../../../../shared/noticeCopy';

describe('on-demand partial coverage', () => {
  it("keeps Ryan's approved wording", () => {
    expect(ON_DEMAND_PARTIAL_COVERAGE).toBe('Some on-demand zones aren’t on the map yet.');
  });

  it('is not in the map key, even with on-demand on (CIV-3980)', () => {
    render(<PersistentMapLegend />);
    expect(screen.queryByText(ON_DEMAND_PARTIAL_COVERAGE)).toBeNull();
  });
});
