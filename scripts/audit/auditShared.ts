// Helpers shared by the audit scripts (CIV-3534 batch 3): each was copied into two scripts. Each script keeps its own
// fetch code and User-Agent.
/** fn over items with at most `concurrency` running at once; results keep the items' order. */
export async function mapWithConcurrency<T, R>(items: T[], concurrency: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  async function worker(): Promise<void> {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await fn(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return results;
}
