import { useMemo, useState, type ReactNode } from 'react';
import { RESEARCH_PAGE_COPY as RC } from '../../../shared/noticeCopy/researchPages';
import DocsPageLayout, { DOCS_PAGE_COLUMN, DOCS_WIDE_TABLE } from '../ui/DocsPageLayout';
import SearchBox from '../ui/SearchBox';
import SortableDataTable, { type SortableColumn } from '../ui/SortableDataTable';
import ResearchHeader from './ResearchHeader';
import Card from '../ui/Card';
import { STORY_CHART_PANEL } from '../../pages/pageStyles';

/**
 * CIV-5045: the frame the research pages with one table of agencies share (What Each Agency Calls Frequent, Each Agency's
 * On-Time Rule): the header, three figure cards, and a panel with the table's title, an agency search and the sortable
 * table. Each page gives its own words, figures, columns and rows; the frame is written once here.
 */
export interface AgencyTablePageProps<T extends { name: string }> {
  title: ReactNode;
  intro: ReactNode;
  method: ReactNode;
  figures: readonly { label: string; value: ReactNode }[];
  tableTitle: string;
  caption: string;
  columns: SortableColumn<T>[];
  rows: readonly T[];
}

export default function AgencyTablePage<T extends { name: string }>({ title, intro, method, figures, tableTitle, caption, columns, rows }: AgencyTablePageProps<T>) {
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(r => !q || r.name.toLowerCase().includes(q));
  }, [query, rows]);
  return (
    <DocsPageLayout width="wide" method={method}>
        <ResearchHeader title={title} intro={intro} />
        <div className={`${DOCS_PAGE_COLUMN} mt-10 space-y-8`}>
          <dl className="grid grid-cols-3 gap-3">
            {figures.map(f => (
              <Card key={f.label} tone="surface" padding="tight">
                <dt className="text-xs font-bold leading-5 text-[var(--text-muted)]">{f.label}</dt>
                <dd className="mt-1 text-3xl font-black tracking-tight">{f.value}</dd>
              </Card>
            ))}
          </dl>
          <div className={`${DOCS_WIDE_TABLE} ${STORY_CHART_PANEL} p-5 sm:p-8`}>
            <h2 className="text-xs font-black text-[var(--text-primary)]">{tableTitle}</h2>
            <SearchBox value={query} onChange={setQuery} placeholder={RC.agencySearch} className="mt-4" />
            <div className="mt-4">
              <SortableDataTable columns={columns} rows={shown} rowKey={r => r.name} caption={caption} narrowFit />
            </div>
          </div>
        </div>
    </DocsPageLayout>
  );
}
