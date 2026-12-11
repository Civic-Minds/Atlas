/**
 * Where the private Transit-Atlas/Atlas-Internal checkout is (CIV-4572's helper, taken alone for CIV-5123's /internal
 * Research page). On the Mac it is the one checkout in ~/Developer/Code/Platforms/Atlas-Internal; ATLAS_INTERNAL_DIR
 * points elsewhere (CI). This is the one place that says where it is.
 */
import { homedir } from 'node:os';
import { join } from 'node:path';

/** The checkout's place under the home folder on this Mac. */
export const ATLAS_INTERNAL_HOME_PATH = 'Developer/Code/Platforms/Atlas-Internal';

/** ATLAS_INTERNAL_DIR when set (CI), else the checkout under the home folder. A given home (a test's) always wins. */
export function atlasInternalDir(home?: string): string {
  if (home !== undefined) return join(home, ATLAS_INTERNAL_HOME_PATH);
  return process.env.ATLAS_INTERNAL_DIR || join(homedir(), ATLAS_INTERNAL_HOME_PATH);
}
