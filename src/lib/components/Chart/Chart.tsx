import type { ComponentPropsWithoutRef, Key, ReactNode, Ref } from 'react';

import type {
  ReferenceAreaProps,
  ReferenceDotProps,
  ReferenceLineProps,
} from 'recharts';

import type {
  ChartGaugeThreshold,
  ChartSeries,
  ChartTooltipEntry,
  ChartTooltipPayload,
  ChartType,
  ChartWaffleSeries,
} from './chart-elements';

import { useMemo } from 'react';

import { css } from '@linaria/core';

import Empty from '../Empty/Empty';
import Spinner from '../Spinner/Spinner';

import { srOnly } from '../../utils/sr-only';

import {
  chartTree,
  gaugeTree,
  resolveChartSeries,
  waffleTree,
} from './chart-elements';

type ChartClassNames = {
  wrapper?: string;
  tooltip?: string;
  legend?: string;
}

type ChartProps<T> = {
  type: ChartType;
  data?: T[];
  series?: ChartSeries[] | ChartWaffleSeries[];
  xKey?: keyof T & string;
  height?: number;
  innerRadius?: number | string;
  layout?: 'horizontal' | 'vertical';
  referenceLines?: ReferenceLineProps[];
  referenceAreas?: ReferenceAreaProps[];
  referenceDots?: ReferenceDotProps[];
  value?: number;
  max?: number;
  thresholds?: ChartGaugeThreshold[];
  label?: ReactNode;
  valueFormat?: (v: number) => string;
  columns?: number;
  renderTooltip?: (payload: ChartTooltipPayload<T>) => ReactNode;
  showLegend?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  fallbackTable?: boolean;
  loading?: ReactNode;
  empty?: ReactNode;
  classNames?: ChartClassNames;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const root = css`
  width: 100%;
`;

const graphic = css`
  width: 100%;
  height: 100%;
`;

const stateBox = css`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
`;

const fallbackTableStyle = css`
  border-collapse: collapse;
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);

  & caption {
    padding-block-end: var(--haze-space-2);
    font-weight: var(--haze-weight-medium);
    text-align: start;
  }

  & th,
  & td {
    padding: var(--haze-space-1) var(--haze-space-2);
    border: 1px solid var(--haze-color-border);
    text-align: start;
  }
`;

const TYPE_LABELS: Record<ChartType, string> = {
  line: 'Line chart',
  area: 'Area chart',
  bar: 'Bar chart',
  pie: 'Pie chart',
  radar: 'Radar chart',
  scatter: 'Scatter chart',
  gauge: 'Gauge',
  waffle: 'Waffle chart',
};

function formatCell(value: unknown): string {
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return String(value);
  }
  return '';
}

type FallbackColumn = {
  label: string;
  rowHeader?: boolean;
};

type FallbackRow = { key: Key; cells: readonly string[] };

type DataTableFallbackProps = {
  caption: string;
  columns: readonly FallbackColumn[];
  rows: readonly FallbackRow[];
};

function DataTableFallback({ caption, columns, rows }: DataTableFallbackProps) {
  return (
    <table x-class={[fallbackTableStyle]}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th key={index} scope='col'>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            {columns.map((column, index) =>
              column.rowHeader ? (
                <th key={index} scope='row'>
                  {row.cells[index]}
                </th>
              ) : (
                <td key={index}>{row.cells[index]}</td>
              )
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Chart<T>({
  type,
  data,
  series,
  xKey,
  height = 300,
  innerRadius = 0,
  layout = 'horizontal',
  referenceLines,
  referenceAreas,
  referenceDots,
  value,
  max = 100,
  thresholds,
  label,
  valueFormat,
  columns,
  renderTooltip,
  showLegend = false,
  showGrid = true,
  showTooltip = true,
  fallbackTable = true,
  loading,
  empty,
  classNames,
  'aria-label': ariaLabel,
  className,
  style,
  ref,
  ...rest
}: ChartProps<T>) {
  const isWaffle = type === 'waffle';
  const waffleSeries = isWaffle
    ? ((series ?? []) as ChartWaffleSeries[])
    : [];
  const rows = data ?? [];
  const resolvedSeries = useMemo(
    () =>
      isWaffle ? [] : resolveChartSeries((series ?? []) as ChartSeries[]),
    [series, isWaffle]
  );

  const isLoading = loading !== undefined && loading !== null && loading !== false;
  const isEmpty =
    !isLoading &&
    empty !== false &&
    (isWaffle
      ? waffleSeries.length === 0
      : type === 'gauge'
        ? false
        : rows.length === 0);

  const typeLabel = TYPE_LABELS[type];
  const seriesList = (
    isWaffle ? waffleSeries.map((entry) => entry.name) : resolvedSeries.map((entry) => entry.label)
  ).join(', ');
  const chartLabel = seriesList ? `${typeLabel}: ${seriesList}` : typeLabel;
  const accessibleLabel = ariaLabel ?? chartLabel;

  const gaugeReadoutValue =
    value === undefined ? '' : (valueFormat ? valueFormat(value) : String(value));

  return (
    <div
      ref={ref}
      data-slot='chart'
      x-class={[root, classNames?.wrapper, className]}
      style={{ height, ...style }}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {isLoading ? (
        <div data-slot='chart-loading' x-class={[stateBox]}>
          {loading === true ? <Spinner /> : loading}
        </div>
      ) : isEmpty ? (
        <div data-slot='chart-empty' x-class={[stateBox]}>
          {empty === undefined || empty === null || empty === true ? (
            <Empty />
          ) : (
            empty
          )}
        </div>
      ) : (
        <>
          <div
            data-slot='chart-graphic'
            role='img'
            aria-label={accessibleLabel}
            x-class={[graphic]}
          >
            {type === 'gauge' ? (
              gaugeTree({
                value: value ?? 0,
                max,
                thresholds,
                formattedValue: gaugeReadoutValue,
                label,
              })
            ) : type === 'waffle' ? (
              waffleTree({
                series: waffleSeries,
                columns,
                legendClassName: classNames?.legend,
              })
            ) : (
              chartTree({
                type,
                data: rows,
                xKey: xKey!,
                showGrid,
                showTooltip,
                showLegend,
                series: resolvedSeries,
                layout,
                innerRadius,
                renderTooltip: renderTooltip
                  ? (payload) =>
                      renderTooltip(payload as ChartTooltipPayload<T>)
                  : undefined,
                referenceLines,
                referenceAreas,
                referenceDots,
                tooltipClassName: classNames?.tooltip,
                legendClassName: classNames?.legend,
              })
            )}
          </div>
          {fallbackTable && (
            <div data-slot='fallback-table' x-class={[srOnly]}>
              {type === 'gauge' ? (
                <DataTableFallback
                  caption={accessibleLabel}
                  columns={[{ label: 'value' }, { label: 'max' }]}
                  rows={[
                    { key: 'reading', cells: [gaugeReadoutValue, String(max)] },
                  ]}
                />
              ) : type === 'waffle' ? (
                <DataTableFallback
                  caption={accessibleLabel}
                  columns={[
                    { label: 'series', rowHeader: true },
                    { label: 'value' },
                  ]}
                  rows={waffleSeries.map((entry) => ({
                    key: entry.name,
                    cells: [entry.name, formatCell(entry.value)],
                  }))}
                />
              ) : (
                <DataTableFallback
                  caption={accessibleLabel}
                  columns={[
                    { label: xKey ?? '', rowHeader: true },
                    ...resolvedSeries.map((entry) => ({ label: entry.label })),
                  ]}
                  rows={rows.map((datum, index) => ({
                    key: index,
                    cells: [
                      formatCell(datum[xKey as keyof T]),
                      ...resolvedSeries.map((entry) =>
                        formatCell(datum[entry.key as keyof T])
                      ),
                    ],
                  }))}
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export type {
  ChartProps,
  ChartClassNames,
  ChartSeries,
  ChartTooltipEntry,
  ChartTooltipPayload,
  ChartType,
  ChartGaugeThreshold,
  ChartWaffleSeries,
};
