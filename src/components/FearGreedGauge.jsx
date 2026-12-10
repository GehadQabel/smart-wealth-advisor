import React from 'react';
import { Gauge } from 'lucide-react';

export default function FearGreedGauge({ data }) {
  const { score, label, previousWeek, previousMonth, summary, factors } = data;

  // Semi-circle geometry (in LTR coordinate space inside SVG)
  const cx = 140;
  const cy = 128;
  const r = 98;
  // Angle from 180 deg (left, score=0) to 0 deg (right, score=100)
  const angleDeg = 180 - (score / 100) * 180;
  const angleRad = (angleDeg * Math.PI) / 180;
  const needleLen = 78;
  const nx = cx + needleLen * Math.cos(angleRad);
  const ny = cy - needleLen * Math.sin(angleRad);

  // Helper for colored arc segments
  const describeArc = (startScore, endScore) => {
    const a1 = (180 - (startScore / 100) * 180) * (Math.PI / 180);
    const a2 = (180 - (endScore / 100) * 180) * (Math.PI / 180);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy - r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2);
    const y2 = cy - r * Math.sin(a2);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };

  const segments = [
    { from: 0, to: 24, color: '#EF4444', name: 'خوف شديد' },
    { from: 25, to: 44, color: '#F97316', name: 'خوف' },
    { from: 45, to: 55, color: '#EAB308', name: 'محايد' },
    { from: 56, to: 75, color: '#22C55E', name: 'طمع' },
    { from: 76, to: 100, color: '#10B981', name: 'طمع شديد' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 sm:p-6 shadow-sm flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Gauge className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              مؤشر الخوف والطمع
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Fear &amp; Greed Market Sentiment (0–100)
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
          {label}
        </span>
      </div>

      {/* Gauge SVG */}
      <div className="relative flex flex-col items-center my-1" dir="ltr">
        <svg viewBox="0 0 280 155" className="w-full max-w-[280px] overflow-visible">
          {/* Background track */}
          <path
            d={describeArc(0, 100)}
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="18"
            strokeLinecap="round"
          />
          {/* Colored segments */}
          {segments.map((seg) => (
            <path
              key={seg.name}
              d={describeArc(seg.from + 0.8, seg.to - 0.8)}
              fill="none"
              stroke={seg.color}
              strokeWidth="16"
              strokeLinecap="butt"
              opacity={0.9}
            />
          ))}
          {/* Labels 0 / 50 / 100 */}
          <text
            x="28"
            y="148"
            textAnchor="middle"
            className="fill-slate-400 dark:fill-slate-500 text-[10px] font-bold"
          >
            0
          </text>
          <text
            x="140"
            y="18"
            textAnchor="middle"
            className="fill-slate-400 dark:fill-slate-500 text-[10px] font-bold"
          >
            50
          </text>
          <text
            x="252"
            y="148"
            textAnchor="middle"
            className="fill-slate-400 dark:fill-slate-500 text-[10px] font-bold"
          >
            100
          </text>

          {/* Needle */}
          <line
            x1={cx}
            y1={cy}
            x2={nx}
            y2={ny}
            stroke="currentColor"
            className="text-slate-900 dark:text-white transition-all duration-700"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle
            cx={cx}
            cy={cy}
            r="7"
            className="fill-slate-900 dark:fill-white"
          />
          <circle cx={cx} cy={cy} r="3" fill="#10B981" />
        </svg>

        <div className="-mt-3 text-center" dir="rtl">
          <div className="text-3xl font-black tabular-nums text-slate-900 dark:text-white">
            {score}
            <span className="text-sm font-semibold text-slate-400"> / 100</span>
          </div>
        </div>
      </div>

      {/* Historical comparison */}
      <div className="grid grid-cols-2 gap-2 my-3">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 px-3 py-2 text-center">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">الأسبوع الماضي</div>
          <div className="text-sm font-extrabold tabular-nums text-slate-800 dark:text-slate-200">
            {previousWeek} <span className="text-xs font-medium text-emerald-500">(+7)</span>
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 px-3 py-2 text-center">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">الشهر الماضي</div>
          <div className="text-sm font-extrabold tabular-nums text-slate-800 dark:text-slate-200">
            {previousMonth} <span className="text-xs font-medium text-emerald-500">(+15)</span>
          </div>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mb-3">
        {summary}
      </p>

      {/* Sub-factors */}
      <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
        {factors.map((f) => (
          <div key={f.name} className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-600 dark:text-slate-300 font-medium">{f.name}</span>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${f.value}%` }}
                />
              </div>
              <span className="font-bold tabular-nums text-slate-800 dark:text-slate-200 w-7 text-left">
                {f.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
