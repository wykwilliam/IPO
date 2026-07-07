export interface StockIPO {
  symbol: string;         // e.g. "02518"
  name: string;           // Chinese name e.g. "華潤飲料"
  englishName: string;    // English name e.g. "China Resources Beverage"
  listingDate: string;    // YYYY-MM-DD
  offerPriceRange: string; // e.g. "13.50 - 14.50"
  finalPrice: number;     // e.g. 14.50
  boardLot: number;       // e.g. 200 shares
  industry: string;       // e.g. "消費品"
  marketCap: string;      // e.g. "340億"
  overSubscribed: string; // e.g. "234.94x" (public tranche)
  firstDayClose: number;  // e.g. 16.68
  firstDayReturn: string; // e.g. "+15.03%"
  currentPrice: number;   // e.g. 15.20
  businessSummary: string; // Short description
  status: 'upcoming' | 'ongoing' | 'listed';
  prospectusHighlights: {
    revenue: string;      // e.g. "50.6 億元"
    netProfit: string;    // e.g. "8.2 億元"
    growthRate: string;   // e.g. "12.4%"
    valuationPE: string;  // e.g. "18.5x"
    sponsor: string;      // e.g. "中金公司, 瑞銀集團"
  };
}

export interface WatchlistItem {
  symbol: string;
  shares: number;       // simulated shares subscribed
  marginPercent: number; // e.g. 90% or 0% for cash
  interestPaid: number;  // calculated margin interest
  entryPrice: number;   // IPO price
  currentPrice: number;
}

export interface AnalysisResult {
  symbol: string;
  name: string;
  rating: number; // e.g. 8.2 (out of 10)
  recommendation: 'STRONG_SUBSCRIBE' | 'SUBSCRIBE' | 'NEUTRAL' | 'AVOID' | 'STRONG_AVOID';
  recommendationText: string;
  businessAnalysis: string;
  investmentHighlights: string[];
  keyRisks: string[];
  valuationAnalysis: string;
  pricingSentiment: string;
}

export interface MarketStock {
  symbol: string;
  name: string;
  industry: string;
  yesterdayClose: number;
  todayClose: number;
  changePct: number;
  volume: string;
  volumeIncrease: string;
  reason: string;
  isExplosive: boolean; // whether daily change >= 10%
}

export interface AIStockPickAnalysis {
  symbol: string;
  name: string;
  rating: number; // momentum score out of 10
  recommendation: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'REDUCE';
  catalyst: string; // 爆發誘因與核心催化劑
  capitalFlow: string; // 主力資金流向分析
  outlook: string; // 明日走勢與AI概率預估
  targetPrice: number;
  stopLoss: number;
}

