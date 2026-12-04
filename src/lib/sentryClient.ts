// CIV-3836: the two Sentry calls Atlas uses, loaded lazily by errorReports.ts. Naming them (not the whole package)
// lets the build leave out replay, feedback and tracing code.
export { init, captureException } from '@sentry/browser';
