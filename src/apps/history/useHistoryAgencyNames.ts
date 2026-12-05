import { useMemo, useCallback } from 'react';
import { groupAgencies } from '../../../shared/agencyGroups';
import { agencyCardTitle, agencyNames } from '../../../shared/agencyName';
import type { HistoryAgencyCatalog } from './types';

export function useHistoryAgencyNames(agencyCatalog: HistoryAgencyCatalog | undefined) {
  // Agency name and place from the catalog, by the same rule as the agency card and About list (#1028 items 16-17).
  const catalogBySlug = useMemo(() => new Map((agencyCatalog ?? []).map(a => [a.slug, a])), [agencyCatalog]);
  // CIV-1963: the parent agencies' slugs, whose History entry is named for the parent, not a catalog feed.
  const parentEntrySlugs = useMemo(() => new Set(groupAgencies(agencyCatalog ?? []).filter(g => g.parent).map(g => g.slug)), [agencyCatalog]);
  const agencyCardParts = useCallback((slug: string, fallbackName: string) => {
    if (parentEntrySlugs.has(slug)) return agencyCardTitle(fallbackName);
    const a = catalogBySlug.get(slug);
    return agencyCardTitle(a ?? fallbackName);
  }, [catalogBySlug, parentEntrySlugs]);
  // List rows use the short name (CIV-998); the agency card above keeps the full name.
  const agencyListNameParts = useCallback((slug: string, fallbackName: string) => {
    if (parentEntrySlugs.has(slug)) return agencyNames(fallbackName).list;
    const a = catalogBySlug.get(slug);
    return a ? agencyNames({ name: a.name, cities: a.cities, displayArea: a.displayArea, nameQualifier: a.nameQualifier }).list : agencyNames(fallbackName).list;
  }, [catalogBySlug, parentEntrySlugs]);
  return { catalogBySlug, agencyCardParts, agencyListNameParts };
}
