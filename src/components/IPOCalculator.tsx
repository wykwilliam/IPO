import React, { useState, useEffect } from 'react';
import { StockIPO } from '../types';
import { Calculator, DollarSign, Percent, Calendar, RefreshCw } from 'lucide-react';

interface IPOCalculatorProps {
  selectedIPO: StockIPO | null;
  ipos: StockIPO[];
}

export default function IPOCalculator({ selectedIPO, ipos }: IPOCalculatorProps) {
  const [activeIPO, setActiveIPO] = useState<StockIPO | null>(selectedIPO);
  const [customPrice, setCustomPrice] = useState<number>(10);
  const [customLot, setCustomLot] = useState<number>(200);
  
  // Calculator inputs
  const [lotsToSubscribe, setLotsToSubscribe] = useState<number>(10);
  const [fundingMethod, setFundingMethod] = useState<'cash' | 'margin'>('margin');
  const [marginRatio, setMarginRatio] = useState<number>(90); // 90% margin financing
  const [interestRate, setInterestRate] = useState<number>(3.8); // 3.8% annual interest
  const [daysOfFinancing, setDaysOfFinancing] = useState<number>(7); // typically 7 days
  const [platformFee, setPlatformFee] = useState<number>(100); // flats: 50 for cash, 100 for margin

  // Update calculator fields when selected IPO changes
  useEffect(() => {
    if (selectedIPO) {
      setActiveIPO(selectedIPO);
      const highPrice = parseFloat(selectedIPO.offerPriceRange.split('-')[1]) || selectedIPO.finalPrice || 10;
      setCustomPrice(highPrice);
      setCustomLot(selectedIPO.boardLot || 200);
    }
  }, [selectedIPO]);

  useEffect(() => {
    if (activeIPO) {
      const highPrice = parseFloat(activeIPO.offerPriceRange.split('-')[1]) || activeIPO.finalPrice || 10;
      setCustomPrice(highPrice);
      setCustomLot(activeIPO.boardLot || 200);
    }
  }, [activeIPO]);

  // Handle funding method switch
  const handleFundingMethodChange = (method: 'cash' | 'margin') => {
    setFundingMethod(method);
    setPlatformFee(method === 'cash' ? 50 : 100);
  };

  // Calculations
  const sharePrice = customPrice;
  const boardLot = customLot;
  const totalShares = lotsToSubscribe * boardLot;
  const rawPrincipal = totalShares * sharePrice;
  
  // Transaction fees: SFC levy (0.0027%) + AFRC levy (0.00015%) + Exchange trading fee (0.00565%) + Brokerage (1.0%) = ~1.0085%
  const transactionFeesRate = 0.010085;
  const transactionFee = rawPrincipal * transactionFeesRate;
  
  const subscriptionTotalValue = rawPrincipal + transactionFee;
  
  // Margin calculations
  const loanAmount = fundingMethod === 'margin' ? (subscriptionTotalValue * (marginRatio / 100)) : 0;
  const cashRequirement = subscriptionTotalValue - loanAmount;
  
  // Margin interest cost: Loan * Rate * (Days / 365)
  const interestCost = fundingMethod === 'margin' ? (loanAmount * (interestRate / 100) * (daysOfFinancing / 365)) : 0;
  
  // Total cost incurred (fees that are lost even if subscription fails or is only partially allocated)
  // In HKEX, if you don't get allocated, your principal is refunded, but you lose platform fee + margin interest
  const totalSunkCost = platformFee + interestCost + (fundingMethod === 'margin' ? 0 : 0); // transaction fee is refunded if not allocated
  
  // If fully allocated, what is the break-even price?
  // Break-even price = (Subscription Total Value + Sunk Costs) / Total Shares
  const breakEvenPrice = totalShares > 0 ? (subscriptionTotalValue + platformFee + interestCost) / totalShares : 0;
  const breakEvenChangePercent = sharePrice > 0 ? ((breakEvenPrice - sharePrice) / sharePrice) * 100 : 0;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col" id="ipo-calculator-container">
      {/* Header */}
      <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-base">港股新股認購計算器</h3>
            <p className="text-xs text-gray-500">精確計算融資孖展、利息成本與保本持倉線</p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-6 flex-1 overflow-y-auto">
        {/* IPO Selector */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-gray-600 block">選擇認購新股</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={activeIPO?.symbol || 'custom'}
              onChange={(e) => {
                const target = ipos.find(i => i.symbol === e.target.value);
                if (target) {
                  setActiveIPO(target);
                } else {
                  setActiveIPO(null);
                }
              }}
              className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              id="calculator-ipo-select"
            >
              <option value="custom">-- 自定義輸入 --</option>
              {ipos.map((ipo) => (
                <option key={ipo.symbol} value={ipo.symbol}>
                  {ipo.symbol} {ipo.name} ({ipo.offerPriceRange} 元)
                </option>
              ))}
            </select>

            {/* If custom inputs are active */}
            {!activeIPO && (
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2.5 text-xs text-gray-400">價格:</span>
                  <input
                    type="number"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                    className="w-full pl-12 pr-2 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="定價"
                  />
                </div>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2.5 text-xs text-gray-400">一手:</span>
                  <input
                    type="number"
                    value={customLot}
                    onChange={(e) => setCustomLot(parseInt(e.target.value) || 0)}
                    className="w-full pl-12 pr-2 py-1.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="股數"
                  />
                </div>
              </div>
            )}

            {activeIPO && (
              <div className="flex items-center px-3 py-2 bg-emerald-50/40 rounded-xl text-xs text-emerald-800 space-x-2">
                <span className="font-semibold">{activeIPO.name}</span>
                <span className="text-gray-400">|</span>
                <span>招股定價: HK${customPrice.toFixed(2)}</span>
                <span className="text-gray-400">|</span>
                <span>每手: {customLot} 股</span>
              </div>
            )}
          </div>
        </div>

        {/* Subscription Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-gray-100">
          {/* Left Column: Lot Input & Funding Method */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-medium text-gray-600 block">認購手數 (Lots)</label>
                <span className="text-xs font-semibold text-emerald-600 font-mono bg-emerald-50 px-2 py-0.5 rounded-md">
                  {lotsToSubscribe} 手 / {totalShares.toLocaleString()} 股
                </span>
              </div>
              <div className="flex space-x-3 items-center">
                <input
                  type="range"
                  min="1"
                  max="200"
                  value={lotsToSubscribe}
                  onChange={(e) => setLotsToSubscribe(parseInt(e.target.value))}
                  className="flex-1 accent-emerald-600 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                />
                <input
                  type="number"
                  min="1"
                  value={lotsToSubscribe}
                  onChange={(e) => setLotsToSubscribe(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 px-2 py-1 text-center border border-gray-200 rounded-lg text-sm font-mono focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 block mb-2">申購方式</label>
              <div className="grid grid-cols-2 gap-2 bg-gray-100/70 p-1 rounded-xl">
                <button
                  onClick={() => handleFundingMethodChange('cash')}
                  className={`py-1.5 text-xs font-medium rounded-lg transition-all ${
                    fundingMethod === 'cash'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                  id="calc-method-cash"
                >
                  現金認購 (100% 本金)
                </button>
                <button
                  onClick={() => handleFundingMethodChange('margin')}
                  className={`py-1.5 text-xs font-medium rounded-lg transition-all ${
                    fundingMethod === 'margin'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                  id="calc-method-margin"
                >
                  融資認購 (孖展)
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Margin Parameters (Conditional) */}
          <div className="space-y-4">
            {fundingMethod === 'margin' ? (
              <>
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-medium text-gray-600">孖展比例</label>
                    <span className="text-xs font-semibold text-gray-800 font-mono">{marginRatio}% 融資</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[90, 95, 98].map((percent) => (
                      <button
                        key={percent}
                        onClick={() => setMarginRatio(percent)}
                        className={`py-1 px-2 text-xs rounded-lg border font-medium ${
                          marginRatio === percent
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {percent}% 融資 ({(100 - percent)}% 本金)
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">孖展年利率 (%)</label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        value={interestRate}
                        onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)}
                        className="w-full pl-8 pr-2 py-1.5 border border-gray-200 rounded-xl text-sm font-mono focus:ring-emerald-500"
                      />
                      <Percent className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-400" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">計息天數</label>
                    <div className="relative">
                      <input
                        type="number"
                        value={daysOfFinancing}
                        onChange={(e) => setDaysOfFinancing(parseInt(e.target.value) || 1)}
                        className="w-full pl-8 pr-2 py-1.5 border border-gray-200 rounded-xl text-sm font-mono focus:ring-emerald-500"
                      />
                      <Calendar className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-400" />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col justify-center bg-gray-50 rounded-2xl p-4 text-center border border-dashed border-gray-200">
                <span className="text-xs text-gray-500 font-medium">現金認購無需支付孖展利息</span>
                <span className="text-[10px] text-gray-400 mt-1">
                  適合認購額度小、首日付清、無槓桿申購
                </span>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">券商手續費 (HK$)</label>
              <div className="relative">
                <input
                  type="number"
                  value={platformFee}
                  onChange={(e) => setPlatformFee(parseFloat(e.target.value) || 0)}
                  className="w-full pl-8 pr-2 py-1.5 border border-gray-200 rounded-xl text-sm font-mono focus:ring-emerald-500"
                />
                <DollarSign className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Calculations Breakdown */}
        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-4">
          <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">認購財務分析</h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-xs text-gray-500 block">新股總市值 (含 1.0085% 費)</span>
              <span className="text-base font-bold text-gray-900 font-mono">
                HK$ {subscriptionTotalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            
            <div className="space-y-1">
              <span className="text-xs text-gray-500 block">實際所需首期本金 (Down Payment)</span>
              <span className="text-base font-bold text-emerald-600 font-mono">
                HK$ {cashRequirement.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-3.5 space-y-2">
            <div className="flex justify-between text-xs text-gray-600">
              <span>新股原始價值:</span>
              <span className="font-mono text-gray-900">HK$ {rawPrincipal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-600">
              <span>政府及交易所印花稅規費 (1.0085%):</span>
              <span className="font-mono text-gray-900">HK$ {transactionFee.toFixed(2)}</span>
            </div>
            {fundingMethod === 'margin' && (
              <>
                <div className="flex justify-between text-xs text-gray-600">
                  <span>孖展貸款金額 (槓桿 {marginRatio}%):</span>
                  <span className="font-mono text-gray-900">HK$ {loanAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-600">
                  <span>預估融資利息成本 ({interestRate}% / {daysOfFinancing}天):</span>
                  <span className="font-mono text-amber-600 font-semibold">HK$ {interestCost.toFixed(2)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between text-xs text-gray-600">
              <span>券商申購手續費/通道費:</span>
              <span className="font-mono text-gray-900">HK$ {platformFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs font-semibold text-gray-800 border-t border-gray-100 pt-2">
              <span className="text-red-600">無法退回的固定成本 (利息+手續費):</span>
              <span className="font-mono text-red-600">HK$ {totalSunkCost.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Break Even Alert */}
        <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-medium text-emerald-800 block">保本持倉盈虧平衡線 (Break-even Line)</span>
            <p className="text-[11px] text-emerald-600 mt-0.5">考慮到利息與手續費，上市首日需上漲至此價格才能保本</p>
          </div>
          <div className="text-right">
            <span className="text-lg font-extrabold text-emerald-700 font-mono block">
              HK$ {breakEvenPrice.toFixed(3)}
            </span>
            <span className="text-xs font-bold text-emerald-600 font-mono bg-emerald-100 px-2 py-0.5 rounded-lg inline-block mt-1">
              +{breakEvenChangePercent.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
