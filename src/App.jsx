import React, { useState, useEffect } from 'react';
import { ASSETS } from './data/marketData';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import ForecastsPage from './components/ForecastsPage';
import SimulatorsPage from './components/SimulatorsPage';
import AnalyticsPage from './components/AnalyticsPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedAssetId, setSelectedAssetId] = useState('gold');
  const [darkMode, setDarkMode] = useState(true);
  const [isLiveRunning, setIsLiveRunning] = useState(true);
  const [liveAssets, setLiveAssets] = useState(ASSETS);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Simulated real-time micro-ticks for the live ticker
  useEffect(() => {
    if (!isLiveRunning) return;
    const timer = setInterval(() => {
      setLiveAssets((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          const item = next[key];
          const base = ASSETS[key].price;
          const maxJitter = key === 'btc' || key === 'tsla' ? 0.0022 : 0.0008;
          const delta = (Math.random() - 0.49) * maxJitter;
          const rawPrice = Math.max(base * 0.985, Math.min(base * 1.015, item.price * (1 + delta)));
          const roundedPrice =
            item.currency === 'USD' && rawPrice >= 1000
              ? Math.round(rawPrice)
              : item.currency === 'EGP' && rawPrice >= 100
              ? Math.round(rawPrice)
              : Number(rawPrice.toFixed(2));

          const newChange24h = Number(
            (ASSETS[key].change24h + ((roundedPrice - base) / base) * 100).toFixed(2)
          );

          next[key] = {
            ...item,
            price: roundedPrice,
            change24h: newChange24h,
          };
        });
        return next;
      });
    }, 3500);

    return () => clearInterval(timer);
  }, [isLiveRunning]);

  const handleInspectForecast = (assetId) => {
    setSelectedAssetId(assetId);
    setActiveTab('forecasts');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060d1b] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        liveAssets={liveAssets}
        isLiveRunning={isLiveRunning}
        setIsLiveRunning={setIsLiveRunning}
        onSelectAssetFromTicker={handleInspectForecast}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'home' && (
          <HomePage
            liveAssets={liveAssets}
            onNavigate={handleNavigate}
            onInspectForecast={handleInspectForecast}
          />
        )}

        {activeTab === 'forecasts' && (
          <ForecastsPage
            liveAssets={liveAssets}
            selectedAssetId={selectedAssetId}
            setSelectedAssetId={setSelectedAssetId}
          />
        )}

        {activeTab === 'simulators' && <SimulatorsPage />}

        {activeTab === 'analytics' && <AnalyticsPage liveAssets={liveAssets} />}
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-[#050b17]/80 py-5 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>مستشار الاستثمار والادخار الذكي — Smart Wealth &amp; Investment Advisor</span>
          </div>
          <div className="flex items-center gap-4">
            <span>البيانات المرجعية: Yahoo Finance &amp; ExchangeRate-API</span>
            <button
              type="button"
              onClick={() => handleNavigate('analytics')}
              className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
            >
              منهجية التوقعات وإخلاء المسؤولية
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
