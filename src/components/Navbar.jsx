import React from 'react';
import {
  Sparkles,
  Radar,
  Calculator,
  LineChart,
  Sun,
  Moon,
  TrendingUp,
  TrendingDown,
  Radio,
  ShieldCheck,
} from 'lucide-react';
import { TICKER_IDS, formatAssetPrice } from '../data/marketData';

const NAV_TABS = [
  { id: 'home', label: 'الصفحة الرئيسية', sub: 'نبض السوق والتوصية', icon: Sparkles },
  { id: 'forecasts', label: 'رادار التنبؤات', sub: 'توقعات الذكاء الاصطناعي', icon: Radar },
  { id: 'simulators', label: 'أدوات المحاكاة', sub: 'لو كنت استثمرت والمحفظة', icon: Calculator },
  { id: 'analytics', label: 'تحليل السوق والشفافية', sub: 'المؤشرات ومنهجية النموذج', icon: LineChart },
];

export default function Navbar({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  liveAssets,
  isLiveRunning,
  setIsLiveRunning,
  onSelectAssetFromTicker,
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#081226]/92 backdrop-blur-xl shadow-sm">
      {/* Live Market Ticker Bar */}
      <div className="border-b border-slate-200/70 dark:border-slate-800/80 bg-slate-50/90 dark:bg-[#050b17]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsLiveRunning((prev) => !prev)}
              title={isLiveRunning ? 'إيقاف البث اللحظي مؤقتاً' : 'تشغيل البث اللحظي'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                isLiveRunning
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLiveRunning ? 'bg-emerald-500 animate-live-dot' : 'bg-slate-400'
                }`}
              />
              <Radio className="w-3 h-3" />
              <span>{isLiveRunning ? 'مباشر' : 'متوقف'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar py-0.5 flex-1">
            {TICKER_IDS.map((id) => {
              const asset = liveAssets[id];
              const isUp = asset.change24h >= 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectAssetFromTicker(id)}
                  className="group flex items-center gap-2 px-3 py-1 rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 hover:border-amber-500/50 dark:hover:border-amber-400/40 transition-all shrink-0 cursor-pointer shadow-2xs"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: asset.color }}
                  />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    {asset.shortName}
                  </span>
                  <span className="text-xs font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {formatAssetPrice(asset.price, asset.currency)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-0.5 text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
                      isUp
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-500/12 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {isUp ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {isUp ? '+' : ''}
                    {asset.change24h.toFixed(2)}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <div
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-emerald-500 p-[1.5px] shadow-md shadow-amber-500/15">
            <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              مستشار الاستثمار والادخار الذكي
            </h1>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Smart Wealth &amp; Investment Advisor • AI FinTech
            </p>
          </div>
        </div>

        {/* 4 Interactive Tabs */}
        <nav
          aria-label="التنقل الرئيسي"
          className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-gradient-to-l dark:from-emerald-500/20 dark:to-amber-500/15 dark:text-white border-slate-900 dark:border-emerald-500/40 shadow-sm'
                    : 'bg-transparent text-slate-600 dark:text-slate-300 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    active ? 'text-amber-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Theme Switcher */}
        <div className="order-2 lg:order-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label="تبديل المظهر"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700/80 bg-slate-100/80 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-500/50 transition-all cursor-pointer"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">الوضع الفاتح</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span className="hidden sm:inline">الوضع الداكن</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
