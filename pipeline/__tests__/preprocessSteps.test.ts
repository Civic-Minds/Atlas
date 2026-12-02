import { describe, expect, it } from 'vitest';
import { preprocessSteps } from '../preprocess/run';

// CIV-3747: an agency's preprocess setting is one step or a list (Eugene LTD runs its EmX naming and the untimed-stop fill).
describe('preprocessSteps', () => {
  it('reads one step, a list, or none', () => {
    expect([...preprocessSteps('interpolate-untimed-stops')]).toEqual(['interpolate-untimed-stops']);
    expect([...preprocessSteps(['eugene-emx-patterns', 'interpolate-untimed-stops'])]).toEqual(['eugene-emx-patterns', 'interpolate-untimed-stops']);
    expect(preprocessSteps(undefined).size).toBe(0);
    expect(preprocessSteps([]).size).toBe(0);
  });
});
