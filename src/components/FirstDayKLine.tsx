import React, { useState, useEffect } from 'react';
import { StockIPO } from '../types';
import { FIRST_DAY_KLINE_DATABASE, KLinePoint, StockFirstDayData } from '../firstDayKLineData';
import { 
  Play, 
  RotateCcw, 
  TrendingUp, 
  TrendingDown, 
  Info, 
  Check, 
  Eye, 
  EyeOff, 
  Award, 
  TrendingUp as TrendUpIcon, 
  Activity,
  ListTodo
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';

interface FirstDayKLineProps {
  selectedIPO: StockIPO;
}

const STOCK_COLORS: Record<string, string> = {
  "02518": "#10b981", // 華潤飲料 (Emerald)
  "00300": "#3b82f6", // 美的集團 (Blue)
  "09680": "#8b5cf6", // 地平線 (Violet)
  "02555": "#f43f5e", // 茶百道 (Rose)
  "02533": "#f59e0b", // 黑芝麻智能 (Amber)
  "06936": "#6366f1", // 順豐控股 (Indigo)
};

export default function FirstDayKLine({ selectedIPO }: FirstDayKLineProps) {
  // Traditional color toggle: Traditional HK (Red up, Green down) vs Global Standard (Green up, Red down)
  const [isTraditionalColor, setIsTraditionalColor] = useState<boolean>(true);
  
  // Simulation playback state (0 to 6 representing time periods from 09:30 to 16:00)
  const [playbackIndex, setPlaybackIndex] = useState<number>(6); // Default to full day
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Helper to get or simulate first-day data for a stock
  const getStockFirstDayData = (stock: StockIPO): StockFirstDayData => {
    const symbol = stock.symbol;
    if (FIRST_DAY_KLINE_DATABASE[symbol]) {
      return FIRST_DAY_KLINE_DATABASE[symbol];
    }

    // Generate simulated/predictive data for unlisted or newly listed stocks
    const offerPriceStr = stock.offerPriceRange.split('-')[1] || stock.offerPriceRange;
    const basePrice = parseFloat(offerPriceStr) || 10.0;
    
    // Calculate performance factor based on subscription rate
    const overSubVal = parseFloat(stock.overSubscribed) || 1.0;
    let multiplier = 1.0;
    if (overSubVal > 100) {
      multiplier = 1.25; // High demand
    } else if (overSubVal > 20) {
      multiplier = 1.10; // Moderate demand
    } else if (overSubVal < 1.0) {
      multiplier = 0.85; // Low demand
    } else {
      multiplier = 1.02; // Average
    }

    const predictedClose = parseFloat((basePrice * multiplier).toFixed(2));
    const predictedHigh = parseFloat((basePrice * Math.max(multiplier * 1.08, 1.05)).toFixed(2));
    const predictedLow = parseFloat((basePrice * Math.min(multiplier * 0.95, 0.96)).toFixed(2));
    
    // Generate 6 hourly data points
    const simulatedKLine: KLinePoint[] = [
      {
        time: "09:30-10:30",
        open: basePrice,
        high: parseFloat((basePrice * Math.max(multiplier * 1.05, 1.02)).toFixed(2)),
        low: parseFloat((basePrice * Math.min(1.0, multiplier * 0.98)).toFixed(2)),
        close: parseFloat((basePrice * (1 + (multiplier - 1) * 0.6)).toFixed(2)),
        volume: 35.5
      },
      {
        time: "10:30-11:30",
        open: parseFloat((basePrice * (1 + (multiplier - 1) * 0.6)).toFixed(2)),
        high: parseFloat((basePrice * Math.max(multiplier * 1.04, 1.01)).toFixed(2)),
        low: parseFloat((basePrice * Math.min(0.99, multiplier * 0.97)).toFixed(2)),
        close: parseFloat((basePrice * (1 + (multiplier - 1) * 0.45)).toFixed(2)),
        volume: 18.2
      },
      {
        time: "11:30-12:00",
        open: parseFloat((basePrice * (1 + (multiplier - 1) * 0.45)).toFixed(2)),
        high: parseFloat((basePrice * Math.max(multiplier * 1.03, 1.00)).toFixed(2)),
        low: parseFloat((basePrice * Math.min(0.98, multiplier * 0.96)).toFixed(2)),
        close: parseFloat((basePrice * (1 + (multiplier - 1) * 0.50)).toFixed(2)),
        volume: 9.4
      },
      {
        time: "13:00-14:00",
        open: parseFloat((basePrice * (1 + (multiplier - 1) * 0.50)).toFixed(2)),
        high: parseFloat((basePrice * Math.max(multiplier * 1.02, 1.01)).toFixed(2)),
        low: parseFloat((basePrice * Math.min(0.97, multiplier * 0.95)).toFixed(2)),
        close: parseFloat((basePrice * (1 + (multiplier - 1) * 0.40)).toFixed(2)),
        volume: 7.8
      },
      {
        time: "14:00-15:00",
        open: parseFloat((basePrice * (1 + (multiplier - 1) * 0.40)).toFixed(2)),
        high: parseFloat((basePrice * Math.max(multiplier * 1.06, 1.03)).toFixed(2)),
        low: parseFloat((basePrice * Math.min(0.96, multiplier * 0.95)).toFixed(2)),
        close: parseFloat((basePrice * (1 + (multiplier - 1) * 0.80)).toFixed(2)),
        volume: 14.5
      },
      {
        time: "15:00-16:00",
        open: parseFloat((basePrice * (1 + (multiplier - 1) * 0.80)).toFixed(2)),
        high: predictedHigh,
        low: predictedLow,
        close: predictedClose,
        volume: 24.8
      }
    ];

    return {
      symbol,
      name: stock.name,
      offerPrice: basePrice,
      firstDayClose: predictedClose,
      firstDayHigh: predictedHigh,
      firstDayLow: predictedLow,
      turnoverAmount: `${(basePrice * 25).toFixed(1)}M HK$ (預測)`,
      turnoverRate: `${(overSubVal > 50 ? "22.5%" : "12.0%")} (預測)`,
      kline: simulatedKLine
    };
  };

  // Compile list of unique stock symbols to compare
  const defaultSymbols = ["02518", "00300", "09680", "02555", "02533", "06936"];
  const allStockIPOs = [...defaultSymbols];
  if (!allStockIPOs.includes(selectedIPO.symbol)) {
    allStockIPOs.push(selectedIPO.symbol);
  }

  // Retrieve complete first-day trend dataset for all stocks
  const stockDataList = allStockIPOs.map(sym => {
    if (sym === selectedIPO.symbol) {
      return getStockFirstDayData(selectedIPO);
    }
    const dbData = FIRST_DAY_KLINE_DATABASE[sym];
    if (dbData) return dbData;
    
    // Fallback simulation
    return getStockFirstDayData({
      symbol: sym,
      name: sym === "02518" ? "華潤飲料" : sym === "00300" ? "美的集團" : sym === "09680" ? "地平線" : sym === "02555" ? "茶百道" : sym === "02533" ? "黑芝麻智能" : "順豐控股",
      englishName: "",
      industry: "科技 / 消费",
      offerPriceRange: "10.00",
      boardLot: 100,
      status: "listed",
      listingDate: "2024-10-18",
      marketCap: "500億",
      overSubscribed: "5.0",
      businessSummary: "",
      prospectusHighlights: {
        revenue: "10億",
        netProfit: "1億",
        growthRate: "12%",
        valuationPE: "18x",
        sponsor: "中金"
      },
      firstDayClose: 10,
      firstDayReturn: "0%",
      finalPrice: 10,
      currentPrice: 10
    });
  });

  // Manage individual line visibility toggling
  const [visibleSymbols, setVisibleSymbols] = useState<string[]>(allStockIPOs);

  const toggleSymbol = (symbol: string) => {
    setVisibleSymbols(prev => {
      if (prev.includes(symbol)) {
        if (prev.length === 1) return prev; // Keep at least one stock visible
        return prev.filter(s => s !== symbol);
      } else {
        return [...prev, symbol];
      }
    });
  };

  const handleShowAll = () => setVisibleSymbols(allStockIPOs);
  const handleShowSelectedOnly = () => setVisibleSymbols([selectedIPO.symbol]);

  // Generate Recharts timeline data points
  const hourMarks = ["09:30", "10:30", "11:30", "12:00", "14:00", "15:00", "16:00"];
  
  const formattedChartData = hourMarks.map((time, idx) => {
    const item: any = { time };
    stockDataList.forEach(stock => {
      if (idx === 0) {
        item[stock.symbol] = 0.00; // Starting baseline is 0% return from Offer Price
      } else {
        const kPoint = stock.kline[idx - 1];
        if (kPoint) {
          const returnPct = ((kPoint.close - stock.offerPrice) / stock.offerPrice) * 100;
          item[stock.symbol] = parseFloat(returnPct.toFixed(2));
        }
      }
    });
    return item;
  });

  // Limit displayed chart data based on active playback index
  const activeChartData = formattedChartData.slice(0, playbackIndex + 1);

  // Playback timer effect
  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setPlaybackIndex((prev) => {
          if (prev >= 6) {
            setIsPlaying(false);
            return 6;
          }
          return prev + 1;
        });
      }, 1200);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleStartPlayback = () => {
    setPlaybackIndex(0);
    setIsPlaying(true);
  };

  const handleResetPlayback = () => {
    setIsPlaying(false);
    setPlaybackIndex(6);
  };

  // Custom Recharts tooltip with rank sorting
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      // Sort payload descending by return value
      const sortedPayload = [...payload].sort((a, b) => b.value - a.value);
      
      return (
        <div className="bg-slate-950/95 text-white p-4 rounded-2xl shadow-xl border border-slate-800 text-[11px] min-w-[260px] z-50 backdrop-blur-sm">
          <div className="font-bold border-b border-slate-800 pb-2 mb-2 text-gray-300 flex justify-between items-center">
            <span>首日時間段: {label}</span>
            <span className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-gray-400 font-mono">累計回報率</span>
          </div>
          <div className="space-y-2">
            {sortedPayload.map((entry: any) => {
              const isSelected = entry.dataKey === selectedIPO.symbol;
              const isPositive = entry.value > 0;
              const isZero = entry.value === 0;
              
              // Color matching
              let textClass = 'text-gray-400';
              if (!isZero) {
                if (isPositive) {
                  textClass = isTraditionalColor ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold';
                } else {
                  textClass = isTraditionalColor ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold';
                }
              }

              return (
                <div 
                  key={entry.dataKey} 
                  className={`flex justify-between items-center py-1 rounded-lg transition-colors ${
                    isSelected ? 'bg-indigo-950/40 px-2 border border-indigo-500/20' : 'px-2'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.stroke }} />
                    <span className={`truncate max-w-[120px] ${isSelected ? 'text-indigo-300 font-black' : 'text-gray-200'}`}>
                      {entry.name.split(' (')[0]}
                    </span>
                    {isSelected && (
                      <span className="text-[8px] bg-indigo-500/30 text-indigo-300 px-1 rounded">本股</span>
                    )}
                  </div>
                  <span className={`font-mono ${textClass}`}>
                    {isPositive ? '+' : ''}{entry.value.toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>
          <div className="text-[9px] text-slate-500 mt-2 text-center pt-2 border-t border-slate-800/40">
            *百分比為相對於 IPO 招股定價的累計漲跌幅
          </div>
        </div>
      );
    }
    return null;
  };

  // Sort stock data list by final return to display leaderboard
  const getFinalReturn = (stock: StockFirstDayData) => {
    return ((stock.firstDayClose - stock.offerPrice) / stock.offerPrice) * 100;
  };

  const leaderboard = [...stockDataList].sort((a, b) => getFinalReturn(b) - getFinalReturn(a));

  // Visual configuration for positive/negative returns
  const getReturnStyle = (ret: number) => {
    if (ret === 0) return 'text-gray-500 font-mono';
    const isPos = ret > 0;
    if (isTraditionalColor) {
      return isPos ? 'text-rose-600 font-extrabold font-mono' : 'text-emerald-600 font-extrabold font-mono';
    } else {
      return isPos ? 'text-emerald-600 font-extrabold font-mono' : 'text-rose-600 font-extrabold font-mono';
    }
  };

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6" id="first-day-trend-full-panel">
      
      {/* Dynamic Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendUpIcon className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">上市首日全日走勢對比 (折線圖)</h2>
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-extrabold rounded-md">
              多股同台竞技
            </span>
          </div>
          <p className="text-xs text-gray-400 font-medium">
            以百分比回報率（%）進行標桿歸一化對比，將發行價設為 0% 基線，追蹤新股上市首日 6 小時的激烈博弈。
          </p>
        </div>

        {/* Global Chart Configurations Panel */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Color Standard Toggle */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl text-[10px] font-bold">
            <button
              onClick={() => setIsTraditionalColor(true)}
              className={`px-3 py-1.5 rounded-lg transition-all ${isTraditionalColor ? 'bg-white text-slate-950 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              title="港股及 A 股傳統：紅色上漲，綠色下跌"
            >
              中港傳統 (紅漲)
            </button>
            <button
              onClick={() => setIsTraditionalColor(false)}
              className={`px-3 py-1.5 rounded-lg transition-all ${!isTraditionalColor ? 'bg-white text-slate-950 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              title="美股與國際慣例：綠色上漲，紅色下跌"
            >
              國際標準 (綠漲)
            </button>
          </div>

          {/* Time playback simulator */}
          <div className="flex items-center bg-slate-50 border border-slate-200/80 p-1 rounded-xl space-x-1">
            <button
              onClick={handleStartPlayback}
              disabled={isPlaying}
              className="p-1.5 hover:bg-white rounded-lg text-indigo-600 disabled:opacity-50 flex items-center space-x-1 transition-all"
              title="開始逐小時走勢演練重播"
            >
              <Play className="h-3 w-3 fill-indigo-600" />
              <span className="text-[10px] font-black hidden sm:inline">時間沙盤重播</span>
            </button>
            {(playbackIndex < 6 || isPlaying) && (
              <button
                onClick={handleResetPlayback}
                className="p-1.5 hover:bg-white rounded-lg text-gray-500 transition-all"
                title="恢復完整日走勢"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
            <span className="text-[10px] font-mono font-bold text-gray-400 px-1 border-l border-slate-200 shrink-0">
              進度: {hourMarks[playbackIndex]}
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Multi-Stock Legendary Selector / Legend Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-800 font-extrabold flex items-center space-x-1">
            <ListTodo className="h-4 w-4 text-emerald-600" />
            <span>自定義對比新股組合 (點擊可開啟/隱藏對應折線)</span>
          </span>
          <div className="flex space-x-2">
            <button 
              onClick={handleShowAll}
              className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold underline"
            >
              顯示全部
            </button>
            <span className="text-gray-300">|</span>
            <button 
              onClick={handleShowSelectedOnly}
              className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold underline"
            >
              僅看本股
            </button>
          </div>
        </div>

        {/* The horizontal scroll list of stock selectors */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {stockDataList.map((stock) => {
            const isSelected = stock.symbol === selectedIPO.symbol;
            const isVisible = visibleSymbols.includes(stock.symbol);
            const color = STOCK_COLORS[stock.symbol] || "#06b6d4";
            const finalRet = getFinalReturn(stock);
            
            return (
              <button
                key={stock.symbol}
                onClick={() => toggleSymbol(stock.symbol)}
                className={`p-3 border rounded-2xl text-left transition-all relative flex flex-col justify-between ${
                  isVisible 
                    ? isSelected 
                      ? 'border-indigo-500 bg-indigo-50/20 shadow-sm shadow-indigo-100' 
                      : 'border-slate-200 bg-white hover:border-slate-300 shadow-sm'
                    : 'border-slate-100 bg-slate-50/50 opacity-50 hover:opacity-75'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[9px] font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                    {stock.symbol}.HK
                  </span>
                  {isVisible ? (
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  ) : (
                    <EyeOff className="h-3 w-3 text-gray-400 shrink-0" />
                  )}
                </div>
                
                <div className="mt-2.5">
                  <h4 className="text-xs font-black text-slate-800 truncate" title={stock.name}>
                    {stock.name}
                  </h4>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <span className="text-[9px] text-gray-400">首日:</span>
                    <span className={`text-[10px] font-black font-mono ${
                      finalRet === 0 ? 'text-gray-500' : finalRet > 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}>
                      {finalRet > 0 ? '+' : ''}{finalRet.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {isSelected && (
                  <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white text-[8px] font-extrabold px-1.5 py-0.5 rounded-full shadow-sm">
                    本股
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Recharts Line Chart */}
      <div className="bg-gradient-to-br from-slate-50 to-white border border-slate-100 rounded-3xl p-4 md:p-6 shadow-inner relative">
        <div className="h-[280px] md:h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={activeChartData}
              margin={{ top: 15, right: 30, left: -10, bottom: 5 }}
            >
              <defs>
                <linearGradient id="grid-glow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fafafa" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity={0.9} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              
              <XAxis 
                dataKey="time" 
                stroke="#94a3b8"
                fontSize={10}
                fontWeight={600}
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis 
                stroke="#94a3b8"
                fontSize={10}
                fontWeight={600}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value > 0 ? '+' : ''}${value}%`}
                dx={-4}
                domain={['auto', 'auto']}
              />
              
              <Tooltip content={<CustomTooltip />} />
              
              {/* IPO Offering Price Guideline (0%) */}
              <ReferenceLine 
                y={0} 
                stroke="#64748b" 
                strokeWidth={1.5} 
                strokeDasharray="4 4" 
                label={{ 
                  value: '招股發行定價 (0%)', 
                  position: 'insideBottomRight', 
                  fill: '#64748b', 
                  fontSize: 10,
                  fontWeight: 700,
                  offset: 8
                }} 
              />

              {/* Multi-Stock comparative lines */}
              {visibleSymbols.map((sym) => {
                const stock = stockDataList.find(s => s.symbol === sym);
                if (!stock) return null;
                const isSelected = sym === selectedIPO.symbol;
                const color = STOCK_COLORS[sym] || "#06b6d4";
                
                return (
                  <Line
                    key={sym}
                    type="monotone"
                    dataKey={sym}
                    name={`${stock.name} (${sym}.HK)`}
                    stroke={color}
                    strokeWidth={isSelected ? 4.5 : 2}
                    dot={{ r: isSelected ? 5 : 3, strokeWidth: isSelected ? 2 : 1 }}
                    activeDot={{ r: isSelected ? 8 : 5 }}
                    connectNulls={true}
                    opacity={isSelected ? 1.0 : 0.6}
                    strokeDasharray={selectedIPO.status !== 'listed' && isSelected ? '5 5' : undefined}
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Legend Indicator */}
        <div className="mt-2 text-[10px] text-gray-400 font-semibold flex items-center justify-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <span className="w-5 h-1 border-t-2 border-slate-400" />
            <span>上市實體線：歷史上市首日走勢</span>
          </div>
          {selectedIPO.status !== 'listed' && (
            <div className="flex items-center space-x-1.5">
              <span className="w-5 h-1 border-t-2 border-dashed border-indigo-400" />
              <span>智能虛線：未上市 AI 模擬預演走勢</span>
            </div>
          )}
        </div>
      </div>

      {/* Leaderboard & Historic Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        
        {/* Leaderboard panel */}
        <div className="border border-slate-100 rounded-2xl p-4 space-y-3">
          <div className="flex items-center space-x-2 text-xs font-extrabold text-slate-800 uppercase tracking-wider">
            <Award className="h-4 w-4 text-amber-500" />
            <span>港股新股首日漲幅排行榜</span>
          </div>
          
          <div className="divide-y divide-slate-100 text-xs">
            {leaderboard.map((stock, idx) => {
              const finalRet = getFinalReturn(stock);
              const isSelected = stock.symbol === selectedIPO.symbol;
              return (
                <div 
                  key={stock.symbol} 
                  className={`flex justify-between items-center py-2.5 ${
                    isSelected ? 'bg-indigo-50/40 px-3 rounded-lg border-x border-indigo-100' : 'px-1'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-black ${
                      idx === 0 ? 'bg-amber-100 text-amber-800' : idx === 1 ? 'bg-slate-100 text-slate-700' : 'bg-gray-50 text-gray-500'
                    }`}>
                      {idx + 1}
                    </span>
                    <div>
                      <div className="font-extrabold text-slate-800 flex items-center space-x-1">
                        <span>{stock.name}</span>
                        {isSelected && <span className="text-[8px] bg-indigo-100 text-indigo-700 px-1 rounded">本股</span>}
                      </div>
                      <div className="text-[9px] text-gray-400 font-mono mt-0.5">{stock.symbol}.HK · 成交 {stock.turnoverAmount}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={getReturnStyle(finalRet)}>
                      {finalRet > 0 ? '+' : ''}{finalRet.toFixed(2)}%
                    </div>
                    <div className="text-[9px] text-gray-400 mt-0.5 font-mono">
                      HK$ {stock.firstDayClose.toFixed(2)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Insight Box */}
        <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center space-x-1.5 text-xs font-extrabold text-slate-800">
              <Activity className="h-4 w-4 text-indigo-500" />
              <span>「首日博弈」高階宏觀市場特徵</span>
            </div>
            <div className="text-xs text-slate-600 space-y-3 leading-relaxed">
              <p>
                從歷史折線圖趨勢可看出，港股首日走勢普遍遵循<strong>「早盤多空對決，午後窄幅整理，尾盤定乾坤」</strong>的規律。
              </p>
              <p>
                像<strong>美的集團 (00300)</strong> 及 <strong>華潤飲料 (02518)</strong> 這種大市值或認購倍數高的股票，早盤在 09:30-10:30 就迅速奠定了全天強勢地位，即使午後大市震盪，也能依託「綠鞋機制」或保薦人雄厚實力在 0% 招股價上方完成高位換手，尾盤更有機構做收盤市值而推向高點。
              </p>
              <p>
                相反，若首日早盤即出現大幅「破發」（如<strong>茶百道 02555</strong>），反映市場對發行估值 P/E 存在分歧。此時股價在 11:00-14:00 往往因短線割肉賣盤而出清，尾盤雖有些許超跌反彈，但首日仍難以收復 0% 招股面值線。
              </p>
            </div>
          </div>

          <div className="mt-4 p-3 bg-amber-50 border border-amber-200/50 rounded-2xl flex items-start space-x-2">
            <Info className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <span className="text-[10px] text-amber-800 leading-normal">
              <strong>投資防守提示：</strong>認購倍數小於 1.0 的新股首日破發率高達 72.5%。當新股破發跌穿 0% 基準時，建議等待 13:00 以後成交量能萎縮至最極限、洗盤充分後再行觀察。
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
