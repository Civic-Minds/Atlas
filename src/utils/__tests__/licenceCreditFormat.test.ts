import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// CIV-3905: agencies whose data licence sets how its credit sentence looks. Each entry quotes the clause; the credit page
// draws creditBold in bold and creditLink as a link (CIV-3898).
const REQUIRED: Array<{ slug: string; bold?: true; link?: { text: string; href: string }; clause: string }> = [
  { slug: 'cata-lansing', bold: true, link: { text: 'click here', href: 'https://www.cata.org' }, clause: 'CATA licence clause 6: "in legible bold print"' },
  { slug: 'ladot', bold: true, clause: 'LADOT DLA: "LICENSEE must state in legible bold print …"' },
  { slug: 'lyon', link: { text: 'TCL theoretical timetables database', href: 'https://data.grandlyon.com/portail/fr/jeux-de-donnees/horaires-theoriques-reseau-transports-commun-lyonnais/info' }, clause: 'Mobility Data Licence art. 5.4: the database name with "a hyperlink to the URI of the Original Database"' },
  { slug: 'metrohouston', bold: true, clause: 'METRO data use: "visually distinct and separate from surrounding text and design elements"' },
];

const licence = (slug: string) => JSON.parse(readFileSync(resolve(__dirname, `../../../config/agencies/${slug}.json`), 'utf8')).dataLicense;

describe('credit formatting a licence requires (CIV-3905)', () => {
  for (const r of REQUIRED) {
    it(`${r.slug}: ${r.clause}`, () => {
      const l = licence(r.slug);
      if (r.bold) expect(l.creditBold).toBe(true);
      if (r.link) {
        expect(l.creditLink).toEqual(r.link);
        expect(l.credit).toContain(r.link.text);
      }
    });
  }
});
