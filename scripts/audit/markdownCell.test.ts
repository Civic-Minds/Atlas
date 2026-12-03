import { describe, expect, it } from 'vitest';
import { markdownCell } from './markdownCell';

// CIV-3895 (code scanning #61): feed text in the data check report's table can't break out of its cell.
describe('markdownCell', () => {
  it('escapes every pipe', () => {
    expect(markdownCell('a|b|c')).toBe('a\\|b\\|c');
  });
  it('escapes backslashes before pipes, so a feed\'s own "\\|" stays inside the cell', () => {
    expect(markdownCell('x\\|y')).toBe('x\\\\\\|y');
    expect(markdownCell('C:\\path\\to')).toBe('C:\\\\path\\\\to');
  });
  it('leaves plain text alone', () => {
    expect(markdownCell('504 King · to Dufferin')).toBe('504 King · to Dufferin');
  });
});
