import React from 'react';
import {
  Radar,
  TrendingUp,
  TrendingDown,
  SlidersHorizontal,
  ArrowUpRight,
  ArrowDownRight,
  Cpu,
  ChevronDown,
} from 'lucide-react';
import { formatAssetPrice } from '../data/marketData';
import ForecastChart from './ForecastChart';

const SELECTABLE_IDS = ['gold', 'silver', 'aapl', 'tsla', 'btc', 'usd', 'oil'];

export default function ForecastsPage({
  liveAssets,
  selectedAssetId,
  setSelectedAssetId,
}) {
  const asset = liveAssets[selectedAssetId] || liveAssets.gold;
  const fc = asset.forecastNextWeek;

  const minDiffPct = (((fc.min - asset.price) / asset.price) * 100).toFixed(2);
  const maxDiffPct = (((fc.max - asset.price) / asset.price) * 100).toFixed(2);
  const midDiffPct = (((fc.mid - asset.price) / asset.price) * 100).toFixed(2);

  // Position of current price on range bar [min*0.98 .. max*1.02]
  const barLow = Math.min(asset.price, fc.min) * 0.992;
  const barHigh = Math.max(asset.price, fc.max) * 1.008;
  const span = barHigh - barLow || 1;
  const pctPos = (val) => Math.max(2, Math.min(98, ((val - barLow) / span) * 100));

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header & Asset Selector */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/12 text-amber-500 flex items-center justify-center border border-amber-500/25">
              <Radar className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                رادار التنبؤات السعرية (AI Price Forecasts)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                نطاق سعري عادل مرن للأسبوع القادم مدعوم بالتحليل الكلي والمتوسطات المتحركة
              </p>
            </div>
          </div>

          {/* Dropdown Selector */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="forecast-asset-select"
              className="text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0"
            >
              اختر الأصل:
            </label>
            <div className="relative min-w-[230px]">
              <select
                id="forecast-asset-select"
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 pl-9 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
              >
                {SELECTABLE_IDS.map((id) => {
                  const item = liveAssets[id];
                  return (
                    <option key={id} value={id}>
                      {item.name} ({item.ticker})
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="pointer-events-none w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Quick Asset Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          {SELECTABLE_IDS.map((id) => {
            const item = liveAssets[id];
            const active = id === selectedAssetId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedAssetId(id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-emerald-500/20 dark:text-emerald-300 border-slate-900 dark:border-emerald-500/40 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-amber-500/40'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.shortName}</span>
                <span className="tabular-nums opacity-80">
                  {formatAssetPrice(item.price, item.currency)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Forecast Comparison Card + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Forecast Range Summary Card (4 cols) */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {asset.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                <Cpu className="w-3.5 h-3.5" />
                ثقة {fc.confidence}%
              </span>
            </div>

            {/* Current Price vs Next Week Fair Range */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                السعر الفوري الحالي ({asset.unit})
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">
                  {formatAssetPrice(asset.price, asset.currency)}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-extrabold tabular-nums ${
                    asset.change24h >= 0 ? 'text-emerald-500' : 'text-rose-500'
                  }`}
                >
                  {asset.change24h >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  {asset.change24h >= 0 ? '+' : ''}
                  {asset.change24h.toFixed(2)}% (24س)
                </span>
              </div>
            </div>

            {/* Fair Price Range Box */}
            <div className="rounded-xl bg-gradient-to-br from-emerald-500/10 via-transparent to-amber-500/10 border border-emerald-500/30 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                  النطاق السعري العادل المتوقع (الأسبوع القادم)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 tabular-nums">
                <div className="rounded-lg bg-white/80 dark:bg-slate-950/70 p-2.5 border border-slate-200/70 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    الحد الأدنى (Min)
                  </div>
                  <div className="text-base font-black text-slate-900 dark:text-white">
                    {formatAssetPrice(fc.min, asset.currency)}
                  </div>
                  <div
                    className={`text-[11px] font-bold ${
                      Number(minDiffPct) >= 0 ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {Number(minDiffPct) >= 0 ? '+' : ''}
                    {minDiffPct}%
                  </div>
                </div>

                <div className="rounded-lg bg-white/80 dark:bg-slate-950/70 p-2.5 border border-slate-200/70 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    الحد الأقصى (Max)
                  </div>
                  <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
                    {formatAssetPrice(fc.max, asset.currency)}
                  </div>
                  <div className="text-[11px] font-bold text-emerald-500">
                    +{maxDiffPct}%
                  </div>
                </div>
              </div>

              {/* Visual Range Bar */}
              <div className="pt-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                  <span>نقطة المنتصف العادلة:</span>
                  <span className="font-extrabold tabular-nums text-slate-800 dark:text-slate-200">
                    {formatAssetPrice(fc.mid, asset.currency)} ({Number(midDiffPct) >= 0 ? '+' : ''}
                    {midDiffPct}%)
                  </span>
                </div>
                <div className="relative h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden" dir="ltr">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-emerald-500 opacity-75"
                    style={{
                      left: `${pctPos(fc.min)}%`,
                      width: `${Math.max(8, pctPos(fc.max) - pctPos(fc.min))}%`,
                    }}
                  />
                  {/* Current Price Marker */}
                  <div
                    title="السعر الحالي"
                    className="absolute top-0 bottom-0 w-1 bg-slate-950 dark:bg-white shadow"
                    style={{ left: `${pctPos(asset.price)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>الخط العمودي يوضح موقع السعر الحالي مقارنة بالنطاق المتوقع</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trend & Technical Snapshot */}
          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">التوجه العام:</span>
              <span className="font-extrabold text-slate-900 dark:text-white">{fc.trend}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">المتوسط (7 أيام):</span>
              <span className="font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatAssetPrice(asset.ma7, asset.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Historical + Confidence Interval Chart (8 cols) */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                المسار التاريخي + منطقة الثقة المستقبلية — {asset.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                مرّر المؤشر فوق الرسم البياني لاستعراض الأسعار اليومية ونطاق التوقع المظلل
              </p>
            </div>
          </div>
          <ForecastChart asset={asset} />
        </div>
      </div>

      {/* Key Drivers Section */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/12 text-emerald-500 flex items-center justify-center">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              العوامل الرئيسية المؤثرة على التوقع (Key Drivers)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              أبرز المتغيرات الاقتصادية والفنية التي اعتمد عليها نموذج الذكاء الاصطناعي لتحديد النطاق العادل
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {asset.drivers.map((drv, index) => (
            <div
              key={index}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {drv.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {drv.detail}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold shrink-0 ${
                    drv.positive
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                      : 'bg-rose-500/12 text-rose-700 dark:text-rose-400 border border-rose-500/25'
                  }`}
                >
                  {drv.positive ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  {drv.impact}
                </span>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                  وزن التأثير في النموذج:
                </span>
                <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      drv.positive ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.abs(parseInt(drv.weight, 10)) * 2)}%` }}
                  />
                </div>
                <span
                  className={`text-xs font-black tabular-nums ${
                    drv.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                  }`}
                >
                  {drv.weight}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
