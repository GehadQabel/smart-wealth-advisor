import React from 'react';
import {
  Sparkles,
  ShieldAlert,
  TrendingUp,
  ArrowUpLeft,
  CheckCircle2,
  Radar,
  Calculator,
  Clock,
} from 'lucide-react';
import {
  AI_DAILY_RECOMMENDATION,
  FEAR_GREED_DATA,
  CATEGORY_SUMMARY_CARDS,
  formatAssetPrice,
} from '../data/marketData';
import FearGreedGauge from './FearGreedGauge';
import Sparkline from './Sparkline';

export default function HomePage({
  liveAssets,
  onNavigate,
  onInspectForecast,
}) {
  const rec = AI_DAILY_RECOMMENDATION;
  const goldAsset = liveAssets[rec.assetId];

  const accentMap = {
    amber: {
      badge: 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/25',
      stroke: '#F59E0B',
      ring: 'hover:border-amber-500/50',
    },
    emerald: {
      badge: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
      stroke: '#10B981',
      ring: 'hover:border-emerald-500/50',
    },
    sky: {
      badge: 'bg-sky-500/12 text-sky-700 dark:text-sky-400 border-sky-500/25',
      stroke: '#38BDF8',
      ring: 'hover:border-sky-500/50',
    },
    orange: {
      badge: 'bg-orange-500/12 text-orange-700 dark:text-orange-400 border-orange-500/25',
      stroke: '#F97316',
      ring: 'hover:border-orange-500/50',
    },
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero Grid: AI Daily Recommendation + Fear & Greed Gauge */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* AI Recommendation Card (7 cols) */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-2xl border border-amber-500/30 dark:border-amber-400/25 bg-gradient-to-br from-slate-900 via-[#0c1b36] to-[#081226] text-white p-6 sm:p-8 shadow-xl flex flex-col justify-between">
          {/* Subtle decorative glows */}
          <div className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-amber-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl" />

          <div className="relative z-10 space-y-5">
            {/* Top Badge & Timestamp */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-gradient-to-l from-amber-500/25 to-emerald-500/20 text-amber-300 border border-amber-400/35">
                <Sparkles className="w-4 h-4 text-amber-400" />
                {rec.badge}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                {rec.updatedAt}
              </span>
            </div>

            {/* Headline Asset */}
            <div>
              <p className="text-xs font-semibold text-emerald-400 mb-1">
                أفضل أصل للادخار الآمن اليوم حسب نموذج الذكاء الاصطناعي
              </p>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  {rec.headline}
                </h2>
                <div className="text-left">
                  <div className="text-xs text-slate-400">السعر الفوري الحالي</div>
                  <div className="text-2xl font-black tabular-nums text-amber-400">
                    {formatAssetPrice(goldAsset.price, goldAsset.currency)}
                    <span className="text-xs font-semibold text-slate-300 mr-1">/ جرام</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Recommendation Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-white/[0.06] border border-white/10 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>الاتجاه المتوقع</span>
                </div>
                <div className="text-sm font-extrabold text-emerald-400">
                  {rec.expectedTrend}
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.06] border border-white/10 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  <span>مستوى المخاطرة</span>
                </div>
                <div className="text-sm font-extrabold text-amber-300">
                  {rec.riskLevel}
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.06] border border-white/10 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
                  <span>النطاق العادل الأسبوعي</span>
                </div>
                <div className="text-sm font-extrabold tabular-nums text-white">
                  {rec.targetRange}
                </div>
              </div>
            </div>

            {/* Clear 2-Line "Why" Explanation */}
            <div className="rounded-xl bg-slate-950/60 border border-emerald-500/25 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-amber-400">
                  لماذا يوصي الذكاء الاصطناعي بهذا الأصل الآن؟
                </span>
                <span className="text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300">
                  ثقة النموذج: {rec.confidence}%
                </span>
              </div>
              <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-slate-200">
                <p>• {rec.whyLines[0]}</p>
                <p>• {rec.whyLines[1]}</p>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="relative z-10 flex flex-wrap items-center gap-3 mt-6 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => onInspectForecast('gold')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-gradient-to-l from-amber-400 to-amber-500 text-slate-950 hover:brightness-105 transition-all cursor-pointer shadow-md shadow-amber-500/20"
            >
              <Radar className="w-4 h-4" />
              <span>استعرض رادار توقعات الذهب</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('simulators')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-all cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-emerald-400" />
              <span>احسب عائدك في المحاكي</span>
            </button>
          </div>
        </div>

        {/* Fear & Greed Index Gauge (5 cols) */}
        <div className="lg:col-span-5">
          <FearGreedGauge data={FEAR_GREED_DATA} />
        </div>
      </section>

      {/* 30-Day Quick Performance Summary Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              ملخص أداء الأسواق خلال 30 يوماً
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              مقارنة سريعة بين المعادن، العملات، الأسهم العالمية، والعملات الرقمية — اضغط على أي بطاقة لفتح رادار التوقعات
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            <span>عرض المقارنة التفصيلية</span>
            <ArrowUpLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {CATEGORY_SUMMARY_CARDS.map((card) => {
            const asset = liveAssets[card.assetId];
            const style = accentMap[card.accent];
            const isPos = asset.change30d >= 0;

            return (
              <div
                key={card.id}
                onClick={() => onInspectForecast(card.assetId)}
                className={`group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b162c] p-5 shadow-sm transition-all cursor-pointer hover:-translate-y-0.5 hover:shadow-md ${style.ring}`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors">
                      {card.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {card.subtitle}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums border ${
                      isPos
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                        : 'bg-rose-500/12 text-rose-700 dark:text-rose-400 border-rose-500/25'
                    }`}
                  >
                    {isPos ? '+' : ''}
                    {asset.change30d.toFixed(2)}% (30ي)
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <div className="text-xl font-black tabular-nums text-slate-900 dark:text-white">
                    {formatAssetPrice(asset.price, asset.currency)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {card.unit}
                  </div>
                </div>

                <div className="my-2">
                  <Sparkline data={asset.history30d} color={style.stroke} height={46} />
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-slate-600 dark:text-slate-300">{card.note}</span>
                  <ArrowUpLeft className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 shrink-0" />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
