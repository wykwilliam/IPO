import React, { useState } from 'react';
import { AnalysisResult, StockIPO } from '../types';
import { BrainCircuit, Star, ShieldAlert, BadgePercent, CheckCircle2, ChevronRight, BarChart4, Compass, Award } from 'lucide-react';

interface IPOAnalysisDetailProps {
  selectedIPO: StockIPO;
  analysis: AnalysisResult | null;
  onTriggerAnalysis: () => void;
  isAnalyzing: boolean;
}

export default function IPOAnalysisDetail({
  selectedIPO,
  analysis,
  onTriggerAnalysis,
  isAnalyzing
}: IPOAnalysisDetailProps) {
  const [activeTab, setActiveTab] = useState<'business' | 'highlights' | 'risks' | 'valuation' | 'sentiment'>('business');

  if (!analysis) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8 text-center flex flex-col items-center justify-center h-full min-h-[350px]">
        <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-600 mb-4 animate-bounce">
          <BrainCircuit className="h-10 w-10" />
        </div>
        <h3 className="text-lg font-bold text-gray-950 mb-2">AI 招股書智能深度分析</h3>
        <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed mb-6">
          正在關注 <span className="text-emerald-600 font-bold">{selectedIPO.name} ({selectedIPO.symbol})</span> 嗎？
          點擊下方按鈕，啟用 Gemini 大模型，對其商業模式、財務增長率、市場估值、保薦人實力以及潛在風險進行一鍵穿透式分析。
        </p>
        <button
          onClick={onTriggerAnalysis}
          disabled={isAnalyzing}
          className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center space-x-2 disabled:opacity-50"
          id="trigger-ai-analysis-detail"
        >
          {isAnalyzing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              <span>正在調用 Gemini 分析招股書...</span>
            </>
          ) : (
            <>
              <BrainCircuit className="h-4.5 w-4.5" />
              <span>一鍵生成 AI 深度分析報告</span>
            </>
          )}
        </button>
      </div>
    );
  }

  // Recommendation Badge style map
  const getRecBadge = () => {
    switch (analysis.recommendation) {
      case 'STRONG_SUBSCRIBE':
        return { label: '強力申購', bg: 'bg-emerald-600 text-white', ring: 'ring-emerald-500' };
      case 'SUBSCRIBE':
        return { label: '建議申購', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 border', ring: 'ring-emerald-300' };
      case 'NEUTRAL':
        return { label: '中性/觀望', bg: 'bg-amber-50 text-amber-700 border-amber-200 border', ring: 'ring-amber-300' };
      case 'AVOID':
        return { label: '迴避申購', bg: 'bg-rose-50 text-rose-700 border-rose-200 border', ring: 'ring-rose-300' };
      case 'STRONG_AVOID':
        return { label: '強烈迴避', bg: 'bg-rose-600 text-white', ring: 'ring-rose-500' };
      default:
        return { label: '中性觀望', bg: 'bg-gray-50 text-gray-700 border', ring: 'ring-gray-300' };
    }
  };

  const badge = getRecBadge();

  // Score color helper
  const getScoreColor = (score: number) => {
    if (score >= 8.0) return 'text-emerald-600 border-emerald-200 bg-emerald-50';
    if (score >= 6.0) return 'text-amber-600 border-amber-200 bg-amber-50';
    return 'text-rose-600 border-rose-200 bg-rose-50';
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full" id="ipo-analysis-detail-panel">
      {/* Header Panel with Gradient Background */}
      <div className="p-6 bg-gradient-to-br from-gray-900 via-gray-950 to-slate-900 text-white relative">
        <div className="absolute right-6 top-6 opacity-10">
          <BrainCircuit className="h-28 w-28 text-white" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono rounded font-semibold">
                {selectedIPO.symbol}.HK
              </span>
              <span className="text-gray-400 text-xs font-medium">| {selectedIPO.industry}</span>
            </div>
            <h2 className="text-2xl font-black tracking-tight">{selectedIPO.name} IPO 價值報告</h2>
            <p className="text-gray-400 text-xs max-w-xl">
              由 Google Gemini 大模型提供支持，穿透商業模式，對比同業 PE 與保薦人歷史，智能輸出評級。
            </p>
          </div>

          {/* Large Recommendation Rating */}
          <div className="flex items-center space-x-4 bg-white/5 backdrop-blur p-4 rounded-2xl border border-white/10 self-start sm:self-center">
            <div className={`h-14 w-14 rounded-xl border flex flex-col items-center justify-center ${getScoreColor(analysis.rating)}`}>
              <span className="text-xl font-black font-mono leading-none">{analysis.rating.toFixed(1)}</span>
              <span className="text-[9px] font-bold mt-1 opacity-80 uppercase">評分</span>
            </div>
            <div>
              <span className={`px-3 py-1 text-xs font-bold rounded-full ${badge.bg}`}>
                {badge.label}
              </span>
              <span className="text-[10px] text-gray-400 block mt-1.5 font-medium">綜合申購推薦度</span>
            </div>
          </div>
        </div>

        {/* Dynamic Executive Quote */}
        <div className="mt-5 p-4 bg-white/5 border-l-4 border-emerald-500 rounded-r-xl text-xs text-gray-300 italic leading-relaxed">
          &ldquo;{analysis.recommendationText}&rdquo;
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex overflow-x-auto border-b border-gray-100 bg-gray-50/50 p-2 scrollbar-none">
        {[
          { id: 'business', label: '商業模式', icon: Compass },
          { id: 'highlights', label: '投資亮點', icon: Star },
          { id: 'risks', label: '核心風險', icon: ShieldAlert },
          { id: 'valuation', label: '估值對比', icon: BadgePercent },
          { id: 'sentiment', label: '市場情緒', icon: Award }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-white text-emerald-700 shadow-sm border border-gray-100'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-600' : 'text-gray-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Panels */}
      <div className="p-6 flex-1 overflow-y-auto max-h-[480px]">
        {activeTab === 'business' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center space-x-2 text-gray-900 font-bold text-sm">
              <Compass className="h-4 w-4 text-emerald-600" />
              <span>主營業務與商業模式穿透</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-100/50">
              {analysis.businessAnalysis}
            </p>
          </div>
        )}

        {activeTab === 'highlights' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center space-x-2 text-gray-900 font-bold text-sm">
              <Star className="h-4 w-4 text-emerald-600" />
              <span>核心投資增長亮點</span>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {analysis.investmentHighlights.map((hl, index) => (
                <div key={index} className="flex items-start space-x-3 p-3.5 bg-emerald-50/30 border border-emerald-100/50 rounded-xl">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-emerald-950 block">亮點 {index + 1}</span>
                    <p className="text-xs text-emerald-900/80 mt-1 leading-relaxed">{hl}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'risks' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center space-x-2 text-gray-900 font-bold text-sm">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              <span>核心風險因子與警惕</span>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {analysis.keyRisks.map((risk, index) => (
                <div key={index} className="flex items-start space-x-3 p-3.5 bg-rose-50/30 border border-rose-100/50 rounded-xl">
                  <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-rose-950 block">風險 {index + 1}</span>
                    <p className="text-xs text-rose-900/80 mt-1 leading-relaxed">{risk}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'valuation' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center space-x-2 text-gray-900 font-bold text-sm">
              <BadgePercent className="h-4 w-4 text-emerald-600" />
              <span>估值水平與同業比較 (PE/PB)</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-100/50">
              {analysis.valuationAnalysis}
            </p>
          </div>
        )}

        {activeTab === 'sentiment' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center space-x-2 text-gray-900 font-bold text-sm">
              <Award className="h-4 w-4 text-emerald-600" />
              <span>保薦人表現與市場認購熱度</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-100/50">
              {analysis.pricingSentiment}
            </p>
          </div>
        )}
      </div>

      {/* Reset/Trigger Button in panel footer */}
      <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-400 font-medium">
        <span>*報告僅作學術交流與 AI 分析參考，不構成任何真實投資申購建議。</span>
        <button
          onClick={onTriggerAnalysis}
          disabled={isAnalyzing}
          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 disabled:opacity-50"
          id="re-analyze-button"
        >
          {isAnalyzing ? '分析中...' : '重新分析'}
        </button>
      </div>
    </div>
  );
}
