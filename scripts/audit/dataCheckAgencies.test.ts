import { describe, expect, it } from 'vitest';
import { agencyMarker, newAgencies, reportAgencies } from './dataCheckAgencies';

describe('data check report agencies (CIV-3971)', () => {
  it('reads back the hidden line it writes', () => {
    const body = `# Data check report\n${agencyMarker({ 'card-text:raw-id': ['ulster-county', 'windsor'] })}\n\n2 findings`;
    expect(reportAgencies(body)).toEqual({ 'card-text:raw-id': ['ulster-county', 'windsor'] });
  });

  it('reads nothing from a report without the line', () => {
    expect(reportAgencies('# Data check report\n\n0 findings')).toEqual({});
  });

  it('names only agencies the last report did not list for that check', () => {
    const before = { 'card-text:raw-id': ['ulster-county'], 'card-text:duplicate-row': ['bangor'] };
    const now = { 'card-text:raw-id': ['bangor', 'ulster-county'], 'card-text:duplicate-row': ['bangor'], 'card-text:blank-figure': [] };
    expect(newAgencies(now, before)).toEqual({ 'card-text:raw-id': ['bangor'] });
  });
});
