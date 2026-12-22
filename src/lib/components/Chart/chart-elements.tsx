import type {
  ComponentProps,
  CSSProperties,
  ReactElement,
  ReactNode,
} from 'react';

import type {
  ReferenceAreaProps,
  ReferenceDotProps,
  ReferenceLineProps,
} from 'recharts';

import { css } from '@linaria/core';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  DefaultLegendContent,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export type ChartSeries = {
  key: string;
  label?: string;
  color?: string;
  type?: CartesianChartType;
  stackId?: string;
};

type ResolvedChartSeries = {
  key: string;
  label: string;
  color?: string;
  type?: CartesianChartType;
  stackId?: string;
};

type CartesianChartType = 'line' | 'area' | 'bar';

type SeriesChartType = CartesianChartType | 'radar' | 'scatter';

export type ChartType =
  | CartesianChartType
  | 'radar'
  | 'scatter'
  | 'pie'
  | 'gauge'
  | 'waffle';

type RechartsChartType = Exclude<ChartType, 'gauge' | 'waffle'>;

export type ChartGaugeThreshold = {
  value: number;
  color: string;
};

export type ChartWaffleSeries = {
  name: string;
  value: number;
  color?: string;
};

export type ChartTooltipEntry<T = unknown> = {
  name: string;
  value: number | string;
  color: string;
  dataEntry: T;
};

export type ChartTooltipPayload<T = unknown> = {
  label?: unknown;
  entries: ChartTooltipEntry<T>[];
};

const SERIES_COLOR_CYCLE = [
  'var(--haze-color-primary)',
  'var(--haze-color-info)',
  'var(--haze-color-success)',
  'var(--haze-color-warning)',
  'var(--haze-color-danger)',
] as const;

const AXIS_STROKE = 'var(--haze-color-border)';
const AXIS_TICK = {
  fontSize: 'var(--haze-text-sm)',
  fill: 'var(--haze-color-text-secondary)',
} as const;
const TOOLTIP_STYLE = {
  fontSize: 'var(--haze-text-sm)',
  color: 'var(--haze-color-text)',
} as const;
const LEGEND_STYLE = { fontSize: 'var(--haze-text-sm)' } as const;

const TOOLTIP_CURSOR = { stroke: AXIS_STROKE } as const;

function cycleColor(index: number): string {
  return SERIES_COLOR_CYCLE[index % SERIES_COLOR_CYCLE.length]!;
}

export function resolveChartSeries(
  series: readonly ChartSeries[]
): ResolvedChartSeries[] {
  return series.map((entry) => ({
    key: entry.key,
    label: entry.label ?? entry.key,
    color: entry.color,
    type: entry.type,
    stackId: entry.stackId,
  }));
}

export function seriesElement(
  type: SeriesChartType,
  entry: ResolvedChartSeries,
  index = 0
): ReactElement {
  const { key, label, stackId } = entry;
  const color = entry.color ?? cycleColor(index);
  switch (type) {
    case 'area':
      return (
        <Area
          key={key}
          dataKey={key}
          name={label}
          stroke={color}
          fill={color}
          stackId={stackId}
        />
      );
    case 'bar':
      return (
        <Bar
          key={key}
          dataKey={key}
          name={label}
          fill={color}
          stackId={stackId}
        />
      );
    case 'line':
      return <Line key={key} dataKey={key} name={label} stroke={color} />;
    case 'radar':
      return (
        <Radar
          key={key}
          dataKey={key}
          name={label}
          stroke={color}
          fill={color}
          fillOpacity={0.3}
        />
      );
    case 'scatter':
      return <Scatter key={key} dataKey={key} name={label} fill={color} />;
  }
}

export function pieRingRadii(
  index: number,
  ringCount: number,
  innerRadius: number | string
): { innerRadius: number | string; outerRadius: string } {
  if (ringCount <= 1) {
    return { innerRadius, outerRadius: '80%' };
  }
  const parsed =
    typeof innerRadius === 'string' ? Number.parseFloat(innerRadius) : 0;
  const base = Number.isFinite(parsed) ? Math.max(parsed, 0) : 0;
  const band = (80 - base) / ringCount;
  return {
    innerRadius: `${base + index * band}%`,
    outerRadius: `${base + (index + 1) * band}%`,
  };
}

function pieElement(options: {
  entry: ResolvedChartSeries;
  data: readonly unknown[];
  nameKey: string;
  ringIndex: number;
  ringCount: number;
  innerRadius: number | string;
}): ReactElement {
  const { entry, data, nameKey, ringIndex, ringCount, innerRadius } = options;
  const radii = pieRingRadii(ringIndex, ringCount, innerRadius);
  const pieData = data.map((datum, datumIndex) => ({
    ...(datum as Record<string, unknown>),
    fill: entry.color ?? cycleColor(datumIndex),
  }));
  return (
    <Pie
      key={entry.key}
      data={pieData}
      dataKey={entry.key}
      nameKey={nameKey}
      innerRadius={radii.innerRadius}
      outerRadius={radii.outerRadius}
      stroke='var(--haze-color-bg)'
    />
  );
}

export function chartElement(
  type: RechartsChartType,
  data: readonly unknown[],
  children: ReactNode,
  layout: 'horizontal' | 'vertical' = 'horizontal'
): ReactElement {
  switch (type) {
    case 'area':
      return (
        <AreaChart data={data} layout={layout}>
          {children}
        </AreaChart>
      );
    case 'bar':
      return (
        <BarChart data={data} layout={layout}>
          {children}
        </BarChart>
      );
    case 'line':
      return (
        <LineChart data={data} layout={layout}>
          {children}
        </LineChart>
      );
    case 'pie':
      return <PieChart data={data}>{children}</PieChart>;
    case 'radar':
      return <RadarChart data={data}>{children}</RadarChart>;
    case 'scatter':
      return <ScatterChart data={data}>{children}</ScatterChart>;
  }
}

type RechartsTooltipItem = {
  name?: string | number;
  value?: number | string;
  color?: string;
  payload?: unknown;
  dataKey?: string | number;
};

export function buildTooltipContent(
  render: (payload: ChartTooltipPayload) => ReactNode
): (props: unknown) => ReactNode {
  return (props) => {
    const { payload, label } = props as {
      payload?: readonly RechartsTooltipItem[];
      label?: unknown;
    };
    return render({
      label,
      entries: (payload ?? []).map((item) => ({
        name: String(item.name ?? item.dataKey ?? ''),
        value: item.value ?? '',
        color: item.color ?? '',
        dataEntry: item.payload,
      })),
    });
  };
}

function legendContentFactory(className: string) {
  return (props: ComponentProps<typeof DefaultLegendContent>) => (
    <div className={className}>
      <DefaultLegendContent {...props} />
    </div>
  );
}

function tooltipAndLegend(options: {
  showTooltip: boolean;
  showLegend: boolean;
  cursor?: ComponentProps<typeof Tooltip>['cursor'];
  tooltipContent?: (props: unknown) => ReactNode;
  tooltipClassName?: string;
  legendContent?: ReturnType<typeof legendContentFactory>;
}): ReactElement {
  const {
    showTooltip,
    showLegend,
    cursor,
    tooltipContent,
    tooltipClassName,
    legendContent,
  } = options;
  return (
    <>
      {showTooltip && (
        <Tooltip
          cursor={cursor}
          contentStyle={TOOLTIP_STYLE}
          content={tooltipContent}
          wrapperClassName={tooltipClassName}
        />
      )}
      {showLegend && (
        <Legend wrapperStyle={LEGEND_STYLE} content={legendContent} />
      )}
    </>
  );
}

export function chartTree(options: {
  type: RechartsChartType;
  data: readonly unknown[];
  xKey: string;
  showGrid: boolean;
  showTooltip: boolean;
  showLegend: boolean;
  series: readonly ResolvedChartSeries[];
  layout?: 'horizontal' | 'vertical';
  innerRadius?: number | string;
  renderTooltip?: (payload: ChartTooltipPayload) => ReactNode;
  referenceLines?: readonly ReferenceLineProps[];
  referenceAreas?: readonly ReferenceAreaProps[];
  referenceDots?: readonly ReferenceDotProps[];
  tooltipClassName?: string;
  legendClassName?: string;
}): ReactElement {
  const {
    type,
    data,
    xKey,
    showGrid,
    showTooltip,
    showLegend,
    series,
    layout = 'horizontal',
    innerRadius = 0,
    renderTooltip,
    referenceLines,
    referenceAreas,
    referenceDots,
    tooltipClassName,
    legendClassName,
  } = options;

  const legendContent =
    legendClassName === undefined
      ? undefined
      : legendContentFactory(legendClassName);

  const tooltipContent = renderTooltip
    ? buildTooltipContent(renderTooltip)
    : undefined;

  const tooltipLegend = {
    showTooltip,
    showLegend,
    tooltipContent,
    tooltipClassName,
    legendContent,
  };

  const annotations = (
    <>
      {referenceLines?.map((line, index) => (
        <ReferenceLine key={index} {...line} />
      ))}
      {referenceAreas?.map((area, index) => (
        <ReferenceArea key={index} {...area} />
      ))}
      {referenceDots?.map((dot, index) => (
        <ReferenceDot key={index} {...dot} />
      ))}
    </>
  );

  if (type === 'pie') {
    return (
      <ResponsiveContainer width='100%' height='100%'>
        {chartElement(
          type,
          data,
          <>
            {tooltipAndLegend(tooltipLegend)}
            {series.map((entry, index) =>
              pieElement({
                entry,
                data,
                nameKey: xKey,
                ringIndex: index,
                ringCount: series.length,
                innerRadius,
              })
            )}
          </>
        )}
      </ResponsiveContainer>
    );
  }

  if (type === 'radar') {
    return (
      <ResponsiveContainer width='100%' height='100%'>
        {chartElement(
          type,
          data,
          <>
            {showGrid && <PolarGrid stroke={AXIS_STROKE} />}
            <PolarAngleAxis dataKey={xKey} tick={AXIS_TICK} />
            <PolarRadiusAxis tick={AXIS_TICK} />
            {tooltipAndLegend(tooltipLegend)}
            {series.map((entry, index) => seriesElement('radar', entry, index))}
          </>
        )}
      </ResponsiveContainer>
    );
  }

  if (type === 'scatter') {
    return (
      <ResponsiveContainer width='100%' height='100%'>
        {chartElement(
          type,
          data,
          <>
            {showGrid && <CartesianGrid stroke={AXIS_STROKE} />}
            <XAxis
              type='number'
              dataKey={xKey}
              stroke={AXIS_STROKE}
              tick={AXIS_TICK}
            />
            <YAxis type='number' stroke={AXIS_STROKE} tick={AXIS_TICK} />
            {tooltipAndLegend({ ...tooltipLegend, cursor: TOOLTIP_CURSOR })}
            {annotations}
            {series.map((entry, index) =>
              seriesElement('scatter', entry, index)
            )}
          </>
        )}
      </ResponsiveContainer>
    );
  }

  const vertical = layout === 'vertical';
  return (
    <ResponsiveContainer width='100%' height='100%'>
      {chartElement(
        type,
        data,
        <>
          {showGrid && <CartesianGrid stroke={AXIS_STROKE} />}
          {vertical ? (
            <>
              <XAxis type='number' stroke={AXIS_STROKE} tick={AXIS_TICK} />
              <YAxis
                type='category'
                dataKey={xKey}
                stroke={AXIS_STROKE}
                tick={AXIS_TICK}
              />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} stroke={AXIS_STROKE} tick={AXIS_TICK} />
              <YAxis stroke={AXIS_STROKE} tick={AXIS_TICK} />
            </>
          )}
          {tooltipAndLegend({ ...tooltipLegend, cursor: TOOLTIP_CURSOR })}
          {annotations}
          {series.map((entry, index) =>
            seriesElement(entry.type ?? type, entry, index)
          )}
        </>,
        layout
      )}
    </ResponsiveContainer>
  );
}


const gaugeRoot = css`
  position: relative;
  width: 100%;
  height: 100%;
`;

const gaugeReadout = css`
  position: absolute;
  inset-inline: 0;
  inset-block-end: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--haze-space-1);
  font-family: var(--haze-font-sans);
`;

const gaugeValueStyle = css`
  font-size: var(--haze-text-2xl);
  font-weight: var(--haze-weight-semibold);
  line-height: 1;
  color: var(--haze-color-text);
`;

const gaugeCaptionStyle = css`
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-secondary);
`;

const CHART_MUTED_COLOR = 'var(--haze-color-bg-muted)';

function gaugeSegments(
  max: number,
  thresholds: readonly ChartGaugeThreshold[]
): { from: number; to: number; color: string }[] {
  const segments: { from: number; to: number; color: string }[] = [];
  let from = 0;
  for (const threshold of thresholds) {
    const to = Math.min(Math.max(threshold.value, from), max);
    if (to > from) {
      segments.push({ from, to, color: threshold.color });
    }
    from = to;
  }
  return segments;
}

function gaugeValueColor(
  value: number,
  thresholds: readonly ChartGaugeThreshold[]
): string | undefined {
  for (const threshold of thresholds) {
    if (value <= threshold.value) {
      return threshold.color;
    }
  }
  return undefined;
}

export function gaugeTree(options: {
  value: number;
  max: number;
  thresholds?: readonly ChartGaugeThreshold[];
  formattedValue: string;
  label?: ReactNode;
}): ReactElement {
  const {
    value,
    max,
    thresholds = [],
    formattedValue,
    label,
  } = options;
  const clamped = Math.min(Math.max(value, 0), max);
  const segments = gaugeSegments(max, thresholds);
  const arcColor =
    gaugeValueColor(clamped, thresholds) ?? 'var(--haze-color-primary)';

  const segmentFields = segments.map((segment, index) => ({
    key: `segment-${index}`,
    ...segment,
  }));
  const datum: Record<string, [number, number]> = {
    track: [0, max],
    value: [0, clamped],
  };
  for (const field of segmentFields) {
    datum[field.key] = [field.from, field.to];
  }

  return (
    <div data-slot='gauge' x-class={[gaugeRoot]}>
      <ResponsiveContainer width='100%' height='100%'>
        <RadialBarChart
          data={[datum]}
          innerRadius='60%'
          outerRadius='100%'
          startAngle={180}
          endAngle={0}
        >
          <PolarAngleAxis type='number' domain={[0, max]} tick={false} />
          <RadialBar
            dataKey='track'
            fill={CHART_MUTED_COLOR}
            isAnimationActive={false}
          />
          {segmentFields.map((field) => (
            <RadialBar
              key={field.key}
              dataKey={field.key}
              fill={field.color}
              fillOpacity={0.35}
              isAnimationActive={false}
            />
          ))}
          <RadialBar dataKey='value' fill={arcColor} cornerRadius={999} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div data-slot='gauge-readout' x-class={[gaugeReadout]}>
        <span data-slot='gauge-value' x-class={[gaugeValueStyle]}>
          {formattedValue}
        </span>
        {label !== undefined && label !== null && label !== false ? (
          <span data-slot='gauge-label' x-class={[gaugeCaptionStyle]}>
            {label}
          </span>
        ) : null}
      </div>
    </div>
  );
}


const waffleFrame = css`
  container-type: size;
  flex: 1 1 auto;
  min-height: 0;
`;

const waffleGrid = css`
  display: grid;
  grid-template-columns: repeat(var(--waffle-columns), minmax(0, 1fr));
  gap: var(--haze-space-1);
  width: min(100%, calc(100cqh * var(--waffle-ratio)));
  margin-inline: auto;
`;

const waffleCell = css`
  aspect-ratio: 1;
  border-radius: var(--haze-radius-sm);
`;

const waffleLegendStyle = css`
  display: flex;
  flex-wrap: wrap;
  gap: var(--haze-space-2) var(--haze-space-4);
  margin-block-start: var(--haze-space-3);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-secondary);
`;

const waffleLegendItemStyle = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-2);
`;

const waffleSwatchStyle = css`
  inline-size: var(--haze-space-3);
  block-size: var(--haze-space-3);
  border-radius: var(--haze-radius-sm);
  flex-shrink: 0;
`;

const waffleRoot = css`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
`;

export function waffleCellColors(
  series: readonly ChartWaffleSeries[],
  columns = 10
): string[] {
  const safeColumns = Math.max(1, Math.floor(columns));
  const total = series.reduce(
    (sum, entry) => sum + Math.max(entry.value, 0),
    0
  );
  const rows = Math.max(1, Math.ceil(total / safeColumns));
  const cells: string[] = [];
  series.forEach((entry, index) => {
    const color = entry.color ?? cycleColor(index);
    const count = Math.max(0, Math.round(entry.value));
    for (let i = 0; i < count; i += 1) {
      cells.push(color);
    }
  });
  const capacity = rows * safeColumns;
  const colored = cells.slice(0, capacity);
  while (colored.length < capacity) {
    colored.push(CHART_MUTED_COLOR);
  }
  return colored;
}

export function waffleTree(options: {
  series: readonly ChartWaffleSeries[];
  columns?: number;
  legendClassName?: string;
}): ReactElement {
  const { series, columns = 10, legendClassName } = options;
  const safeColumns = Math.max(1, Math.floor(columns));
  const cells = waffleCellColors(series, safeColumns);
  const rows = Math.max(1, Math.ceil(cells.length / safeColumns));

  return (
    <div data-slot='waffle' x-class={[waffleRoot]}>
      <div data-slot='waffle-frame' x-class={[waffleFrame]}>
        <div
          data-slot='waffle-grid'
          x-class={[waffleGrid]}
          style={
            {
              '--waffle-columns': safeColumns,
              '--waffle-ratio': safeColumns / rows,
            } as CSSProperties
          }
        >
          {cells.map((color, index) => (
            <span
              key={index}
              data-slot='waffle-cell'
              x-class={[waffleCell]}
              style={{ background: color }}
            />
          ))}
        </div>
      </div>
      <div
        data-slot='waffle-legend'
        x-class={[waffleLegendStyle, legendClassName]}
      >
        {series.map((entry, index) => (
          <div
            key={entry.name}
            data-slot='waffle-legend-item'
            x-class={[waffleLegendItemStyle]}
          >
            <span
              data-slot='waffle-legend-swatch'
              x-class={[waffleSwatchStyle]}
              style={{ background: entry.color ?? cycleColor(index) }}
            />
            <span data-slot='waffle-legend-label'>{entry.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
