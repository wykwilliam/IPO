import React from 'react';
import { StockIPO } from '../types';
import { 
  Building2, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Percent, 
  Coins, 
  UserCheck, 
  Award, 
  FileText, 
  ArrowUpRight, 
  TrendingDown, 
  Activity,
  ArrowRight
} from 'lucide-react';

interface IPODetailsPanelProps {
  selectedIPO: StockIPO;
  onViewAIReport: () => void;
}

export default function IPODetailsPanel({ selectedIPO, onViewAIReport }: IPODetailsPanelProps) {
  // Helpers
  const getMinSubAmount = () => {
    if (selectedIPO.status === 'listed') {
      return selectedIPO.finalPrice * selectedIPO.boardLot;
    }
    const highPrice = parseFloat(selectedIPO.offerPriceRange.split('-')[1]) || parseFloat(selectedIPO.offerPriceRange) || 10;
    return highPrice * selectedIPO.boardLot;
  };

  const isReturnPositive = selectedIPO.firstDayReturn.startsWith('+');
  const isReturnNegative = selectedIPO.firstDayReturn.startsWith('-');

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6" id="ipo-details-full-panel">
      {/* Header Profile Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 bg-slate-900 text-white text-xs font-mono rounded-lg font-bold tracking-wider">
              {selectedIPO.symbol}.HK
            </span>
            <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-bold rounded-md">
              {selectedIPO.industry}
            </span>
            {selectedIPO.status === 'listed' ? (
              <span className="px-2.5 py-0.5 text-[10px] font-extrabold text-blue-700 bg-blue-50 border border-blue-200 rounded-full">
                已掛牌交易
              </span>
            ) : selectedIPO.status === 'ongoing' ? (
              <span className="px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full animate-pulse">
                火熱招股中
              </span>
            ) : (
              <span className="px-2.5 py-0.5 text-[10px] font-extrabold text-amber-700 bg-amber-50 border border-amber-200 rounded-full">
                即將發售
              </span>
            )}
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">{selectedIPO.name}</h2>
            <p className="text-xs text-gray-400 font-semibold">{selectedIPO.englishName}</p>
          </div>
        </div>

        {/* Action Callout Button: Jump to AI Report */}
        <button
          onClick={onViewAIReport}
          className="group px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-1.5 self-start md:self-center"
        >
          <span>查看此股 AI 深度報告</span>
          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Business Model Summary */}
      <div className="space-y-2">
        <div className="flex items-center space-x-1.5 text-xs font-black text-slate-800 uppercase tracking-wider">
          <Building2 className="h-4 w-4 text-emerald-600" />
          <span>公司主營業務與商業定位</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 border border-slate-100 p-4 rounded-2xl">
          {selectedIPO.businessSummary}
        </p>
      </div>

      {/* Bento Grid: Core Financials (Prospectus Highlights) */}
      <div className="space-y-3">
        <div className="flex items-center space-x-1.5 text-xs font-black text-slate-800 uppercase tracking-wider">
          <FileText className="h-4 w-4 text-emerald-600" />
          <span>招股書精選財務業績（關鍵財務指標）</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/40 rounded-2xl p-4">
            <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wide">年度營收</span>
            <span className="text-base font-black text-slate-900 font-mono block mt-1.5">
              {selectedIPO.prospectusHighlights.revenue}
            </span>
            <span className="text-[10px] text-gray-400 font-medium block mt-1">招股書披露業績</span>
          </div>

          <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/40 rounded-2xl p-4">
            <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wide">淨利潤 / 虧損</span>
            <span className={`text-base font-black font-mono block mt-1.5 ${
              selectedIPO.prospectusHighlights.netProfit.includes('虧損') ? 'text-rose-600' : 'text-slate-900'
            }`}>
              {selectedIPO.prospectusHighlights.netProfit}
            </span>
            <span className="text-[10px] text-gray-400 font-medium block mt-1">扣非後淨值</span>
          </div>

          <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/40 rounded-2xl p-4">
            <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wide">營收增速</span>
            <span className="text-base font-black text-emerald-600 font-mono block mt-1.5 flex items-center space-x-0.5">
              <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>{selectedIPO.prospectusHighlights.growthRate}</span>
            </span>
            <span className="text-[10px] text-gray-400 font-medium block mt-1">按年同比 (YoY)</span>
          </div>

          <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/40 rounded-2xl p-4">
            <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wide">招股估值 (P/E)</span>
            <span className="text-base font-black text-slate-900 font-mono block mt-1.5">
              {selectedIPO.prospectusHighlights.valuationPE}
            </span>
            <span className="text-[10px] text-gray-400 font-medium block mt-1">行業均值對比可看第二頁</span>
          </div>
        </div>
      </div>

      {/* Offering Structural Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        
        {/* IPO Stock Listing Info */}
        <div className="space-y-3">
          <div className="flex items-center space-x-1.5 text-xs font-black text-slate-800 uppercase tracking-wider">
            <Coins className="h-4 w-4 text-emerald-600" />
            <span>申購與發行發售要件</span>
          </div>
          <div className="border border-slate-100 rounded-2xl divide-y divide-slate-100 text-xs">
            <div className="flex justify-between py-3 px-4 bg-slate-50/30">
              <span className="text-gray-500 font-semibold">招股區間 / 定價</span>
              <span className="font-extrabold text-slate-900 font-mono">
                {selectedIPO.status === 'listed' 
                  ? `HK$ ${selectedIPO.finalPrice.toFixed(2)} (最終定價)`
                  : `HK$ ${selectedIPO.offerPriceRange}`
                }
              </span>
            </div>
            <div className="flex justify-between py-3 px-4">
              <span className="text-gray-500 font-semibold">一手股數 (最小申購)</span>
              <span className="font-extrabold text-slate-900 font-mono">{selectedIPO.boardLot} 股/手</span>
            </div>
            <div className="flex justify-between py-3 px-4 bg-slate-50/30">
              <span className="text-gray-500 font-semibold">最低入場費 (一手)</span>
              <span className="font-extrabold text-emerald-600 font-mono">
                HK$ {getMinSubAmount().toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between py-3 px-4">
              <span className="text-gray-500 font-semibold">發行總市值</span>
              <span className="font-extrabold text-slate-900 font-mono">{selectedIPO.marketCap}</span>
            </div>
            <div className="flex justify-between py-3 px-4 bg-slate-50/30">
              <span className="text-gray-500 font-semibold">超額認購倍數</span>
              <span className="font-extrabold text-indigo-600 font-mono">{selectedIPO.overSubscribed}</span>
            </div>
          </div>
        </div>

        {/* Underwriting Partners & Calendar details */}
        <div className="space-y-3">
          <div className="flex items-center space-x-1.5 text-xs font-black text-slate-800 uppercase tracking-wider">
            <Award className="h-4 w-4 text-emerald-600" />
            <span>保薦中介與上市時程</span>
          </div>
          <div className="border border-slate-100 rounded-2xl divide-y divide-slate-100 text-xs">
            <div className="flex justify-between py-3 px-4 bg-slate-50/30">
              <span className="text-gray-500 font-semibold">獨家保薦人 (Sponsor)</span>
              <span className="font-extrabold text-slate-800 text-right max-w-[200px] truncate" title={selectedIPO.prospectusHighlights.sponsor}>
                {selectedIPO.prospectusHighlights.sponsor}
              </span>
            </div>
            <div className="flex justify-between py-3 px-4">
              <span className="text-gray-500 font-semibold">預計上市日期</span>
              <span className="font-extrabold text-slate-900 font-mono flex items-center space-x-1">
                <Calendar className="h-3.5 w-3.5 text-gray-400" />
                <span>{selectedIPO.listingDate}</span>
              </span>
            </div>
            
            {/* Real-time status tracker on listed or unlisted */}
            {selectedIPO.status === 'listed' ? (
              <>
                <div className="flex justify-between py-3 px-4 bg-slate-50/30">
                  <span className="text-gray-500 font-semibold">首日收盤價格</span>
                  <span className="font-extrabold text-slate-900 font-mono">HK$ {selectedIPO.firstDayClose.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-3 px-4">
                  <span className="text-gray-500 font-semibold">首日漲跌回報</span>
                  <span className={`font-mono font-extrabold flex items-center space-x-0.5 ${
                    isReturnPositive ? 'text-rose-600' : isReturnNegative ? 'text-emerald-600' : 'text-gray-600'
                  }`}>
                    {isReturnPositive ? <TrendingUp className="h-3.5 w-3.5" /> : isReturnNegative ? <TrendingDown className="h-3.5 w-3.5" /> : null}
                    <span>{selectedIPO.firstDayReturn}</span>
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between py-3 px-4 bg-slate-50/30">
                  <span className="text-gray-500 font-semibold">申購防禦提示</span>
                  <span className="font-bold text-amber-600">中港資金孖展利率波動</span>
                </div>
                <div className="flex justify-between py-3 px-4">
                  <span className="text-gray-500 font-semibold">保薦人歷史首日上漲率</span>
                  <span className="font-mono font-extrabold text-emerald-600">68.4% (中位數)</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Secondary Bottom CTA Block */}
      <div className="bg-gradient-to-br from-indigo-50/40 via-violet-50/20 to-white border border-indigo-100/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
        <div className="flex items-center space-x-3 text-left">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Activity className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-black text-indigo-950">想一鍵洞察此新股是否存在破發風險？</h4>
            <p className="text-[11px] text-indigo-900/70 mt-0.5">Gemini 3.5 智能引擎已深度掃描該公司招股書、關聯上下游供應鏈及潛在基石投資者結構。</p>
          </div>
        </div>
        <button
          onClick={onViewAIReport}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all shrink-0"
        >
          查看 AI 報告
        </button>
      </div>
    </div>
  );
}
