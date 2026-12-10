import React, { useState } from 'react';
import {
  Activity,
  Award,
  TrendingUp,
  Database,
  ShieldAlert,
  CheckCircle2,
  Layers,
  Info,
} from 'lucide-react';
import { MODEL_TRANSPARENCY, formatAssetPrice } from '../data/marketData';

const COMPARE_IDS = ['gold', 'usd', 'silver', 'aapl', 'tsla', 'btc', 'oil'];

export default function AnalyticsPage({ liveAssets }) {
  const [activeAssets, setActiveAssets] = useState(['gold', 'usd', 'aapl', 'btc', 'silver']);
  const [kpiFocusId, setKpiFocusId] = useState('gold');
  const [hoverDayIdx, setHoverDayIdx] = useState(null);

  const toggleAsset = (id) => {
    setActiveAssets((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  // Compute KPI summaries
  const focusedAsset = liveAssets[kpiFocusId] || liveAssets.gold;
  const allAssets = COMPARE_IDS.map((id) => liveAssets[id]);
  const bestPerforming = [...allAssets].sort((a, b) => b.change30d - a.change30d)[0];
  const lowestVolatility = [...allAssets].sort(
    (a, b) => a.volatilityIndex - b.volatilityIndex
  )[0];

  // Build normalized Base=100 (or % return from day 0) series for 30 days
  const normalizedMap = {};
  COMPARE_IDS.forEach((id) => {
    const series = liveAssets[id].history30d;
    const base = series[0].price;
    normalizedMap[id] = series.map((pt) => ({
      date: pt.date,
      pctReturn: Number((((pt.price - base) / base) * 100).toFixed(2)),
    }));
  });

  // Chart SVG dimensions
  const width = 800;
  const height = 320;
  const padLeft = 54;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const visibleReturns = activeAssets.flatMap((id) =>
    normalizedMap[id].map((p) => p.pctReturn)
  );
  const minRet = Math.min(-4, ...visibleReturns);
  const maxRet = Math.max(8, ...visibleReturns);
  const padVal = (maxRet - minRet) * 0.12;
  const yMin = minRet - padVal;
  const yMax = maxRet + padVal;

  const daysCount = 30;
  const xFor = (i) => padLeft + (i / (daysCount - 1)) * plotW;
  const yFor = (val) => padTop + plotH - ((val - yMin) / (yMax - yMin)) * plotH;

  const yTicks = Array.from({ length: 5 }, (_, i) => {
    const v = yMin + ((yMax - yMin) * i) / 4;
    return { val: v, y: yFor(v) };
  });

  const activeDay = hoverDayIdx !== null ? hoverDayIdx : daysCount - 1;
  const activeDateLabel = normalizedMap.gold[activeDay]?.date;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Interactive KPI Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              مؤشرات الأداء والمخاطر التفاعلية (Market KPIs)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              اختر أي أصل لتحديث مؤشرات التذبذب والمتوسط المتحرك لـ 30 يوماً فورياً
            </p>
          </div>
          <select
            aria-label="تحديد الأصل لمؤشرات الأداء"
            value={kpiFocusId}
            onChange={(e) => setKpiFocusId(e.target.value)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
          >
            {COMPARE_IDS.map((id) => (
              <option key={id} value={id}>
                تحليل KPI: {liveAssets[id].name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* KPI 1: Volatility Index */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                مؤشر التذبذب ({focusedAsset.shortName})
              </span>
              <Activity className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
              {focusedAsset.volatilityIndex.toFixed(1)}%
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              الأقل تذبذباً بالسوق: <strong className="text-emerald-500">{lowestVolatility.shortName}</strong> ({lowestVolatility.volatilityIndex}%)
            </p>
          </div>

          {/* KPI 2: 30-Day Moving Average */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                المتوسط المتحرك 30 يوماً ({focusedAsset.shortName})
              </span>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
              {formatAssetPrice(focusedAsset.ma30, focusedAsset.currency)}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              السعر الحالي{' '}
              <strong
                className={
                  focusedAsset.price >= focusedAsset.ma30
                    ? 'text-emerald-500'
                    : 'text-rose-500'
                }
              >
                {focusedAsset.price >= focusedAsset.ma30 ? 'أعلى من' : 'أدنى من'}
              </strong>{' '}
              المتوسط الشهري بنسبة{' '}
              <span className="tabular-nums font-bold">
                {(((focusedAsset.price - focusedAsset.ma30) / focusedAsset.ma30) * 100).toFixed(1)}%
              </span>
            </p>
          </div>

          {/* KPI 3: Best Performing Asset */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                الأصل الأفضل أداءً (30 يوماً)
              </span>
              <Award className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {bestPerforming.name}
            </div>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-extrabold mt-1 tabular-nums">
              +{bestPerforming.change30d.toFixed(2)}% خلال آخر شهر
            </p>
          </div>

          {/* KPI 4: Model Coverage */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                دقة النطاق العادل (AI Backtest)
              </span>
              <CheckCircle2 className="w-4 h-4 text-sky-500" />
            </div>
            <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
              88.4%
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              نسبة تحقق الأسعار داخل نطاق Min–Max الأسبوعي
            </p>
          </div>
        </div>
      </section>

      {/* Multi-Asset Comparison Chart */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              مقارنة العائد التراكمي متعدد الأصول (Multi-Asset Normalized Comparison — 30 يوماً)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              تطبيع نسبة التغير المئوية من نقطة الصفر للمقارنة العادلة بين العملات والسلع والأسهم والكريبتو
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {COMPARE_IDS.map((id) => {
              const item = liveAssets[id];
              const isOn = activeAssets.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleAsset(id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                    isOn
                      ? 'bg-slate-900 text-white dark:bg-slate-800 border-slate-700'
                      : 'bg-slate-100 dark:bg-slate-900/40 text-slate-400 border-slate-200 dark:border-slate-800 opacity-60'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Readout Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-800 text-xs">
          <span className="font-extrabold text-slate-700 dark:text-slate-200">
            التاريخ: {activeDateLabel}
          </span>
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            {activeAssets.map((id) => {
              const pt = normalizedMap[id][activeDay];
              const isPos = pt.pctReturn >= 0;
              return (
                <div key={id} className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: liveAssets[id].color }}
                  />
                  <span className="font-bold text-slate-600 dark:text-slate-300">
                    {liveAssets[id].shortName}:
                  </span>
                  <span
                    className={`font-extrabold ${
                      isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                    }`}
                  >
                    {isPos ? '+' : ''}
                    {pt.pctReturn}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* SVG Chart */}
        <div className="w-full overflow-hidden" dir="ltr">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto select-none"
            onMouseLeave={() => setHoverDayIdx(null)}
          >
            {/* Zero baseline */}
            <line
              x1={padLeft}
              y1={yFor(0)}
              x2={width - padRight}
              y2={yFor(0)}
              stroke="currentColor"
              className="text-slate-400 dark:text-slate-600"
              strokeWidth="1.2"
            />

            {yTicks.map((t, idx) => (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={t.y}
                  x2={width - padRight}
                  y2={t.y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeDasharray="3 4"
                />
                <text
                  x={padLeft - 8}
                  y={t.y + 4}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px] tabular-nums"
                >
                  {t.val >= 0 ? '+' : ''}
                  {t.val.toFixed(1)}%
                </text>
              </g>
            ))}

            {/* Curves */}
            {activeAssets.map((id) => {
              const pts = normalizedMap[id];
              const path = pts
                .map(
                  (p, i) =>
                    `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(p.pctReturn).toFixed(1)}`
                )
                .join(' ');
              return (
                <path
                  key={id}
                  d={path}
                  fill="none"
                  stroke={liveAssets[id].color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}

            {/* X Labels */}
            {[0, 6, 12, 18, 24, 29].map((idx) => (
              <text
                key={idx}
                x={xFor(idx)}
                y={height - 10}
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 text-[10px]"
              >
                {normalizedMap.gold[idx]?.date}
              </text>
            ))}

            {/* Hover crosshair */}
            {hoverDayIdx !== null && (
              <line
                x1={xFor(hoverDayIdx)}
                y1={padTop}
                x2={xFor(hoverDayIdx)}
                y2={padTop + plotH}
                stroke="currentColor"
                className="text-slate-400"
                strokeDasharray="2 2"
              />
            )}

            {/* Hover columns */}
            {normalizedMap.gold.map((_, i) => {
              const colW = plotW / daysCount;
              return (
                <rect
                  key={i}
                  x={xFor(i) - colW / 2}
                  y={padTop}
                  width={colW}
                  height={plotH}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoverDayIdx(i)}
                />
              );
            })}
          </svg>
        </div>
      </section>

      {/* Transparency Card: كيف نحسب التوقعات؟ */}
      <section className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-white via-slate-50 to-emerald-50/30 dark:from-[#0b162c] dark:via-[#0b162c] dark:to-emerald-950/20 p-6 sm:p-7 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/30">
            <Info className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              كيف نحسب التوقعات؟ (منهجية الذكاء الاصطناعي والشفافية)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              نلتزم بالشفافية الكاملة في مصادر البيانات ومعايير تقييم الدقة قبل تقديم أي توصية استثمارية
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Data Sources & Pipeline (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-500" />
              <span>مصادر البيانات الموثوقة (Data Sources)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MODEL_TRANSPARENCY.sources.map((src) => (
                <div
                  key={src.name}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {src.name}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
                      {src.latency}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {src.role}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 space-y-2.5">
              <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-500" />
                <span>خطوات معالجة النموذج التنبؤي:</span>
              </h4>
              <ol className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside">
                {MODEL_TRANSPARENCY.pipelineSteps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Model Accuracy Metrics (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
              مؤشرات دقة النموذج التاريخية (Backtesting)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {MODEL_TRANSPARENCY.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {m.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {m.note}
                    </div>
                  </div>
                  <div className="text-lg font-black tabular-nums text-emerald-600 dark:text-emerald-400 shrink-0">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Financial Disclaimer */}
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-slate-700 dark:text-amber-100/90">
            <strong className="font-extrabold block mb-0.5 text-amber-700 dark:text-amber-300">
              إخلاء مسؤولية مالية (Financial Disclaimer):
            </strong>
            التوصيات والنطاقات السعرية المعروضة في منصة &laquo;مستشار الاستثمار والادخار الذكي&raquo; تستند إلى نماذج إحصائية وتحليل بيانات تاريخية بغرض التوعية ودعم اتخاذ القرار، ولا تُعد نصيحة مالية ملزمة أو ضماناً للعائد المستقبلي. تنطوي الأسواق المالية على مخاطر تقلب الأسعار، ويُنصح دائماً بمراعاة أهدافك الشخصية وتنويع محفظتك قبل تنفيذ أي قرار استثماري.
          </div>
        </div>
      </section>
    </div>
  );
}
