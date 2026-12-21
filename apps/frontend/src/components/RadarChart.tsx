import { useTranslation } from 'react-i18next';
import { STAT_AXES, type StatsProfile } from '@kennely-quest/shared';

interface RadarChartProps {
  stats: StatsProfile;
}

const VIEWBOX_W = 380;
const VIEWBOX_H = 300;
const CENTER_X = VIEWBOX_W / 2;
const CENTER_Y = VIEWBOX_H / 2;
const RADIUS = 86;
const LABEL_RADIUS = 104;
const GRID_LEVELS = [0.25, 0.5, 0.75, 1];

function getPoint(index: number, total: number, radius: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  return {
    x: CENTER_X + Math.cos(angle) * radius,
    y: CENTER_Y + Math.sin(angle) * radius,
  };
}

function toPointsString(points: Array<{ x: number; y: number }>) {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function splitAxisLabel(label: string): string[] {
  if (label.length <= 12 || !label.includes(' ')) return [label];
  const words = label.split(' ');
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export function RadarChart({ stats }: RadarChartProps) {
  const { t } = useTranslation();
  const totalAxes = STAT_AXES.length;

  const dataPoints = STAT_AXES.map((axis, idx) => {
    const value = Math.max(0, Math.min(100, stats[axis]));
    return getPoint(idx, totalAxes, (value / 100) * RADIUS);
  });

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
      role="img"
      aria-label={t('result.statsTitle')}
      className="w-full max-w-[360px] mx-auto block"
    >
      {/* Concentric hexagon rings */}
      {GRID_LEVELS.map((level) => {
        const ringPoints = STAT_AXES.map((_, idx) =>
          getPoint(idx, totalAxes, RADIUS * level)
        );
        return (
          <polygon
            key={level}
            points={toPointsString(ringPoints)}
            fill="none"
            stroke="var(--color-ink)"
            strokeOpacity={level === 1 ? 0.55 : 0.2}
            strokeWidth={level === 1 ? 1.5 : 1}
          />
        );
      })}

      {/* Radial axis spokes */}
      {STAT_AXES.map((axis, idx) => {
        const outer = getPoint(idx, totalAxes, RADIUS);
        return (
          <line
            key={axis}
            x1={CENTER_X}
            y1={CENTER_Y}
            x2={outer.x}
            y2={outer.y}
            stroke="var(--color-ink)"
            strokeOpacity={0.25}
            strokeWidth={1}
          />
        );
      })}

      {/* Filled stat polygon */}
      <polygon
        points={toPointsString(dataPoints)}
        fill="var(--color-gold-radar)"
        stroke="var(--color-gold)"
        strokeWidth={2.5}
      />

      {/* Vertex markers */}
      {dataPoints.map((point, idx) => (
        <rect
          key={STAT_AXES[idx]}
          x={point.x - 3}
          y={point.y - 3}
          width={6}
          height={6}
          fill="var(--color-gold)"
          stroke="var(--color-ink-on-gold)"
          strokeWidth={1}
        />
      ))}

      {/* Axis labels */}
      {STAT_AXES.map((axis, idx) => {
        const pos = getPoint(idx, totalAxes, LABEL_RADIUS);
        const value = Math.round(stats[axis]);
        const lines = splitAxisLabel(t(`axes.${axis}`));
        const isTopOrBottom = Math.abs(pos.x - CENTER_X) < 10;
        const textAnchor = isTopOrBottom
          ? 'middle'
          : pos.x > CENTER_X
            ? 'start'
            : 'end';
        const isMultiLine = lines.length > 1;
        const firstLineY = isMultiLine ? pos.y - 10 : pos.y - 4;
        const valueY = isMultiLine ? pos.y + 15 : pos.y + 10;

        return (
          <g key={axis}>
            <text
              x={pos.x}
              y={firstLineY}
              textAnchor={textAnchor}
              dominantBaseline="middle"
              fill="var(--color-ink)"
              className="font-mono text-[10px]"
            >
              {lines.map((line, lineIdx) => (
                <tspan key={line} x={pos.x} dy={lineIdx === 0 ? 0 : 12}>
                  {line}
                </tspan>
              ))}
            </text>
            <text
              x={pos.x}
              y={valueY}
              textAnchor={textAnchor}
              dominantBaseline="middle"
              fill="var(--color-sage-text)"
              className="font-pixel text-[8px]"
            >
              {value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
