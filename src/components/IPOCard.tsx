import React from 'react';
import { StockIPO } from '../types';
import { Flame, BrainCircuit, Landmark, BarChart3, TrendingUp, TrendingDown, Clock } from 'lucide-react';

interface IPOCardProps {
  key?: string | number;
  ipo: StockIPO;
  isSelected: boolean;
  onSelect: () => void;
  onTriggerAnalysis: () => void;
  isAnalyzing: boolean;
  hasAnalysis: boolean;
}

export default function IPOCard({
  ipo,
  isSelected,
  onSelect,
  onTriggerAnalysis,
  isAnalyzing,
  hasAnalysis
}: IPOCardProps) {
  // Extract high price from range for upcoming/ongoing, or finalPrice
  const getDisplayPrice = () => {
    if (ipo.status === 'listed') {
      return `HK$ ${ipo.finalPrice.toFixed(2)}`;
    }
    return `HK$ ${ipo.offerPriceRange}`;
  };

  const getMinSubAmount = () => {
    if (ipo.status === 'listed') {
      return ipo.finalPrice * ipo.boardLot;
    }
    const highPrice = parseFloat(ipo.offerPriceRange.split('-')[1]) || parseFloat(ipo.offerPriceRange) || 10;
    return highPrice * ipo.boardLot;
  };

  const isReturnPositive = ipo.firstDayReturn.startsWith('+');
  const isReturnNegative = ipo.firstDayReturn.startsWith('-');

  return (
    <div
      onClick={onSelect}
      className={`group cursor-pointer border rounded-2xl p-5 transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-full ${
        isSelected
          ? 'bg-emerald-50/50 border-emerald-500 shadow-md ring-1 ring-emerald-500/20'
          : 'bg-white border-gray-100 hover:border-gray-300 hover:shadow-sm'
      }`}
      id={`ipo-card-${ipo.symbol}`}
    >
      {/* Decorative Gradient Line for selected state */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 transition-all ${
          isSelected ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-transparent'
        }`}
      />

      <div>
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-1 text-[11px] font-bold font-mono tracking-wider bg-gray-100 rounded-lg text-gray-700">
              {ipo.symbol}.HK
            </span>
            <span className="inline-block ml-1.5 px-2 py-0.5 text-[10px] font-medium bg-gray-50 text-gray-500 rounded-md">
              {ipo.industry}
            </span>
          </div>

          {/* Status Badge */}
          {ipo.status === 'listed' ? (
            <span className="px-2.5 py-0.5 text-[10px] font-bold text-gray-600 bg-gray-100 border border-gray-200 rounded-full flex items-center space-x-1">
              <span>已上市</span>
            </span>
          ) : ipo.status === 'ongoing' ? (
            <span className="px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full animate-pulse flex items-center space-x-1">
              <Flame className="h-3 w-3 inline mr-0.5 text-emerald-600" />
              <span>招股中</span>
            </span>
          ) : (
            <span className="px-2.5 py-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-full flex items-center space-x-1">
              <Clock className="h-3 w-3 inline mr-0.5 text-amber-600" />
              <span>待招股</span>
            </span>
          )}
        </div>

        {/* Name and description */}
        <h4 className="font-bold text-gray-900 group-hover:text-emerald-700 transition-colors text-lg flex items-center justify-between">
          <span className="truncate">{ipo.name}</span>
        </h4>
        <p className="text-xs text-gray-400 font-medium tracking-tight mb-3 truncate">
          {ipo.englishName}
        </p>

        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed h-8 mb-4">
          {ipo.businessSummary}
        </p>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-xl mb-4 border border-gray-100/50">
          <div>
            <span className="text-[10px] text-gray-400 block uppercase font-semibold">招股/定價</span>
            <span className="text-xs font-bold text-gray-800 font-mono">
              {getDisplayPrice()}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 block uppercase font-semibold">每手入場費</span>
            <span className="text-xs font-bold text-emerald-600 font-mono">
              HK$ {getMinSubAmount().toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 block uppercase font-semibold">總市值</span>
            <span className="text-xs font-bold text-gray-800 font-mono">{ipo.marketCap}</span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 block uppercase font-semibold">首日表現</span>
            {ipo.status === 'listed' ? (
              <span className={`text-xs font-bold font-mono flex items-center space-x-0.5 ${
                isReturnPositive ? 'text-rose-600' : isReturnNegative ? 'text-emerald-600' : 'text-gray-600'
              }`}>
                {isReturnPositive ? <TrendingUp className="h-3.5 w-3.5" /> : isReturnNegative ? <TrendingDown className="h-3.5 w-3.5" /> : null}
                <span>{ipo.firstDayReturn}</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-gray-400">尚未公佈</span>
            )}
          </div>
        </div>
      </div>

      {/* Button footer */}
      <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-1 text-gray-400 text-[10px] font-medium">
          <Landmark className="h-3 w-3" />
          <span className="truncate max-w-[120px]">
            {ipo.prospectusHighlights.sponsor.split(',')[0]}
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onTriggerAnalysis();
          }}
          disabled={isAnalyzing}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
            hasAnalysis
              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'bg-gradient-to-r from-gray-900 to-gray-800 text-white hover:brightness-110 shadow-sm'
          } disabled:opacity-50`}
          id={`analysis-btn-${ipo.symbol}`}
        >
          {isAnalyzing ? (
            <>
              <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-current" />
              <span>分析中...</span>
            </>
          ) : (
            <>
              <BrainCircuit className="h-3.5 w-3.5" />
              <span>{hasAnalysis ? '查看AI分析' : 'AI 深度分析'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
