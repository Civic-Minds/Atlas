// CIV-4028: jsdom ships no types and @types/jsdom isn't installed; this is the one part the data watch uses.
declare module 'jsdom' {
  export class JSDOM {
    constructor(html: string, options?: { url?: string });
    readonly window: Window & typeof globalThis;
  }
}
