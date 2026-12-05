/**
 * Compare logic for the source-file line guard (CIV-4115). Pure, so the unit test can feed it counts.
 * A file's limit is the larger of its count in scripts/line-counts-baseline.json and NEW_FILE_CAP: files under the
 * cap may grow up to it, files already over it may only shrink, and a new file may not pass the cap.
 */

/** Most lines a file may have unless the baseline already lists it with more. */
export const NEW_FILE_CAP = 800;

/**
 * @param {Record<string, number>} found  today's line counts, by file
 * @param {Record<string, number>} listed the baseline
 * @returns {{ grew: {file: string, now: number, was: number}[], tooBig: {file: string, now: number}[], shrank: {file: string, now: number, was: number}[], gone: string[] }}
 */
export function compareLineCounts(found, listed) {
  const grew = [], tooBig = [], shrank = [];
  for (const [file, now] of Object.entries(found)) {
    const was = listed[file];
    if (was == null || was <= NEW_FILE_CAP) { if (now > NEW_FILE_CAP) tooBig.push({ file, now }); }
    else if (now > was) grew.push({ file, now, was });
    else if (now < was) shrank.push({ file, now, was });
  }
  const gone = Object.keys(listed).filter(file => found[file] == null);
  return { grew, tooBig, shrank, gone };
}

/** The baseline after --update: shrunk counts kept, deleted files dropped; never a raised count or a new file. */
export function lowerBaseline(found, listed) {
  return Object.fromEntries(Object.entries(listed)
    .filter(([file]) => found[file] != null)
    .map(([file, was]) => [file, Math.min(was, found[file])])
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)));
}
