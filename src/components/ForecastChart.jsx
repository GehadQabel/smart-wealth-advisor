import React, { useState } from 'react';
import { formatAssetPrice } from '../data/marketData';

export default function ForecastChart({ asset }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const hist = asset.history30d; // 30 points
  const fc = asset.forecastSeries; // 7 points

  // Combine into unified timeline (37 points)
  const combined = [
    ...hist.map((p, i) => ({
      idx: i,
      type: 'history',
      date: p.date,
      price: p.price,
      min: p.price,
      max: p.price,
    })),
    ...fc.map((p, i) => ({
      idx: hist.length + i,
      type: 'forecast',
      date: p.date,
      price: p.mid,
      min: p.min,
      max: p.max,
    })),
  ];

  const width = 760;
  const height = 310;
  const padLeft = 64;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allVals = combined.flatMap((d) => [d.price, d.min, d.max]);
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const margin = (rawMax - rawMin) * 0.14 || rawMax * 0.02;
  const yMin = rawMin - margin;
  const yMax = rawMax + margin;

  const xFor = (i) => padLeft + (i / (combined.length - 1)) * plotW;
  const yFor = (val) => padTop + plotH - ((val - yMin) / (yMax - yMin)) * plotH;

  // Historical line path
  const histPath = hist
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(p.price).toFixed(1)}`)
    .join(' ');

  // Historical area path
  const histAreaPath = `${histPath} L ${xFor(hist.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${xFor(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  // Forecast mid line starting from last historical point
  const lastHistIdx = hist.length - 1;
  const lastHistPt = hist[lastHistIdx];
  const fcMidPath = [
    `M ${xFor(lastHistIdx).toFixed(1)} ${yFor(lastHistPt.price).toFixed(1)}`,
    ...fc.map(
      (p, i) => `L ${xFor(hist.length + i).toFixed(1)} ${yFor(p.mid).toFixed(1)}`
    ),
  ].join(' ');

  // Confidence band polygon (upper from lastHist -> end, lower from end -> lastHist)
  const upperPoints = [
    `${xFor(lastHistIdx).toFixed(1)},${yFor(lastHistPt.price).toFixed(1)}`,
    ...fc.map((p, i) => `${xFor(hist.length + i).toFixed(1)},${yFor(p.max).toFixed(1)}`),
  ];
  const lowerPoints = [
    ...fc
      .slice()
      .reverse()
      .map(
        (p, revI) =>
          `${xFor(hist.length + (fc.length - 1 - revI)).toFixed(1)},${yFor(p.min).toFixed(1)}`
      ),
    `${xFor(lastHistIdx).toFixed(1)},${yFor(lastHistPt.price).toFixed(1)}`,
  ];
  const bandPath = `M ${upperPoints.join(' L ')} L ${lowerPoints.join(' L ')} Z`;

  // Grid ticks (5 horizontal lines)
  const yTicks = Array.from({ length: 5 }, (_, i) => {
    const val = yMin + ((yMax - yMin) * i) / 4;
    return { val, y: yFor(val) };
  });

  // X-axis label indices
  const xLabelIndices = [0, 7, 14, 21, 29, 33, 36];

  const activePoint = hoverIdx !== null ? combined[hoverIdx] : combined[combined.length - 1];

  const formatAxisVal = (v) => {
    if (asset.currency === 'USD') {
      return v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(1)}`;
    }
    return v >= 1000 ? v.toFixed(0) : v.toFixed(2);
  };

  return (
    <div className="w-full">
      {/* Interactive readout bar above chart */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-3">
          <span
            className={`px-2 py-0.5 rounded-md font-bold ${
              activePoint.type === 'forecast'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
            }`}
          >
            {activePoint.type === 'forecast' ? 'نطاق التوقع (AI)' : 'سعر تاريخي'}
          </span>
          <span className="font-bold text-slate-700 dark:text-slate-200">{activePoint.date}</span>
        </div>

        <div className="flex items-center gap-4 tabular-nums">
          {activePoint.type === 'history' ? (
            <div>
              <span className="text-slate-500 dark:text-slate-400 ml-1">الإغلاق:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">
                {formatAssetPrice(activePoint.price, asset.currency)}
              </span>
            </div>
          ) : (
            <>
              <div>
                <span className="text-slate-500 dark:text-slate-400 ml-1">الحد الأدنى:</span>
                <span className="font-bold text-rose-600 dark:text-rose-400">
                  {formatAssetPrice(activePoint.min, asset.currency)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 ml-1">المتوسط العادل:</span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                  {formatAssetPrice(activePoint.price, asset.currency)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 ml-1">الحد الأقصى:</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  {formatAssetPrice(activePoint.max, asset.currency)}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* SVG Chart */}
      <div className="relative w-full overflow-hidden" dir="ltr">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={asset.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={asset.color} stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="bandGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.34" />
            </linearGradient>
          </defs>

          {/* Forecast zone background tint */}
          <rect
            x={xFor(lastHistIdx)}
            y={padTop}
            width={xFor(combined.length - 1) - xFor(lastHistIdx)}
            height={plotH}
            className="fill-emerald-500/[0.04]"
          />

          {/* Horizontal Gridlines & Y labels */}
          {yTicks.map((t, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={t.y}
                x2={width - padRight}
                y2={t.y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={t.y + 4}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 text-[11px] font-medium tabular-nums"
              >
                {formatAxisVal(t.val)}
              </text>
            </g>
          ))}

          {/* Divider line between History and Forecast */}
          <line
            x1={xFor(lastHistIdx)}
            y1={padTop}
            x2={xFor(lastHistIdx)}
            y2={padTop + plotH}
            stroke="#10B981"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.65"
          />
          <text
            x={xFor(lastHistIdx) + 6}
            y={padTop + 14}
            className="fill-emerald-600 dark:fill-emerald-400 text-[10px] font-bold"
          >
            اليوم ▸ توقع 7 أيام
          </text>

          {/* Historical area + line */}
          <path d={histAreaPath} fill="url(#histGrad)" />
          <path
            d={histPath}
            fill="none"
            stroke={asset.color}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Confidence Interval Shaded Fan */}
          <path d={bandPath} fill="url(#bandGrad)" />

          {/* Forecast Mid dashed line */}
          <path
            d={fcMidPath}
            fill="none"
            stroke="#10B981"
            strokeWidth="2.6"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />

          {/* Current day anchor dot */}
          <circle
            cx={xFor(lastHistIdx)}
            cy={yFor(lastHistPt.price)}
            r="4.5"
            fill={asset.color}
            stroke="#fff"
            strokeWidth="2"
          />

          {/* Forecast end Min/Max markers */}
          <circle
            cx={xFor(combined.length - 1)}
            cy={yFor(fc[fc.length - 1].max)}
            r="3.5"
            fill="#10B981"
          />
          <circle
            cx={xFor(combined.length - 1)}
            cy={yFor(fc[fc.length - 1].min)}
            r="3.5"
            fill="#F43F5E"
          />

          {/* X-axis dates */}
          {xLabelIndices.map((idx) => (
            <text
              key={idx}
              x={xFor(idx)}
              y={height - 10}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[10px] font-medium"
            >
              {combined[idx]?.date}
            </text>
          ))}

          {/* Hover Crosshair */}
          {hoverIdx !== null && (
            <g>
              <line
                x1={xFor(hoverIdx)}
                y1={padTop}
                x2={xFor(hoverIdx)}
                y2={padTop + plotH}
                stroke="currentColor"
                className="text-slate-400 dark:text-slate-500"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle
                cx={xFor(hoverIdx)}
                cy={yFor(combined[hoverIdx].price)}
                r="5"
                fill={combined[hoverIdx].type === 'forecast' ? '#10B981' : asset.color}
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Invisible hover columns for crisp interaction */}
          {combined.map((pt, i) => {
            const colW = plotW / combined.length;
            return (
              <rect
                key={pt.idx}
                x={xFor(i) - colW / 2}
                y={padTop}
                width={colW}
                height={plotH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(i)}
              />
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-5 mt-2 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-4 h-0.5 rounded-full" style={{ backgroundColor: asset.color }} />
          <span>الأداء التاريخي (30 يوماً)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 border-t-2 border-dashed border-emerald-500" />
          <span>المسار العادل المتوقع</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-3 rounded-sm bg-emerald-500/25 border border-emerald-500/40" />
          <span>نطاق الثقة الإحصائي (Min – Max)</span>
        </div>
      </div>
    </div>
  );
}
