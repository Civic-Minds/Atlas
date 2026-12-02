import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import RouteRowName from '../RouteRowName';

// #2083: TransLink 250 "Horseshoe Bay/Dundarave/Vancouver" broke mid-word ("Vanco" / "uver") in a narrow row.
describe('RouteRowName wraps a slash-joined name at its slashes', () => {
  it('offers a line break after each slash and keeps the text as it is', () => {
    const { container } = render(<RouteRowName shortName="250" name="Horseshoe Bay/Dundarave/Vancouver" />);
    expect(container.querySelectorAll('wbr')).toHaveLength(2);
    expect(container.textContent).toBe('250Horseshoe Bay/Dundarave/Vancouver');
  });

  it('leaves a name with no slash untouched', () => {
    const { container } = render(<RouteRowName shortName="504" name="King" />);
    expect(container.querySelectorAll('wbr')).toHaveLength(0);
    expect(container.textContent).toBe('504King');
  });
});
