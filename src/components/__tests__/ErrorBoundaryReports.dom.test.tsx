import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const reportError = vi.fn();
vi.mock('../../lib/errorReports', () => ({ reportError: (...args: unknown[]) => reportError(...args) }));

// CIV-3836: the shared ErrorBoundary is the one place view errors are caught; it hands each one to the error reports.
describe('ErrorBoundary reports what it catches (CIV-3836)', () => {
  it('passes the error and the view label to reportError', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { default: ErrorBoundary } = await import('../ErrorBoundary');
    const Boom = () => { throw new Error('boom'); };
    render(<ErrorBoundary label="Route card"><Boom /></ErrorBoundary>);
    expect(reportError).toHaveBeenCalledWith(expect.objectContaining({ message: 'boom' }), 'Route card');
  });
});
