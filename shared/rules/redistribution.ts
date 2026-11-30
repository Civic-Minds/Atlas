/**
 * #1693 (CIV-2121): agencies whose data terms don't allow Atlas to serve their data to other tools. Every Atlas Studio
 * MCP tool (local and hosted) leaves them out, and any data download Atlas adds must read this list too. The map and
 * History show their data inside Atlas and keep them. Why, with Ryan's words: docs/product/DECISIONS.md, 2026-11-22.
 * `reason` is shown on the Status page beside the agency's "Removed" tag.
 */
export interface RedistributionExclusion { slug: string; reason: string }

export const NO_REDISTRIBUTION: readonly RedistributionExclusion[] = [
  // WMATA's Transit Data Terms of Use bar "creating an application programming interface that enables access to Transit Data".
  { slug: 'wmata', reason: 'WMATA’s terms don’t allow an API that gives other tools access to its data.' },
  // CIV-2124, group A: the terms don't allow sharing the data with other tools (_reports/civ-462/agencies-v2.tsv has each clause).
  { slug: 'des-moines', reason: 'DART’s data terms don’t allow sharing its data with other tools.' },
  // NYC Ferry (#1898): its Developer Terms (ferry.nyc/developer-tools) only grant "revocable rights to use the provided
  // Developer Tools to test, design, and support your products and services", "Subject to the Terms and Conditions of
  // this Website" (ferry.nyc/legal). Those say, Item 3: "Any copying, redistribution, use or publication by you of any
  // such content or any part of the Site is prohibited"; Item 5: a licence "solely for your own personal use … not for
  // republication, distribution, assignment, sublicense, sale, preparation of derivative works, or other use."
  { slug: 'nyc-ferry', reason: 'NYC Ferry’s data terms don’t allow sharing its data with other tools.' },
  { slug: 'beeline', reason: 'Westchester County’s Bee-Line data terms don’t allow sharing its data with other tools.' },
  // CIV-2124, group C: the terms need the agency's consent; out until it gives it in writing.
  { slug: 'norta', reason: 'New Orleans RTA’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'cata-lansing', reason: 'CATA’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'spokane', reason: 'Spokane Transit’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'trimet', reason: 'TriMet’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'vre', reason: 'VRE’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'rtcwashoe', reason: 'RTC Washoe’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'mta-flint', reason: 'Flint MTA’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'max-transit', reason: 'MAX Transit’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'citybus-lafayette', reason: 'CityBus’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'topeka', reason: 'Topeka Metro’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'cherriots', reason: 'Cherriots’ data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  // CIV-3100: Embark, UTA and IndyGo use TriMet's terms template (site content usable only as displayed; any other use
  // needs the agency's express written consent), so the TriMet ruling of 2026-11-22 applies: out until it gives it in writing.
  { slug: 'embark', reason: 'Embark’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'uta', reason: 'UTA’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'indygo', reason: 'IndyGo’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  // CIV-2125, group C: the City of Whitehorse's open data terms limit use to internal and personal purposes without its written consent.
  { slug: 'whitehorse', reason: 'Whitehorse Transit’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  // CIV-3245: Metro Bus's site terms (ridemetrobus.com/terms-of-use-privacy-policy, read 2026-11-28): "You also may not, without
  // Metro Bus's prior express written permission, "mirror" any material on any other server"; its content is for personal use only.
  // The TriMet ruling (2026-11-22) applies: on the map and in History, out of the MCP until it gives written permission.
  { slug: 'stcloud', reason: 'Metro Bus’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  // CIV-3500 (CIV-2957, Strategy 2026-11-30): "Does not fit" in the licence table (CIV-3014). The CIV-2124 rule applies:
  // on the map and in History, out of the MCP until written permission. The six 511NY feeds come under NYSDOT's 511NY
  // developer agreement, which needs an approved request; Broward, Sun Tran and Flint Hills need the agency's agreement.
  { slug: 'part', reason: 'PART’s data comes through 511NY, whose terms don’t allow sharing it with other tools without NYSDOT’s approval, so it’s left out until written permission is given.' },
  { slug: 'tor', reason: 'Transport of Rockland’s data comes through 511NY, whose terms don’t allow sharing it with other tools without NYSDOT’s approval, so it’s left out until written permission is given.' },
  { slug: 'dutchess', reason: 'Dutchess County Public Transit’s data comes through 511NY, whose terms don’t allow sharing it with other tools without NYSDOT’s approval, so it’s left out until written permission is given.' },
  { slug: 'hudsonlink', reason: 'Hudson Link’s data comes through 511NY, whose terms don’t allow sharing it with other tools without NYSDOT’s approval, so it’s left out until written permission is given.' },
  { slug: 'jfk-airtrain', reason: 'JFK AirTrain’s data comes through 511NY, whose terms don’t allow sharing it with other tools without NYSDOT’s approval, so it’s left out until written permission is given.' },
  { slug: 'chemung-county', reason: 'Chemung County C-TRAN’s data comes through 511NY, whose terms don’t allow sharing it with other tools without NYSDOT’s approval, so it’s left out until written permission is given.' },
  { slug: 'broward-transit', reason: 'Broward County Transit’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'sun-tran', reason: 'Sun Tran’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
  { slug: 'flint-hills', reason: 'Flint Hills ATA’s data terms don’t allow sharing its data with other tools without its consent, so it’s left out until the agency gives written permission.' },
];

/** The exclusion for an agency, or undefined when Atlas may serve its data to other tools. */
export const redistributionExclusion = (slug: string): RedistributionExclusion | undefined => NO_REDISTRIBUTION.find(x => x.slug === slug);
/** True when Atlas may serve an agency's data to other tools (the MCP, a download). */
export const mayRedistribute = (slug: string): boolean => !redistributionExclusion(slug);
