import { useId, type Key } from 'react';
import DataTable from '../ui/DataTable';
import { niceAxis } from './ProfileBars';
import { useElementWidth } from '../../hooks/useElementWidth';
import { AXIS_W } from './sparkParts';
import { CHART_COUNT, CHART_TEXT, FADED_OPACITY, useActivePart } from './useActivePart';

/** One dot: a thing with two measures. */
export interface ScatterPoint {
  key: Key;
  /** Its name, as the dot's accessible name and the table's first column. */
  label: string;
  x: number;
  y: number;
  /** What the dot says, as one sentence (hover line and screen readers). */
  sentence: string;
}

const PAD = { top: 24, right: 12, bottom: 34, left: AXIS_W };
/** Label text's rough width per character and height, at the chart's 12px, for keeping names apart. */
const LABEL_CHAR_W = 6.6;
const LABEL_H = 14;

/**
 * CIV-4928: where each dot's name goes, beside it, on whichever side (right, left, above, below) keeps it clear of every
 * name already placed, the dots and the plot's edges; a name with no clear side is left to the hover line.
 */
export function placeDotLabels(dots: readonly { key: Key; label: string; x: number; y: number }[], box: { left: number; right: number; top: number; bottom: number }) {
  type Rect = { x1: number; y1: number; x2: number; y2: number };
  const hit = (a: Rect, b: Rect) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
  const taken: Rect[] = dots.map(d => ({ x1: d.x - 6, y1: d.y - 6, x2: d.x + 6, y2: d.y + 6 }));
  const placed = new Map<Key, { x: number; y: number; anchor: 'start' | 'end' | 'middle' }>();
  for (const d of dots) {
    const w = d.label.length * LABEL_CHAR_W;
    const sides = [
      { x: d.x + 9, y: d.y + 4, anchor: 'start' as const, r: { x1: d.x + 8, y1: d.y - LABEL_H / 2, x2: d.x + 9 + w, y2: d.y + LABEL_H / 2 } },
      { x: d.x - 9, y: d.y + 4, anchor: 'end' as const, r: { x1: d.x - 9 - w, y1: d.y - LABEL_H / 2, x2: d.x - 8, y2: d.y + LABEL_H / 2 } },
      { x: d.x, y: d.y - 10, anchor: 'middle' as const, r: { x1: d.x - w / 2, y1: d.y - 10 - LABEL_H + 3, x2: d.x + w / 2, y2: d.y - 7 } },
      { x: d.x, y: d.y + 19, anchor: 'middle' as const, r: { x1: d.x - w / 2, y1: d.y + 8, x2: d.x + w / 2, y2: d.y + 8 + LABEL_H } },
    ];
    const ok = sides.find(s => s.r.x1 >= box.left && s.r.x2 <= box.right && s.r.y1 >= box.top && s.r.y2 <= box.bottom && !taken.some(t => hit(t, s.r)));
    if (!ok) continue;
    taken.push(ok.r);
    placed.set(d.key, { x: ok.x, y: ok.y, anchor: ok.anchor });
  }
  return placed;
}


/**
 * A scatter plot in the chart collection's look (CIV-1915, CIV-1173): faint gridlines, grey axis text at 12px, dots with a
 * halo on the panel colour. Each dot is focusable and says what it is on hover, focus or tap (the shared `useActivePart`
 * way: the others fade). The same figures are in a table for screen readers. Axis titles and number formats come from the caller.
 */
export default function ScatterPlot({ points, label, xTitle, yTitle, formatX, formatY, height = 280, xMin, yMin, labelDots = false }: {
  points: readonly ScatterPoint[];
  /** What the chart shows, as its accessible name and the table's caption. */
  label: string;
  xTitle: string;
  yTitle: string;
  formatX: (value: number) => string;
  formatY: (value: number) => string;
  height?: number;
  /** Axis starts, when not the data's own minimum (0 for shares). */
  xMin?: number;
  yMin?: number;
  /** CIV-4928: name each dot beside it where there's room (a few dots; the hover line still names every one). */
  labelDots?: boolean;
}) {
  const tableId = useId();
  const part = useActivePart();
  const [ref, width] = useElementWidth();
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const xa = niceAxis(xMin ?? Math.min(...xs), Math.max(...xs));
  const ya = niceAxis(yMin ?? Math.min(...ys), Math.max(...ys));
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = height - PAD.top - PAD.bottom;
  const px = (v: number) => PAD.left + ((v - xa.min) / (xa.max - xa.min || 1)) * plotW;
  const py = (v: number) => PAD.top + (1 - (v - ya.min) / (ya.max - ya.min || 1)) * plotH;
  const shown = points.find(p => p.key === part.active);
  const labels = labelDots && width > 0
    ? placeDotLabels(points.map(p => ({ key: p.key, label: p.label, x: px(p.x), y: py(p.y) })), { left: PAD.left, right: PAD.left + plotW, top: PAD.top - 12, bottom: PAD.top + plotH })
    : null;
  return (
    <figure className="m-0">
      <div className={`h-5 truncate ${CHART_TEXT}`} aria-hidden="true">
        {shown && <><span className={CHART_COUNT}>{shown.label}</span> {shown.sentence}</>}
      </div>
      <div ref={ref} role="group" aria-label={label} aria-describedby={tableId} onMouseLeave={part.clear}>
        {width > 0 && points.length > 0 && (
          <svg width={width} height={height} className="block overflow-visible">
            {ya.ticks.map(t => (
              <g key={`y${t}`} aria-hidden="true">
                <line x1={PAD.left} x2={PAD.left + plotW} y1={py(t)} y2={py(t)} stroke="var(--border-primary)" strokeWidth={1} opacity={0.7} />
                <text x={PAD.left - 6} y={py(t) + 4} textAnchor="end" fontSize={12} fill="var(--text-dim)">{formatY(t)}</text>
              </g>
            ))}
            {xa.ticks.map(t => (
              <text key={`x${t}`} x={px(t)} y={height - 16} textAnchor="middle" fontSize={12} fill="var(--text-dim)" aria-hidden="true">{formatX(t)}</text>
            ))}
            <text x={PAD.left + plotW / 2} y={height - 2} textAnchor="middle" fontSize={12} fill="var(--text-dim)" aria-hidden="true">{xTitle}</text>
            <text x={0} y={10} fontSize={12} fill="var(--text-dim)" aria-hidden="true">{yTitle}</text>
            {labels && points.map(p => {
              const at = labels.get(p.key);
              return at ? <text key={`l${p.key}`} x={at.x} y={at.y} textAnchor={at.anchor} fontSize={12} fill="var(--text-dim)" opacity={part.faded(p.key) ? FADED_OPACITY : 1} aria-hidden="true">{p.label}</text> : null;
            })}
            {points.map(p => (
              <circle
                key={p.key} cx={px(p.x)} cy={py(p.y)} r={5} tabIndex={0} role="img" aria-label={`${p.label}: ${p.sentence}`}
                fill="var(--text-primary)" stroke="var(--bg-panel)" strokeWidth={1.5}
                opacity={part.faded(p.key) ? FADED_OPACITY : 1} className="transition-opacity outline-none focus-visible:stroke-[var(--accent)]"
                {...part.partEvents(p.key)}
              />
            ))}
          </svg>
        )}
        {width === 0 && <div style={{ height }} />}
      </div>
      <div id={tableId} className="sr-only">
        <DataTable
          caption={label}
          rows={[...points]}
          rowKey={p => p.key}
          columns={[
            { key: 'label', header: '', rowHeader: true, className: 'font-normal', cell: p => p.label },
            { key: 'x', header: xTitle, cell: p => formatX(p.x) },
            { key: 'y', header: yTitle, cell: p => formatY(p.y) },
          ]}
        />
      </div>
    </figure>
  );
}
