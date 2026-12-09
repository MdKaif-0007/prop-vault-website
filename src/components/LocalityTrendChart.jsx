import React, { useId } from 'react';
import { formatNumberIN } from '../utils/formatters';

export default function LocalityTrendChart({ data = [], height = 160 }) {
  const gradId = useId();
  if (!data || data.length === 0) return null;

  const width = 460;
  const padX = 28;
  const padTop = 22;
  const padBottom = 28;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const rates = data.map((d) => d.rate);
  const minVal = Math.min(...rates) * 0.94;
  const maxVal = Math.max(...rates) * 1.03;
  const range = Math.max(1, maxVal - minVal);

  const points = data.map((d, idx) => {
    const x = padX + (idx / Math.max(1, data.length - 1)) * chartW;
    const y = padTop + chartH - ((d.rate - minVal) / range) * chartH;
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    padTop + chartH
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`;

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Quarterly locality price trend chart"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#222222" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#222222" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((t) => {
          const y = padTop + t * chartH;
          return (
            <line
              key={t}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#ebebeb"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}

        <path d={areaPath} fill={`url(#${gradId})`} />

        <path
          d={linePath}
          fill="none"
          stroke="#222222"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((p, i) => {
          const isLast = i === points.length - 1;
          return (
            <g key={p.quarter}>
              <circle
                cx={p.x}
                cy={p.y}
                r={isLast ? 5 : 3.5}
                fill={isLast ? '#ff385c' : '#222222'}
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                x={p.x}
                y={p.y - 9}
                textAnchor="middle"
                className="fill-[#222222] text-[10px] font-semibold tabular-nums"
              >
                ₹{formatNumberIN(p.rate)}
              </text>
              <text
                x={p.x}
                y={height - 7}
                textAnchor="middle"
                className="fill-[#6a6a6a] text-[10px] font-normal"
              >
                {p.quarter}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
