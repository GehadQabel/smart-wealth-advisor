import React, { useState } from 'react';
import {
  Calculator,
  PieChart as PieChartIcon,
  Coins,
  TrendingUp,
  ShieldCheck,
  Scale,
  Flame,
} from 'lucide-react';
import {
  WHAT_IF_TIMEFRAMES,
  RISK_PROFILES,
  formatEGP,
} from '../data/marketData';

const PRESET_AMOUNTS = [25000, 50000, 100000, 250000, 500000];

export default function SimulatorsPage() {
  // Tool 1: What-If Simulator State
  const [whatIfAmount, setWhatIfAmount] = useState(100000);
  const [timeframeId, setTimeframeId] = useState('1y');

  // Tool 2: Smart Portfolio Allocator State
  const [budget, setBudget] = useState(150000);
  const [riskProfileId, setRiskProfileId] = useState('balanced');
  const [hoveredSlice, setHoveredSlice] = useState(null);

  const timeframe = WHAT_IF_TIMEFRAMES[timeframeId];
  const validAmount = Math.max(0, Number(whatIfAmount) || 0);
  const whatIfResults = timeframe.assets.map((item) => {
    const profit = validAmount * (item.roiPct / 100);
    const total = validAmount + profit;
    return { ...item, profit, total };
  });
  const maxTotal = Math.max(...whatIfResults.map((r) => r.total), 1);

  const profile = RISK_PROFILES[riskProfileId];
  const validBudget = Math.max(0, Number(budget) || 0);

  // Donut chart math
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;
  const donutSlices = profile.allocations.map((alloc, idx) => {
    const dashLen = (alloc.pct / 100) * circumference;
    const dashOffset = -(cumulativePct / 100) * circumference;
    cumulativePct += alloc.pct;
    return {
      ...alloc,
      idx,
      dashLen,
      dashOffset,
      egpValue: (validBudget * alloc.pct) / 100,
    };
  });

  const activeSlice = hoveredSlice !== null ? donutSlices[hoveredSlice] : null;

  const riskIcons = {
    safe: ShieldCheck,
    balanced: Scale,
    bold: Flame,
  };

  return (
    <div className="space-y-8 animate-fade-up">
      {/* TOOL 1: What-If Simulator */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/12 text-amber-500 flex items-center justify-center border border-amber-500/25">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                الأداة الأولى: حاسبة &laquo;لو كنت استثمرت&raquo; (What-If Simulator)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                اكتشف القيمة الفعلية والربح الصافي بالجنيه المصري عند مقارنة الذهب، الدولار، الأسهم العالمية، والفضة
              </p>
            </div>
          </div>

          {/* Timeframe Selector */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
            {Object.values(WHAT_IF_TIMEFRAMES).map((tf) => {
              const active = tf.id === timeframeId;
              return (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setTimeframeId(tf.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tf.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Amount Input + Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <label
                htmlFor="what-if-amount"
                className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
              >
                المبلغ المستثمر بالجنيه المصري (EGP)
              </label>
              <div className="relative">
                <input
                  id="what-if-amount"
                  type="number"
                  min={1000}
                  step={5000}
                  value={whatIfAmount}
                  onChange={(e) => setWhatIfAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 pl-14 text-lg font-black tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400">
                  ج.م
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setWhatIfAmount(amt)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold tabular-nums cursor-pointer border transition-all ${
                      Number(whatIfAmount) === amt
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                        : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-amber-500/30'
                    }`}
                  >
                    {amt.toLocaleString('en-US')}
                  </button>
                ))}
              </div>
            </div>

            {/* Best Winner Summary */}
            <div className="rounded-xl bg-gradient-to-br from-emerald-500/12 to-amber-500/10 border border-emerald-500/30 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                <TrendingUp className="w-4 h-4" />
                <span>الأصل الأعلى عائداً خلال {timeframe.label}</span>
              </div>
              <div className="text-base font-black text-slate-900 dark:text-white">
                {whatIfResults[0].name}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                حقّق صافي ربح{' '}
                <strong className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                  +{formatEGP(whatIfResults[0].profit)}
                </strong>{' '}
                لتصل القيمة الإجمالية إلى{' '}
                <strong className="tabular-nums text-slate-900 dark:text-white">
                  {formatEGP(whatIfResults[0].total)}
                </strong>{' '}
                ({timeframe.subtitle}).
              </p>
            </div>
          </div>

          {/* Comparative Bar Chart + Exact Profit Cards (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-800 dark:text-slate-200">
                  مقارنة القيمة النهائية والربح الصافي ({timeframe.label})
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  رأس المال الأصلي: <strong className="tabular-nums">{formatEGP(validAmount)}</strong>
                </span>
              </div>

              <div className="space-y-4">
                {whatIfResults.map((res) => {
                  const totalWidthPct = (res.total / maxTotal) * 100;
                  const principalSharePct = res.total > 0 ? (validAmount / res.total) * 100 : 100;
                  return (
                    <div key={res.id} className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: res.color }}
                          />
                          <span className="font-extrabold text-slate-900 dark:text-white">
                            {res.name}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            تذبذب: {res.volatility}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 tabular-nums">
                          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                            +{formatEGP(res.profit)} (+{res.roiPct}%)
                          </span>
                          <span className="text-sm font-black text-slate-900 dark:text-white">
                            {formatEGP(res.total)}
                          </span>
                        </div>
                      </div>

                      {/* Comparative Stacked Bar: Principal + Profit */}
                      <div className="h-6 w-full rounded-lg bg-slate-200/80 dark:bg-slate-800/90 overflow-hidden p-0.5">
                        <div
                          className="h-full rounded-md flex overflow-hidden transition-all duration-500"
                          style={{ width: `${Math.max(8, totalWidthPct)}%` }}
                        >
                          <div
                            title="رأس المال الأصلي"
                            className="h-full bg-slate-400/65 dark:bg-slate-600"
                            style={{ width: `${principalSharePct}%` }}
                          />
                          <div
                            title="صافي الربح"
                            className="h-full transition-all duration-500"
                            style={{
                              width: `${100 - principalSharePct}%`,
                              backgroundColor: res.color,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-slate-400/65 dark:bg-slate-600" />
                  <span>رأس المال الأساسي</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-amber-500" />
                  <span>الربح المحقق لكل أصل</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TOOL 2: Smart Portfolio Allocator */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/12 text-emerald-500 flex items-center justify-center border border-emerald-500/25">
              <PieChartIcon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                الأداة الثانية: موزّع المحفظة الذكي (Smart Portfolio Allocator)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                أدخل ميزانيتك واختر مستوى المخاطرة المناسب للحصول على توزيع مثالي مدعوم بنموذج التوازن الكمي
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Controls & Profile Selection (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <label
                htmlFor="portfolio-budget"
                className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
              >
                إجمالي ميزانية الاستثمار (جنيه مصري)
              </label>
              <div className="relative">
                <input
                  id="portfolio-budget"
                  type="number"
                  min={5000}
                  step={5000}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 pl-14 text-lg font-black tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400">
                  ج.م
                </span>
              </div>
            </div>

            {/* Risk Profile Selector */}
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                اختر ملف المخاطرة (Risk Profile):
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {Object.values(RISK_PROFILES).map((rp) => {
                  const active = rp.id === riskProfileId;
                  const Icon = riskIcons[rp.id];
                  return (
                    <button
                      key={rp.id}
                      type="button"
                      onClick={() => {
                        setRiskProfileId(rp.id);
                        setHoveredSlice(null);
                      }}
                      className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                        active
                          ? 'bg-slate-900 text-white dark:bg-emerald-500/20 dark:text-emerald-300 border-slate-900 dark:border-emerald-500/50 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-500/40'
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 ${
                          active ? 'text-amber-400' : 'text-slate-400'
                        }`}
                      />
                      <span className="text-xs font-extrabold">
                        {rp.id === 'safe' ? 'آمن' : rp.id === 'balanced' ? 'متوازن' : 'جريء'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Profile Metrics */}
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  {profile.label}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                  Sharpe: {profile.sharpeScore}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {profile.description}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">
                    العائد السنوي المتوقع
                  </span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {profile.expectedAnnualReturn}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">
                    أقصى تراجع تاريخي
                  </span>
                  <span className="font-black text-rose-500 tabular-nums">
                    {profile.maxDrawdown}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Donut Chart + Breakdown List (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Donut SVG */}
            <div className="md:col-span-5 flex flex-col items-center justify-center relative">
              <svg viewBox="0 0 210 210" className="w-52 h-52 -rotate-90">
                <circle
                  cx="105"
                  cy="105"
                  r={radius}
                  fill="transparent"
                  stroke="currentColor"
                  className="text-slate-100 dark:text-slate-800/70"
                  strokeWidth="26"
                />
                {donutSlices.map((slice) => {
                  const isHovered = hoveredSlice === slice.idx;
                  return (
                    <circle
                      key={slice.name}
                      cx="105"
                      cy="105"
                      r={radius}
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth={isHovered ? 31 : 26}
                      strokeDasharray={`${slice.dashLen} ${circumference}`}
                      strokeDashoffset={slice.dashOffset}
                      className="transition-all duration-300 cursor-pointer"
                      onMouseEnter={() => setHoveredSlice(slice.idx)}
                      onMouseLeave={() => setHoveredSlice(null)}
                    />
                  );
                })}
              </svg>

              {/* Center label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6">
                {activeSlice ? (
                  <>
                    <span className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                      {activeSlice.pct}%
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300 line-clamp-2 max-w-[110px]">
                      {activeSlice.name}
                    </span>
                  </>
                ) : (
                  <>
                    <Coins className="w-5 h-5 text-amber-400 mb-1" />
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      إجمالي المحفظة
                    </span>
                    <span className="text-sm font-black tabular-nums text-slate-900 dark:text-white">
                      {formatEGP(validBudget)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Allocation Breakdown Rows */}
            <div className="md:col-span-7 space-y-2.5">
              {donutSlices.map((slice) => {
                const isHovered = hoveredSlice === slice.idx;
                return (
                  <div
                    key={slice.name}
                    onMouseEnter={() => setHoveredSlice(slice.idx)}
                    onMouseLeave={() => setHoveredSlice(null)}
                    className={`rounded-xl border px-3.5 py-2.5 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isHovered
                        ? 'border-amber-500/60 bg-amber-500/5 dark:bg-slate-800/90'
                        : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                        {slice.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 tabular-nums">
                      <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                        {formatEGP(slice.egpValue)}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-md text-xs font-black text-white"
                        style={{ backgroundColor: slice.color }}
                      >
                        {slice.pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
