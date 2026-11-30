import { describe, expect, it } from 'vitest';
import { named } from './tripData';
import type { McpStop } from '../../shared/mcpStore';

// #2010: a typed place matches whole words of a stop's name, never part of a word.
const stop = (id: string, name: string): McpStop => ({ id, name, lat: 0, lon: 0, routeIds: [] });
const stops = [
  stop('1', 'FINCH GO BUS TERMINAL PLATFORM 2'),
  stop('2', 'MARTIN GROVE RD / GOLDFINCH PL'),
  stop('3', 'FINCHAM AV / NOEL ST'),
  stop('4', 'Finch Station'),
  stop('5', 'Dufferin Stn'),
];

describe('trip stops by name (#2010)', () => {
  it('matches whole words, not part of a word', () => {
    expect(named(stops, 'Finch').map(s => s.id)).toEqual(['1', '4']);
  });
  it('still matches several words and the station shorthand', () => {
    expect(named(stops, 'Finch Station').map(s => s.id)).toEqual(['4']);
    expect(named(stops, 'Dufferin Station').map(s => s.id)).toEqual(['5']);
    expect(named(stops, 'finch go bus terminal').map(s => s.id)).toEqual(['1']);
  });
});
