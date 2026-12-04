import { describe, expect, it } from 'vitest';
import { shortenedName } from '../../../shared/agencyName';

const shortenAgencyName = shortenedName;

describe('shortenAgencyName', () => {
  it('maps Minnesota Valley Transit Authority to MVTA, not VTA', () => {
    expect(shortenAgencyName('Minnesota Valley Transit Authority (MVTA)')).toBe('MVTA');
  });
});
