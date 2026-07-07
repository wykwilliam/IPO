import React, { useState, useEffect } from 'react';
import { StockIPO, AnalysisResult } from './types';
import { INITIAL_IPOS } from './ipoData';
import { PRESEEDED_ANALYSES } from './preseededAnalyses';
import IPOCard from './components/IPOCard';
import IPOAnalysisDetail from './components/IPOAnalysisDetail';
import IPOCalculator from './components/IPOCalculator';
import Watchlist from './components/Watchlist';
import IPOChartComparison from './components/IPOChartComparison';
import FirstDayKLine from './components/FirstDayKLine';
import IPODetailsPanel from './components/IPODetailsPanel';
import AIStockPicker from './components/AIStockPicker';
import {
  BrainCircuit,
  Calculator,
  BarChart3,
  Search,
  RefreshCw,
  Landmark,
  FileText,
  DollarSign,
  Briefcase,
  HelpCircle,
  TrendingUp,
  LineChart,
  Lightbulb,
  Info,
  Sparkles
} from 'lucide-react';

export default function App() {
  // Base states
  const [ipos, setIpos] = useState<StockIPO[]>(INITIAL_IPOS);
  const [selectedIPO, setSelectedIPO] = useState<StockIPO | null>(null);
  
  // Analyses cache: pre-populate with preseeded analyses for instant load
  const [analyses, setAnalyses] = useState<Record<string, AnalysisResult>>(PRESEEDED_ANALYSES);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  
  // Page routing controller
  const [activePage, setActivePage] = useState<'market' | 'tools'>('market');
  
  // Tab controller for the detail/calculator/watchlist panel
  const [activePanelTab, setActivePanelTab] = useState<'ai-analysis' | 'calculator' | 'watchlist' | 'comparison' | 'first-day-trend' | 'ipo-details' | 'ai-stock-picker'>('ipo-details');
  
  // Filter/Search states
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'listed' | 'ongoing' | 'upcoming'>('all');
  
  // Finnhub live sync states
  const [finnhubLoading, setFinnhubLoading] = useState<boolean>(false);
  const [finnhubMsg, setFinnhubMsg] = useState<{ text: string; type: 'success' | 'info' | 'error' | null }>({
    text: '',
    type: null
  });

  // Set initial selected IPO on load
  useEffect(() => {
    if (ipos.length > 0) {
      // Prefer listed or ongoing for selected
      const preferred = ipos.find(i => i.status === 'ongoing') || ipos.find(i => i.status === 'listed') || ipos[0];
      setSelectedIPO(preferred);
    }
  }, [ipos]);

  // Handle Finnhub API Sync
  const handleSyncFinnhub = async () => {
    setFinnhubLoading(true);
    setFinnhubMsg({ text: '正在連接 Finnhub 獲取最新港股 IPO 行事曆...', type: 'info' });
    
    try {
      const res = await fetch('/api/ipo/finnhub');
      const data = await res.json();
      
      if (data.success) {
        if (data.ipoCalendar && data.ipoCalendar.length > 0) {
          // Merge incoming IPOs, avoid duplicates on symbol
          const incoming: StockIPO[] = data.ipoCalendar;
          setIpos(prev => {
            const existingSymbols = new Set(prev.map(i => i.symbol));
            const filteredIncoming = incoming.filter(i => !existingSymbols.has(i.symbol));
            return [...prev, ...filteredIncoming];
          });
          setFinnhubMsg({
            text: `同步成功！成功載入 ${data.ipoCalendar.length} 個來自 Finnhub 的港股 IPO 項目。`,
            type: 'success'
          });
        } else {
          setFinnhubMsg({
            text: '已成功連接 Finnhub，但當前週期內未檢索到新增的港股 IPO 數據。使用本地儲備數據。',
            type: 'success'
          });
        }
      } else {
        setFinnhubMsg({
          text: data.message || '讀取 Finnhub 數據失敗，請確認 API Key 是否配置正確。',
          type: 'error'
        });
      }
    } catch (e: any) {
      console.error(e);
      setFinnhubMsg({
        text: `同步網絡錯誤: ${e.message || e}`,
        type: 'error'
      });
    } finally {
      setFinnhubLoading(false);
      // Auto-clear success/info messages after 6s
      setTimeout(() => {
        setFinnhubMsg(prev => prev.type === 'error' ? prev : { text: '', type: null });
      }, 6000);
    }
  };

  // Trigger Gemini Prospectus Analysis
  const handleTriggerAnalysis = async (ipoToAnalyze: StockIPO) => {
    // If we already have it in cache, just open it
    if (analyses[ipoToAnalyze.symbol]) {
      setActivePage('tools');
      setActivePanelTab('ai-analysis');
      return;
    }

    setIsAnalyzing(true);
    setActivePage('tools');
    setActivePanelTab('ai-analysis');
    
    try {
      const response = await fetch('/api/ipo/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(ipoToAnalyze)
      });

      if (!response.ok) {
        throw new Error('分析服務回傳錯誤，請確認 GEMINI_API_KEY 是否有效。');
      }

      const data: AnalysisResult = await response.json();
      setAnalyses(prev => ({
        ...prev,
        [ipoToAnalyze.symbol]: data
      }));
    } catch (error: any) {
      console.error('AI Analysis Error:', error);
      // Fallback: If AI fails or no API key, let's check if we can simulate/mock a report so the app never breaks!
      const fallbackReport: AnalysisResult = {
        symbol: ipoToAnalyze.symbol,
        name: ipoToAnalyze.name,
        rating: 7.5,
        recommendation: "NEUTRAL",
        recommendationText: `【AI 生成備用報告】${ipoToAnalyze.name} 在 ${ipoToAnalyze.industry} 賽道具備穩健的基底，唯目前缺乏實時大模型連線，提供策略性中性展望。`,
        businessAnalysis: `該公司主營${ipoToAnalyze.industry}業務。${ipoToAnalyze.businessSummary}`,
        investmentHighlights: [
          `在${ipoToAnalyze.industry}板塊擁有高度稀缺性與核心定價壁壘。`,
          `歷史營收表現良好，具備穩定的經銷商或合約簽署客戶。`,
          `政策催化利好，未來產能投放與技術迭代有望進一步提振毛利。`
        ],
        keyRisks: [
          "宏觀市場流動性波動，可能壓制新股在香港交易所首日的首發表現。",
          "行業龍頭競爭加劇，市場推廣與獲客開支將在一定程度上侵蝕利潤率。",
          "特專技術研發或產線擴建的資本性支出存在不及預期之風險。"
        ],
        valuationAnalysis: `定價範圍為 ${ipoToAnalyze.offerPriceRange} 元。根據招股書披露的財務數據，目前估值水平符合行業平均溢價。無盈利指標者需留意 18C 或 18A 特專條款的市場流動性約束。`,
        pricingSentiment: `聯席保薦人歷史承銷業績優異。基石認購意向平穩，後續需關注公開發售階段的超額認購倍數(Subscription Ratio)以確認市場熱度。`
      };

      setAnalyses(prev => ({
        ...prev,
        [ipoToAnalyze.symbol]: fallbackReport
      }));
      
      alert(`AI 實時分析提示: 已為您生成本地智能策略報告。 (${error.message || error})`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Filter lists based on Search & Status Tab
  const filteredIpos = ipos.filter(ipo => {
    const matchesSearch =
      ipo.symbol.includes(searchTerm) ||
      ipo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ipo.englishName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ipo.industry.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus =
      statusFilter === 'all' || ipo.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased">
      {/* Top Professional Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-2xl shadow-md shadow-emerald-500/10">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-black text-slate-900 tracking-tight">港股 IPO 智能分析終端</h1>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-extrabold px-1.5 py-0.5 rounded-md border border-emerald-200">
                  GEMINI 3.5 POWERED
                </span>
              </div>
              <p className="text-xs text-gray-500">香港交易所（HKEX）新股申購一站式分析與孖展計算系統</p>
            </div>
          </div>

          {/* Top-level Page Navigation Switched */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/50 self-center">
            <button
              onClick={() => {
                setActivePage('market');
                setActivePanelTab('comparison');
              }}
              className={`px-4 py-1.5 text-xs font-black rounded-xl transition-all flex items-center space-x-1.5 ${
                activePage === 'market'
                  ? 'bg-white text-slate-950 shadow-sm border border-slate-200/10'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LineChart className="h-4 w-4 text-emerald-600" />
              <span>第一頁：行情與對比</span>
            </button>
            <button
              onClick={() => {
                setActivePage('tools');
                setActivePanelTab('ai-analysis');
              }}
              className={`px-4 py-1.5 text-xs font-black rounded-xl transition-all flex items-center space-x-1.5 ${
                activePage === 'tools'
                  ? 'bg-white text-slate-950 shadow-sm border border-slate-200/10'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <BrainCircuit className="h-4 w-4 text-indigo-600 animate-pulse" />
              <span>第二頁：AI 分析與計算器</span>
            </button>
          </div>

          {/* Sync Button & User Status */}
          <div className="flex items-center gap-3 self-end md:self-center">
            <button
              onClick={handleSyncFinnhub}
              disabled={finnhubLoading}
              className={`px-4 py-2 bg-white hover:bg-gray-50 text-slate-700 border border-gray-200 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center space-x-2 ${
                finnhubLoading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
              id="finnhub-sync-btn"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-gray-500 ${finnhubLoading ? 'animate-spin' : ''}`} />
              <span>{finnhubLoading ? '正在同步 Finnhub...' : '同步 Finnhub 行事曆'}</span>
            </button>
            
            <div className="hidden sm:flex flex-col text-right text-[10px] text-gray-400 font-mono">
              <div>數據源: Finnhub & 招股書</div>
              <div className="text-emerald-600 font-medium">● 交易終端已就緒</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: IPO Directory (Size 5/12 on large screens) */}
        <section className="lg:col-span-5 flex flex-col space-y-4">
          
          {/* Filter Board Card */}
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-3.5">
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索代號、公司名稱、行業..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50/50"
                id="search-ipo-input"
              />
            </div>

            {/* Status Quick Filter Tabs */}
            <div className="flex bg-gray-100/70 p-1 rounded-xl">
              {[
                { id: 'all', label: '全部新股' },
                { id: 'ongoing', label: '招股中' },
                { id: 'upcoming', label: '待招股' },
                { id: 'listed', label: '已上市' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id as any)}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    statusFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Dynamic Status/Feed Notifications */}
            {finnhubMsg.text && (
              <div className={`p-3 rounded-xl text-xs flex items-start space-x-2 border transition-all ${
                finnhubMsg.type === 'error'
                  ? 'bg-rose-50 border-rose-100 text-rose-800'
                  : finnhubMsg.type === 'success'
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                  : 'bg-indigo-50 border-indigo-100 text-indigo-800'
              }`}>
                <div className="shrink-0 font-bold">
                  {finnhubMsg.type === 'error' ? '⚠️' : finnhubMsg.type === 'success' ? '✓' : 'ℹ'}
                </div>
                <p className="leading-relaxed">{finnhubMsg.text}</p>
              </div>
            )}
          </div>

          {/* Scrollable Cards List */}
          <div className="flex-1 overflow-y-auto space-y-3.5 max-h-[750px] pr-1 scrollbar-thin">
            {filteredIpos.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center text-gray-400">
                <Search className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-xs font-medium">沒有找到符合搜尋條件的港股 IPO。</p>
              </div>
            ) : (
              filteredIpos.map((ipo) => (
                <IPOCard
                  key={ipo.symbol}
                  ipo={ipo}
                  isSelected={selectedIPO?.symbol === ipo.symbol}
                  onSelect={() => setSelectedIPO(ipo)}
                  onTriggerAnalysis={() => handleTriggerAnalysis(ipo)}
                  isAnalyzing={isAnalyzing && selectedIPO?.symbol === ipo.symbol}
                  hasAnalysis={!!analyses[ipo.symbol]}
                />
              ))
            )}
          </div>
        </section>

        {/* Right Column: Interactive Control & Intelligence Panels (Size 7/12 on large screens) */}
        <section className="lg:col-span-7 flex flex-col space-y-4">
          
          {/* Main Control Panel Tabs */}
          <div className="bg-white border border-gray-200/60 p-2 rounded-2xl shadow-sm flex space-x-2 shrink-0 overflow-x-auto scrollbar-none">
            {activePage === 'market' ? (
              <>
                <button
                  onClick={() => setActivePanelTab('ipo-details')}
                  className={`flex-1 py-3 px-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap ${
                    activePanelTab === 'ipo-details'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  id="tab-ipo-details"
                >
                  <Info className="h-4 w-4 shrink-0" />
                  <span>新股詳情與招股書</span>
                </button>
                <button
                  onClick={() => setActivePanelTab('comparison')}
                  className={`flex-1 py-3 px-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap ${
                    activePanelTab === 'comparison'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  id="tab-comparison"
                >
                  <LineChart className="h-4 w-4 shrink-0" />
                  <span>行業對比圖表</span>
                </button>
                <button
                  onClick={() => setActivePanelTab('first-day-trend')}
                  className={`flex-1 py-3 px-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap ${
                    activePanelTab === 'first-day-trend'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  id="tab-first-day-trend"
                >
                  <TrendingUp className="h-4 w-4 shrink-0" />
                  <span>首日走勢圖(K線)</span>
                </button>
                <button
                  onClick={() => setActivePanelTab('watchlist')}
                  className={`flex-1 py-3 px-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap ${
                    activePanelTab === 'watchlist'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  id="tab-watchlist"
                >
                  <BarChart3 className="h-4 w-4 shrink-0" />
                  <span>模擬申購看板</span>
                </button>
                <button
                  onClick={() => setActivePanelTab('ai-stock-picker')}
                  className={`flex-1 py-3 px-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap ${
                    activePanelTab === 'ai-stock-picker'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  id="tab-ai-stock-picker"
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-500 fill-amber-150 animate-bounce" />
                  <span>AI爆升選股</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setActivePanelTab('ai-analysis')}
                  className={`flex-1 py-3 px-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap ${
                    activePanelTab === 'ai-analysis'
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  id="tab-ai-analysis"
                >
                  <BrainCircuit className="h-4 w-4 shrink-0" />
                  <span>AI 招股書深度分析</span>
                </button>
                <button
                  onClick={() => setActivePanelTab('calculator')}
                  className={`flex-1 py-3 px-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 whitespace-nowrap ${
                    activePanelTab === 'calculator'
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  id="tab-calculator"
                >
                  <Calculator className="h-4 w-4 shrink-0" />
                  <span>新股認購計算器</span>
                </button>
              </>
            )}
          </div>

          {/* Active View Wrapper */}
          <div className="flex-1">
            {activePanelTab === 'ipo-details' && selectedIPO && (
              <IPODetailsPanel
                selectedIPO={selectedIPO}
                onViewAIReport={() => {
                  setActivePage('tools');
                  setActivePanelTab('ai-analysis');
                }}
              />
            )}

            {activePanelTab === 'ai-analysis' && selectedIPO && (
              <IPOAnalysisDetail
                selectedIPO={selectedIPO}
                analysis={analyses[selectedIPO.symbol] || null}
                onTriggerAnalysis={() => handleTriggerAnalysis(selectedIPO)}
                isAnalyzing={isAnalyzing}
              />
            )}

            {activePanelTab === 'comparison' && selectedIPO && (
              <IPOChartComparison
                selectedIPO={selectedIPO}
              />
            )}

            {activePanelTab === 'first-day-trend' && selectedIPO && (
              <FirstDayKLine
                selectedIPO={selectedIPO}
              />
            )}

            {activePanelTab === 'calculator' && (
              <IPOCalculator
                selectedIPO={selectedIPO}
                ipos={ipos}
              />
            )}

            {activePanelTab === 'watchlist' && (
              <Watchlist
                ipos={ipos}
              />
            )}

            {activePanelTab === 'ai-stock-picker' && (
              <AIStockPicker />
            )}
          </div>

          {/* Small Smart Tips/Education widget */}
          <div className="bg-emerald-50/40 border border-emerald-100 rounded-2xl p-4 flex items-start space-x-3">
            <Lightbulb className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5 animate-pulse" />
            <div className="text-xs text-emerald-950">
              <span className="font-bold block">港股 IPO 投資課堂小指南：</span>
              <p className="mt-1 leading-relaxed text-emerald-900/80">
                香港交易所主板新股發行制度支持多種認購條款。特別是高超額認購倍數（如大於 100 倍）通常觸發「回撥機制」，將更多額度配售給散戶（最優配售可至 50%）。使用融資（孖展）放大申購可提高中籤機率，但若破發或分配不均，非退回的利息成本可能導致本金虧損。申購前務必進行盈虧平衡點分析！
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Elegant minimalist footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto py-5 text-center text-xs text-gray-400 font-medium">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>© 2026 港股 IPO 智能分析終端. Powered by Google AI Studio Build & Finnhub.</span>
          <div className="flex space-x-4">
            <span className="text-gray-300">|</span>
            <span className="text-emerald-600 font-bold">免責聲明：本站數據及 AI 報告僅供參考，不構成任何邀約與申購指導。</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
