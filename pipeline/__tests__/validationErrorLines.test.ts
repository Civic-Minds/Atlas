import { describe, expect, it } from 'vitest';
import { validationErrorLines } from '../validation';

// CIV-3620 (#2047): the refresh log names each validation error; Duluth failed 7 runs logging only "1 error(s)".
describe('validationErrorLines', () => {
  it('gives one line per error with code, file, field, message and up to 3 examples; warnings left out', () => {
    const lines = validationErrorLines({
      issues: [
        { severity: 'error', code: 'E010', file: 'stop_times.txt', field: 'trip_id', message: 'References unknown trips.', examples: ['a', 'b', 'c', 'd'] },
        { severity: 'warning', code: 'W001', file: 'stops.txt', message: 'A warning.' },
        { severity: 'error', code: 'E001', file: 'routes.txt', message: 'Required file routes.txt is missing or empty.' },
      ],
    });
    expect(lines).toEqual([
      'E010 stop_times.txt.trip_id: References unknown trips. (e.g. a, b, c)',
      'E001 routes.txt: Required file routes.txt is missing or empty.',
    ]);
  });
});
