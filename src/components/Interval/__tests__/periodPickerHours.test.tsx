import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { formatPeriodRange } from '../../../../shared/config';
import { PERIOD_KEYS, PERIOD_LABELS } from '../../../hooks/useIntervalStats';
import { PeriodPicker } from '../pickers';

// CIV-3796: the phone Time picker showed "Late" with no hours, while desktop shows "Late 11 PM–2 AM".
describe('the phone Time picker', () => {
  it('shows each period\'s hours from the shared period source', () => {
    render(<PeriodPicker withHours value="late" onChange={() => {}} />);
    for (const key of PERIOD_KEYS) {
      const pill = screen.getByRole('button', { name: new RegExp(`^${PERIOD_LABELS[key]}`) });
      expect(pill.textContent).toContain(formatPeriodRange(key));
    }
  });
  it('keeps names only where hours aren\'t asked for', () => {
    render(<PeriodPicker value="late" onChange={() => {}} />);
    expect(screen.getByRole('button', { name: PERIOD_LABELS.late }).textContent).toBe(PERIOD_LABELS.late);
  });
});
