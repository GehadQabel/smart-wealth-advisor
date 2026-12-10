// Realistic Egyptian & Global Market Data + AI Forecasting Model Outputs
// Grounded in realistic EGP & USD market levels with deterministic 30-day & 90-day series

export const CURRENCY_META = {
  EGP: { symbol: 'ج.م', code: 'EGP', label: 'جنيه مصري' },
  USD: { symbol: '$', code: 'USD', label: 'دولار أمريكي' },
};

// Helper to build smooth, realistic historical series ending at `endPrice`
function buildSeries(days, startPrice, endPrice, volatility, seed) {
  const result = [];
  const totalChange = endPrice - startPrice;
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  // Generate raw random walk first, then pin start & end cleanly
  const noise = [0];
  for (let i = 1; i < days; i++) {
    const wave = Math.sin(i * 0.45 + seed) * volatility * 0.55;
    const step = (rand() - 0.48) * volatility + wave;
    noise.push(noise[i - 1] + step);
  }
  const driftAdjust = noise[days - 1];

  const baseDate = new Date('2026-12-10T00:00:00');
  for (let i = 0; i < days; i++) {
    const t = i / (days - 1);
    const linear = startPrice + totalChange * t;
    const pinnedNoise = noise[i] - driftAdjust * t;
    const val = Math.max(startPrice * 0.65, linear + pinnedNoise);
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() - (days - 1 - i));
    const dateLabel = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
    result.push({
      dayIndex: i,
      date: dateLabel,
      isoDate: d.toISOString().slice(0, 10),
      price: Number(val.toFixed(2)),
    });
  }
  result[result.length - 1].price = endPrice;
  return result;
}

// Compute 7-day forecast fan (Min, Mid, Max) extending 7 days forward
function buildForecastFan(lastDateIso, currentPrice, minTarget, maxTarget) {
  const baseDate = new Date(lastDateIso + 'T00:00:00');
  const midTarget = (minTarget + maxTarget) / 2;
  const points = [];
  for (let i = 1; i <= 7; i++) {
    const progress = i / 7;
    // Slight sqrt widening for confidence interval cone
    const cone = Math.sqrt(progress);
    const mid = currentPrice + (midTarget - currentPrice) * progress;
    const halfSpread = ((maxTarget - minTarget) / 2) * cone;
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    points.push({
      dayOffset: i,
      date: d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }),
      mid: Number(mid.toFixed(2)),
      min: Number((mid - halfSpread).toFixed(2)),
      max: Number((mid + halfSpread).toFixed(2)),
    });
  }
  return points;
}

export const ASSETS = {
  gold: {
    id: 'gold',
    ticker: 'XAU/EGP',
    shortName: 'ذهب 24',
    name: 'الذهب عيار 24',
    englishName: 'Gold 24K (EGP/g)',
    category: 'المعادن النفيسة',
    categoryKey: 'gold',
    unit: 'ج.م / جرام',
    currency: 'EGP',
    price: 4685,
    change24h: 1.42,
    change30d: 6.85,
    volatilityIndex: 11.4,
    ma7: 4628,
    ma30: 4495,
    forecastNextWeek: {
      min: 4720,
      mid: 4795,
      max: 4865,
      confidence: 87,
      trend: 'صاعد مستقر',
      trendType: 'bullish',
      riskLevel: 'منخفض',
    },
    inTicker: true,
    color: '#F59E0B',
    history30d: buildSeries(30, 4385, 4685, 28, 101),
    drivers: [
      {
        title: 'توقعات خفض الفائدة الأمريكية وتراجع العوائد الحقيقية',
        detail: 'يدعم الطلب العالمي على الذهب كمخزن قيمة غير مدر للعائد.',
        impact: 'إيجابي قوي',
        weight: '+42%',
        positive: true,
      },
      {
        title: 'المتوسط المتحرك لـ 7 أيام (4,628 ج.م)',
        detail: 'السعر يتداول أعلى المتوسط الأسبوعي بزخم شراء مؤسسي واضح.',
        impact: 'دعم فني',
        weight: '+28%',
        positive: true,
      },
      {
        title: 'حساسية سعر الصرف المحلي (USD/EGP)',
        detail: 'استقرار الدولار محلياً يحد من القفزات المفاجئة ويحافظ على نمو متزن.',
        impact: 'محايد مائل للصعود',
        weight: '+18%',
        positive: true,
      },
      {
        title: 'مؤشر قوة الدولار العالمي (DXY)',
        detail: 'تماسك الدولار عند 104.2 نقطة قد يخلق مقاومة مؤقتة قرب 4,850 ج.م.',
        impact: 'ضغط طفيف',
        weight: '-12%',
        positive: false,
      },
    ],
  },
  usd: {
    id: 'usd',
    ticker: 'USD/EGP',
    shortName: 'دولار/جنيه',
    name: 'الدولار الأمريكي / الجنيه',
    englishName: 'USD / EGP',
    category: 'العملات الأجنبية',
    categoryKey: 'currencies',
    unit: 'ج.م',
    currency: 'EGP',
    price: 49.85,
    change24h: 0.18,
    change30d: 1.94,
    volatilityIndex: 4.8,
    ma7: 49.68,
    ma30: 49.22,
    forecastNextWeek: {
      min: 49.65,
      mid: 49.95,
      max: 50.35,
      confidence: 91,
      trend: 'عرضي مائل للصعود',
      trendType: 'neutral',
      riskLevel: 'منخفض جداً',
    },
    inTicker: true,
    color: '#10B981',
    history30d: buildSeries(30, 48.9, 49.85, 0.16, 202),
    drivers: [
      {
        title: 'تدفقات النقد الأجنبي وتحويلات المصريين بالخارج',
        detail: 'توازن العرض والطلب في السوق المصرفي يقلص التقلبات الحادة.',
        impact: 'استقرار نسبي',
        weight: '+38%',
        positive: true,
      },
      {
        title: 'أسعار النفط العالمية (خام برنت 74.20$)',
        detail: 'استقرار فاتورة الطاقة يخفف الضغط على ميزان المدفوعات.',
        impact: 'داعم للاستقرار',
        weight: '+26%',
        positive: true,
      },
      {
        title: 'المتوسط المتحرك لـ 7 أيام (49.68 ج.م)',
        detail: 'انحراف طفيف بنسبة +0.34% يعكس حركة تداول منظمة داخل القناة السعرية.',
        impact: 'اتجاه متزن',
        weight: '+22%',
        positive: true,
      },
      {
        title: 'موسم سداد الالتزامات الاستيرادية بنهاية الربع',
        detail: 'يرفع الطلب التجاري المرحلي بنسبة محدودة خلال الأسبوع المقبل.',
        impact: 'ضغط شرائي طفيف',
        weight: '-14%',
        positive: false,
      },
    ],
  },
  silver: {
    id: 'silver',
    ticker: 'XAG/EGP',
    shortName: 'فضة 999',
    name: 'الفضة عيار 999',
    englishName: 'Silver 999 (EGP/g)',
    category: 'المعادن النفيسة',
    categoryKey: 'gold',
    unit: 'ج.م / جرام',
    currency: 'EGP',
    price: 56.4,
    change24h: -0.64,
    change30d: 4.15,
    volatilityIndex: 18.6,
    ma7: 56.15,
    ma30: 54.8,
    forecastNextWeek: {
      min: 55.4,
      mid: 57.6,
      max: 59.5,
      confidence: 81,
      trend: 'صاعد بتذبذب متوسط',
      trendType: 'bullish',
      riskLevel: 'متوسط',
    },
    inTicker: true,
    color: '#94A3B8',
    history30d: buildSeries(30, 54.15, 56.4, 0.85, 303),
    drivers: [
      {
        title: 'نمو الطلب الصناعي في الطاقة الشمسية والإلكترونيات',
        detail: 'العجز الهيكلي في المعروض العالمي يدعم السعر على المدى المتوسط.',
        impact: 'محفز صعودي',
        weight: '+39%',
        positive: true,
      },
      {
        title: 'نسبة الذهب إلى الفضة (Gold/Silver Ratio ~83x)',
        detail: 'اتساع الفجوة التاريخية يجعل الفضة مقومة بأقل من قيمتها العادلة نسبياً.',
        impact: 'فرصة قيمة',
        weight: '+31%',
        positive: true,
      },
      {
        title: 'المتوسط المتحرك لـ 7 أيام (56.15 ج.م)',
        detail: 'ارتداد متكرر من مستوى الدعم 55.20 ج.م يعزز فرص الاختراق.',
        impact: 'إشارة فنية',
        weight: '+16%',
        positive: true,
      },
      {
        title: 'تباطؤ مؤشر التصنيع العالمي PMI',
        detail: 'قد يضغط مؤقتاً على المعادن ذات الاستخدام الصناعي المزدوج.',
        impact: 'عامل حذر',
        weight: '-14%',
        positive: false,
      },
    ],
  },
  aapl: {
    id: 'aapl',
    ticker: 'AAPL',
    shortName: 'أبل AAPL',
    name: 'سهم أبل (Apple Inc.)',
    englishName: 'Apple Inc. (NASDAQ)',
    category: 'الأسهم العالمية',
    categoryKey: 'stocks',
    unit: 'دولار',
    currency: 'USD',
    price: 238.5,
    change24h: 0.95,
    change30d: 5.3,
    volatilityIndex: 19.2,
    ma7: 235.9,
    ma30: 230.4,
    forecastNextWeek: {
      min: 235.0,
      mid: 242.8,
      max: 248.5,
      confidence: 83,
      trend: 'صاعد إيجابي',
      trendType: 'bullish',
      riskLevel: 'متوسط',
    },
    inTicker: true,
    color: '#38BDF8',
    history30d: buildSeries(30, 226.5, 238.5, 2.3, 404),
    drivers: [
      {
        title: 'زخم مبيعات الخدمات والذكاء الاصطناعي المدمج',
        detail: 'هوامش ربح قطاع الخدمات تحافظ على تدفقات نقدية قوية ومستقرة.',
        impact: 'دعم أساسي',
        weight: '+40%',
        positive: true,
      },
      {
        title: 'المتوسط المتحرك لـ 7 أيام (235.90$)',
        detail: 'تقاطع صعودي مستقر فوق المتوسط المتحرك لـ 30 يوماً (230.40$).',
        impact: 'زخم فني',
        weight: '+32%',
        positive: true,
      },
      {
        title: 'عوائد سندات الخزانة الأمريكية لأجل 10 سنوات',
        detail: 'تراجع العوائد دون 4.25% يدعم تقييمات أسهم التكنولوجيا الكبرى.',
        impact: 'عامل داعم',
        weight: '+15%',
        positive: true,
      },
      {
        title: 'مضاعف ربحية مرتفع نسبياً (P/E ~34x)',
        detail: 'قد يدفع بعض الصناديق لجني أرباح جزئي قرب القمم التاريخية.',
        impact: 'مقاومة سعرية',
        weight: '-13%',
        positive: false,
      },
    ],
  },
  tsla: {
    id: 'tsla',
    ticker: 'TSLA',
    shortName: 'تسلا TSLA',
    name: 'سهم تسلا (Tesla Inc.)',
    englishName: 'Tesla Inc. (NASDAQ)',
    category: 'الأسهم العالمية',
    categoryKey: 'stocks',
    unit: 'دولار',
    currency: 'USD',
    price: 342.1,
    change24h: -1.35,
    change30d: 11.8,
    volatilityIndex: 42.5,
    ma7: 345.4,
    ma30: 322.6,
    forecastNextWeek: {
      min: 326.0,
      mid: 346.5,
      max: 368.0,
      confidence: 71,
      trend: 'متذبذب واسع النطاق',
      trendType: 'neutral',
      riskLevel: 'مرتفع',
    },
    inTicker: false,
    color: '#A855F7',
    history30d: buildSeries(30, 306.0, 342.1, 8.2, 505),
    drivers: [
      {
        title: 'توقعات تسليمات الربع الرابع وقطاع تخزين الطاقة',
        detail: 'نمو قطاع الطاقة الثابتة يعوض جزئياً ضغوط هوامش السيارات.',
        impact: 'محرك نمو',
        weight: '+36%',
        positive: true,
      },
      {
        title: 'اتساع التذبذب الضمني في عقود الخيارات',
        detail: 'يجعل النطاق السعري العادل أوسع من المتوسط العام للسوق.',
        impact: 'مخاطرة تذبذب',
        weight: '-29%',
        positive: false,
      },
      {
        title: 'أسعار النفط الخام (74.20$ / برميل)',
        detail: 'انخفاض أسعار الوقود يقلص نسبياً من جاذبية التحول السريع للمركبات الكهربائية.',
        impact: 'تأثير معتدل',
        weight: '-15%',
        positive: false,
      },
      {
        title: 'السيولة المضاربية على أسهم الذكاء الاصطناعي والقيادة الذاتية',
        detail: 'تدفقات قوية تحافظ على بقاء السهم فوق متوسط 30 يوماً.',
        impact: 'دعم سيولة',
        weight: '+20%',
        positive: true,
      },
    ],
  },
  btc: {
    id: 'btc',
    ticker: 'BTC/USD',
    shortName: 'بيتكوين BTC',
    name: 'بيتكوين (Bitcoin)',
    englishName: 'Bitcoin (Crypto)',
    category: 'العملات الرقمية',
    categoryKey: 'crypto',
    unit: 'دولار',
    currency: 'USD',
    price: 96420,
    change24h: 2.74,
    change30d: 14.6,
    volatilityIndex: 48.9,
    ma7: 94150,
    ma30: 88900,
    forecastNextWeek: {
      min: 91800,
      mid: 98500,
      max: 103400,
      confidence: 74,
      trend: 'صاعد عالي التذبذب',
      trendType: 'bullish',
      riskLevel: 'مرتفع جداً',
    },
    inTicker: true,
    color: '#F97316',
    history30d: buildSeries(30, 84140, 96420, 2150, 606),
    drivers: [
      {
        title: 'تدفقات صناديق المؤشرات الفورية (Spot ETFs)',
        detail: 'استمرار صافي التدفقات المؤسسية يمتص المعروض المتاح في المنصات.',
        impact: 'زخم شرائي قوي',
        weight: '+45%',
        positive: true,
      },
      {
        title: 'مؤشر الدولار DXY والسيولة العالمية (M2)',
        detail: 'اتساع السيولة العالمية يدعم الأصول عالية المخاطر.',
        impact: 'دعم كلي',
        weight: '+25%',
        positive: true,
      },
      {
        title: 'المتوسط المتحرك لـ 7 أيام (94,150$)',
        detail: 'الثبات فوق 94 ألف دولار يحافظ على المسار الصاعد نحو الحاجز النفسي.',
        impact: 'اتجاه صاعد',
        weight: '+15%',
        positive: true,
      },
      {
        title: 'تشبع شرائي ومخاطر تصفية الرافعة المالية',
        detail: 'ارتفاع عقود الفائدة المفتوحة قد يسبب تصحيحاً سريعاً نحو 91,800$.',
        impact: 'تحذير تذبذب',
        weight: '-15%',
        positive: false,
      },
    ],
  },
  oil: {
    id: 'oil',
    ticker: 'BRENT',
    shortName: 'خام برنت',
    name: 'نفط خام برنت',
    englishName: 'Brent Crude Oil',
    category: 'الطاقة والسلع',
    categoryKey: 'commodities',
    unit: 'دولار / برميل',
    currency: 'USD',
    price: 74.2,
    change24h: -0.45,
    change30d: -2.1,
    volatilityIndex: 23.4,
    ma7: 74.65,
    ma30: 75.4,
    forecastNextWeek: {
      min: 71.8,
      mid: 73.9,
      max: 76.2,
      confidence: 80,
      trend: 'عرضي متوازن',
      trendType: 'neutral',
      riskLevel: 'متوسط',
    },
    inTicker: false,
    color: '#64748B',
    history30d: buildSeries(30, 75.8, 74.2, 0.95, 707),
    drivers: [
      {
        title: 'التزام تحالف أوبك+ بسقوف الإنتاج',
        detail: 'يضع أرضية سعرية صلبة قرب مستوى 71.50 دولار للبرميل.',
        impact: 'دعم معروض',
        weight: '+35%',
        positive: true,
      },
      {
        title: 'توقعات الطلب الصناعي في آسيا وأوروبا',
        detail: 'وتيرة نمو معتدلة تحد من الارتفاعات الحادة في أسعار الطاقة.',
        impact: 'سقف سعري',
        weight: '-30%',
        positive: false,
      },
      {
        title: 'المتوسط المتحرك لـ 7 أيام (74.65$)',
        detail: 'التداول قرب المتوسط الأسبوعي يعكس توازناً بين المشترين والبائعين.',
        impact: 'استقرار فني',
        weight: '+20%',
        positive: true,
      },
      {
        title: 'حركة المخزونات الأمريكية الأسبوعية',
        detail: 'تراجع طفيف في المخزونات يقلل من احتمالات الهبوط الحاد.',
        impact: 'دعم محدود',
        weight: '+15%',
        positive: true,
      },
    ],
  },
};

// Pre-compute forecast fan for every asset
Object.values(ASSETS).forEach((asset) => {
  const last = asset.history30d[asset.history30d.length - 1];
  asset.forecastSeries = buildForecastFan(
    last.isoDate,
    asset.price,
    asset.forecastNextWeek.min,
    asset.forecastNextWeek.max
  );
});

export const TICKER_IDS = ['gold', 'usd', 'silver', 'aapl', 'btc'];

// Page 1: Daily AI Recommendation
export const AI_DAILY_RECOMMENDATION = {
  assetId: 'gold',
  badge: 'توصية الذكاء الاصطناعي اليوم',
  headline: 'الذهب عيار 24 (سبائك ادخارية)',
  expectedTrend: 'صاعد مستقر (+2.3% إلى +3.8% أسبوعياً)',
  riskLevel: 'منخفض — ملاذ آمن',
  confidence: 87,
  targetRange: '4,720 – 4,865 ج.م / جرام',
  whyLines: [
    'يتداول الذهب أعلى متوسطه المتحرك لـ 7 أيام (4,628 ج.م) مدعوماً بتوقعات تيسير الفائدة العالمية وارتفاع التحوط ضد التضخم.',
    'بمؤشر تذبذب منخفض (11.4%) مقارنة بالأسهم والعملات الرقمية، يوفّر الذهب حالياً أفضل توازن بين حماية القوة الشرائية والعائد المتوقع للمدخر المصري.',
  ],
  updatedAt: 'محدّث منذ دقيقتين • نموذج Ensemble v4.2',
};

// Page 1: Fear & Greed Index
export const FEAR_GREED_DATA = {
  score: 64,
  label: 'طمع معتدل (Greed)',
  previousWeek: 57,
  previousMonth: 49,
  summary:
    'تميل شهية المستثمرين نحو الأصول الدفاعية ذات الزخم كالذهب وأسهم التكنولوجيا الكبرى، مع حذر نسبي تجاه العملات الرقمية عالية المخاطرة.',
  factors: [
    { name: 'زخم الأسعار العالمي', value: 71, status: 'إيجابي' },
    { name: 'تذبذب السوق (VIX)', value: 58, status: 'مستقر' },
    { name: 'تدفقات الملاذات الآمنة', value: 66, status: 'مرتفع' },
  ],
};

// Page 1: 4 Category 30-day Summary Cards
export const CATEGORY_SUMMARY_CARDS = [
  {
    id: 'gold_cat',
    assetId: 'gold',
    title: 'الذهب والمعادن',
    subtitle: 'عيار 24 والفضة',
    primaryMetric: '4,685 ج.م',
    unit: 'للجرام (24K)',
    change30d: 6.85,
    note: 'أعلى استقراراً للتحوط طويل الأجل',
    accent: 'amber',
  },
  {
    id: 'currencies_cat',
    assetId: 'usd',
    title: 'العملات الأجنبية',
    subtitle: 'USD / EUR مقابل الجنيه',
    primaryMetric: '49.85 ج.م',
    unit: 'للدولار الواحد',
    change30d: 1.94,
    note: 'سيولة مصرفية مستقرة ونطاق تداول ضيق',
    accent: 'emerald',
  },
  {
    id: 'stocks_cat',
    assetId: 'aapl',
    title: 'الأسهم العالمية',
    subtitle: 'AAPL • TSLA • S&P',
    primaryMetric: '$238.50',
    unit: 'سهم أبل (AAPL)',
    change30d: 5.3,
    note: 'نمو متوازن بقيادة قطاع التكنولوجيا',
    accent: 'sky',
  },
  {
    id: 'crypto_cat',
    assetId: 'btc',
    title: 'العملات الرقمية',
    subtitle: 'بيتكوين (BTC)',
    primaryMetric: '$96,420',
    unit: 'أعلى عائد وأعلى تذبذب',
    change30d: 14.6,
    note: 'مناسب فقط لجزء محدود عالي المخاطرة',
    accent: 'orange',
  },
];

// Page 3: Tool 1 - What-If Historical ROI rates in EGP terms
// Reflects realistic combined asset appreciation + EGP exchange dynamics over 6M, 1Y, 3Y
export const WHAT_IF_TIMEFRAMES = {
  '6m': {
    id: '6m',
    label: '6 أشهر',
    subtitle: 'منذ يونيو 2026',
    assets: [
      { id: 'gold', name: 'الذهب عيار 24', roiPct: 16.4, color: '#F59E0B', volatility: 'منخفض' },
      { id: 'stocks', name: 'الأسهم العالمية (AAPL/S&P)', roiPct: 14.2, color: '#38BDF8', volatility: 'متوسط' },
      { id: 'silver', name: 'الفضة عيار 999', roiPct: 11.8, color: '#94A3B8', volatility: 'متوسط' },
      { id: 'usd', name: 'الدولار الأمريكي (USD)', roiPct: 4.9, color: '#10B981', volatility: 'منخفض جداً' },
    ],
  },
  '1y': {
    id: '1y',
    label: 'سنة واحدة',
    subtitle: 'منذ ديسمبر 2025',
    assets: [
      { id: 'gold', name: 'الذهب عيار 24', roiPct: 34.8, color: '#F59E0B', volatility: 'منخفض' },
      { id: 'stocks', name: 'الأسهم العالمية (AAPL/S&P)', roiPct: 28.5, color: '#38BDF8', volatility: 'متوسط' },
      { id: 'silver', name: 'الفضة عيار 999', roiPct: 24.1, color: '#94A3B8', volatility: 'متوسط' },
      { id: 'usd', name: 'الدولار الأمريكي (USD)', roiPct: 11.2, color: '#10B981', volatility: 'منخفض جداً' },
    ],
  },
  '3y': {
    id: '3y',
    label: '3 سنوات',
    subtitle: 'منذ ديسمبر 2023',
    assets: [
      { id: 'gold', name: 'الذهب عيار 24', roiPct: 158.0, color: '#F59E0B', volatility: 'منخفض' },
      { id: 'stocks', name: 'الأسهم العالمية (AAPL/S&P)', roiPct: 142.5, color: '#38BDF8', volatility: 'متوسط' },
      { id: 'silver', name: 'الفضة عيار 999', roiPct: 119.0, color: '#94A3B8', volatility: 'متوسط' },
      { id: 'usd', name: 'الدولار الأمريكي (USD)', roiPct: 61.4, color: '#10B981', volatility: 'منخفض جداً' },
    ],
  },
};

// Page 3: Tool 2 - Smart Portfolio Allocator Profiles
export const RISK_PROFILES = {
  safe: {
    id: 'safe',
    label: 'آمن (تحفظي)',
    englishLabel: 'Conservative',
    description: 'يركز على حفظ رأس المال والحماية من التضخم بأقل تذبذب ممكن.',
    expectedAnnualReturn: '18% – 24%',
    maxDrawdown: '-4.5%',
    sharpeScore: '1.82',
    allocations: [
      { name: 'الذهب عيار 24 (ملاذ آمن)', pct: 45, color: '#F59E0B' },
      { name: 'سيولة وأدوات دخل ثابت (EGP)', pct: 30, color: '#10B981' },
      { name: 'الدولار الأمريكي (USD)', pct: 15, color: '#0EA5E9' },
      { name: 'الفضة عيار 999', pct: 10, color: '#94A3B8' },
    ],
  },
  balanced: {
    id: 'balanced',
    label: 'متوازن (ذكي)',
    englishLabel: 'Balanced Growth',
    description: 'يجمع بين أمان المعادن الثمينة ونمو الأسهم العالمية لتحقيق تفوق مستدام.',
    expectedAnnualReturn: '24% – 33%',
    maxDrawdown: '-9.8%',
    sharpeScore: '1.68',
    allocations: [
      { name: 'الذهب عيار 24', pct: 35, color: '#F59E0B' },
      { name: 'الأسهم العالمية (AAPL / S&P)', pct: 30, color: '#38BDF8' },
      { name: 'الدولار الأمريكي والسيولة', pct: 20, color: '#10B981' },
      { name: 'الفضة عيار 999', pct: 10, color: '#94A3B8' },
      { name: 'بيتكوين (BTC)', pct: 5, color: '#F97316' },
    ],
  },
  bold: {
    id: 'bold',
    label: 'جريء (نمو مرتفع)',
    englishLabel: 'Aggressive Growth',
    description: 'يستهدف تعظيم العائد عبر أسهم التكنولوجيا والعملات الرقمية مع تقبّل التذبذب.',
    expectedAnnualReturn: '35% – 52%',
    maxDrawdown: '-21.0%',
    sharpeScore: '1.44',
    allocations: [
      { name: 'الأسهم العالمية (AAPL / TSLA)', pct: 45, color: '#38BDF8' },
      { name: 'بيتكوين (BTC)', pct: 25, color: '#F97316' },
      { name: 'الذهب عيار 24', pct: 15, color: '#F59E0B' },
      { name: 'الفضة عيار 999', pct: 10, color: '#94A3B8' },
      { name: 'سيولة طوارئ (USD/EGP)', pct: 5, color: '#10B981' },
    ],
  },
};

// Page 4: Transparency & Model Metrics
export const MODEL_TRANSPARENCY = {
  sources: [
    {
      name: 'Yahoo Finance API',
      role: 'البيانات التاريخية واللحظية للذهب العالمي، الفضة، خام برنت، أسهم NASDAQ (AAPL, TSLA)، والعملات الرقمية (BTC).',
      latency: 'تحديث كل 60 ثانية',
    },
    {
      name: 'ExchangeRate-API',
      role: 'أسعار الصرف المرجعية للعملات الأجنبية مقابل الجنيه المصري (USD/EGP, EUR/EGP, SAR/EGP) لاحتساب التسعير المحلي العادل.',
      latency: 'تحديث كل 15 دقيقة',
    },
  ],
  metrics: [
    { label: 'دقة الاتجاه الأسبوعي (Directional Accuracy)', value: '84.6%', note: 'خلال آخر 180 جلسة تداول' },
    { label: 'متوسط هامش الخطأ (MAPE)', value: '2.18%', note: 'للمعادن والعملات المستقرة' },
    { label: 'تغطية النطاق العادل (90% CI Coverage)', value: '88.4%', note: 'نسبة بقاء السعر الفعلي داخل النطاق المتوقع' },
    { label: 'عدد الميزات التحليلية (Features)', value: '24 مؤشراً', note: 'تشمل المتوسطات المتحركة، DXY، التذبذب والنفط' },
  ],
  pipelineSteps: [
    'تجميع وتنظيف السلاسل الزمنية من Yahoo Finance و ExchangeRate-API وإزالة القيم الشاذة.',
    'حساب المؤشرات الفنية والكلية: المتوسط المتحرك 7 و30 يوماً، الانحراف المعياري، ومؤشر الدولار.',
    'تشغيل نموذج هجين (Gradient Boosting + Time-Series Decomposition) لتوليد نطاق سعري عادل (Min–Max) بدلاً من رقم جامد.',
  ],
};

// Formatting helpers
export function formatAssetPrice(value, currency = 'EGP') {
  if (value === undefined || value === null || Number.isNaN(value)) return '—';
  if (currency === 'USD') {
    if (value >= 1000) {
      return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    }
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (value >= 100) {
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ج.م`;
  }
  return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ج.م`;
}

export function formatEGP(value) {
  return `${Math.round(value).toLocaleString('en-US')} ج.م`;
}
