import React, { useState, useEffect } from 'react';
import { StockIPO, WatchlistItem } from '../types';
import { BarChart3, Plus, Trash2, ArrowUpRight, ArrowDownRight, RefreshCw, Calculator, HelpCircle } from 'lucide-react';

interface WatchlistProps {
  ipos: StockIPO[];
}

export default function Watchlist({ ipos }: WatchlistProps) {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('');
  const [lotsToSubscribe, setLotsToSubscribe] = useState<number>(5);
  const [marginChoice, setMarginChoice] = useState<'cash' | '90' | '95'>('90');

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('hk_ipo_simulated_subscriptions');
    if (saved) {
      try {
        setWatchlist(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Seed initial simulated watchlist with a couple of records to show off features
      const initial: WatchlistItem[] = [
        {
          symbol: "02518", // 華潤飲料
          shares: 1000,    // 5 lots (200 shares/lot)
          marginPercent: 90,
          interestPaid: 15.60,
          entryPrice: 14.50,
          currentPrice: 15.20
        },
        {
          symbol: "02555", // 茶百道
          shares: 1000,    // 5 lots (200 shares/lot)
          marginPercent: 0, // cash
          interestPaid: 0,
          entryPrice: 17.50,
          currentPrice: 9.80
        }
      ];
      setWatchlist(initial);
      localStorage.setItem('hk_ipo_simulated_subscriptions', JSON.stringify(initial));
    }
  }, []);

  // Save to LocalStorage
  const saveWatchlist = (list: WatchlistItem[]) => {
    setWatchlist(list);
    localStorage.setItem('hk_ipo_simulated_subscriptions', JSON.stringify(list));
  };

  // Set default selected symbol
  useEffect(() => {
    if (ipos.length > 0 && !selectedSymbol) {
      const listed = ipos.find(i => i.status === 'listed');
      if (listed) {
        setSelectedSymbol(listed.symbol);
      } else {
        setSelectedSymbol(ipos[0].symbol);
      }
    }
  }, [ipos, selectedSymbol]);

  const handleAddSimulated = () => {
    const ipo = ipos.find(i => i.symbol === selectedSymbol);
    if (!ipo) return;

    // Check if already in watchlist
    if (watchlist.some(w => w.symbol === selectedSymbol)) {
      alert('該新股已在您的模擬申購名單中！');
      return;
    }

    const price = ipo.finalPrice || parseFloat(ipo.offerPriceRange.split('-')[1]) || parseFloat(ipo.offerPriceRange) || 10;
    const current = ipo.currentPrice || ipo.firstDayClose || price;
    const totalShares = lotsToSubscribe * ipo.boardLot;
    const totalPrincipal = totalShares * price;

    // Calculate simulated margin interest (simulated flat: 3.8% for 7 days)
    let interestPaid = 0;
    const marginPct = parseInt(marginChoice) || 0;
    if (marginPct > 0) {
      const loanAmount = totalPrincipal * (marginPct / 100);
      interestPaid = loanAmount * (0.038) * (7 / 365);
    }

    const newItem: WatchlistItem = {
      symbol: ipo.symbol,
      shares: totalShares,
      marginPercent: marginPct,
      interestPaid: parseFloat(interestPaid.toFixed(2)),
      entryPrice: price,
      currentPrice: current
    };

    const updated = [newItem, ...watchlist];
    saveWatchlist(updated);
  };

  const handleDelete = (symbol: string) => {
    const updated = watchlist.filter(item => item.symbol !== symbol);
    saveWatchlist(updated);
  };

  // Sync / refresh prices with underlying ipos list
  const handleRefresh = () => {
    const updated = watchlist.map(item => {
      const ipo = ipos.find(i => i.symbol === item.symbol);
      if (ipo) {
        return {
          ...item,
          currentPrice: ipo.currentPrice || ipo.firstDayClose || item.currentPrice
        };
      }
      return item;
    });
    saveWatchlist(updated);
  };

  // Calculate overall simulation statistics
  const getSimStats = () => {
    let totalInvestedPrincipal = 0;
    let totalSunkCosts = 0;
    let totalCurrentValue = 0;

    watchlist.forEach(item => {
      const costOfShares = item.shares * item.entryPrice;
      const transactionFees = costOfShares * 0.010085;
      const appFee = item.marginPercent > 0 ? 100 : 50;
      
      const sunkCost = item.interestPaid + appFee + transactionFees;
      const invested = costOfShares + sunkCost;
      
      // Calculate current value
      const val = item.shares * item.currentPrice;

      totalInvestedPrincipal += invested;
      totalSunkCosts += sunkCost;
      totalCurrentValue += val;
    });

    const netProfit = totalCurrentValue - (totalInvestedPrincipal - totalSunkCosts) - totalSunkCosts;
    const profitPercent = totalInvestedPrincipal > 0 ? (netProfit / totalInvestedPrincipal) * 100 : 0;

    return {
      totalInvestedPrincipal,
      totalSunkCosts,
      totalCurrentValue,
      netProfit,
      profitPercent
    };
  };

  const stats = getSimStats();

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full" id="simulated-subscriptions-panel">
      {/* Header */}
      <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-base">模擬新股認購看板</h3>
            <p className="text-xs text-gray-500">追蹤虛擬申購、模擬資金回報率與槓桿利息影響</p>
          </div>
        </div>

        <button
          onClick={handleRefresh}
          className="px-3 py-1.5 border border-gray-200 hover:border-gray-300 rounded-xl text-xs font-bold text-gray-600 hover:text-gray-800 transition-all flex items-center space-x-1 self-start sm:self-center"
          id="sim-refresh-btn"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>同步最新市價</span>
        </button>
      </div>

      {/* Add Subscription Form */}
      <div className="p-5 bg-indigo-50/20 border-b border-indigo-50/50 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="text-xs font-bold text-gray-600 block mb-1.5">選擇申購新股</label>
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            id="sim-ipo-select"
          >
            {ipos.map((ipo) => (
              <option key={ipo.symbol} value={ipo.symbol}>
                {ipo.symbol} {ipo.name} ({ipo.status === 'listed' ? '已上市' : '未上市'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-gray-600 block mb-1.5">認購手數</label>
          <input
            type="number"
            min="1"
            value={lotsToSubscribe}
            onChange={(e) => setLotsToSubscribe(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-mono focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-600 block mb-1.5">槓桿方式</label>
          <select
            value={marginChoice}
            onChange={(e) => setMarginChoice(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            id="sim-margin-select"
          >
            <option value="cash">現金全額 (不計息)</option>
            <option value="90">90% 融資 (10倍槓桿)</option>
            <option value="95">95% 融資 (20倍槓桿)</option>
          </select>
        </div>

        <button
          onClick={handleAddSimulated}
          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-1.5 h-[38px]"
          id="sim-add-btn"
        >
          <Plus className="h-4 w-4" />
          <span>加入虛擬組合</span>
        </button>
      </div>

      {/* Main Table / List */}
      <div className="flex-1 overflow-x-auto min-h-[220px]">
        {watchlist.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center justify-center h-full text-gray-400">
            <Calculator className="h-8 w-8 text-gray-300 mb-2" />
            <p className="text-xs font-medium">暫無模擬申購。請在上方選擇新股、手數並加入虛擬組合！</p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-xs text-gray-600">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-700 uppercase tracking-wider font-semibold text-[10px]">
              <tr>
                <th className="p-4">新股名稱</th>
                <th className="p-4 text-right">申購股份 / 成本</th>
                <th className="p-4 text-right">發行定價 / 現價</th>
                <th className="p-4 text-right">非退回費用(利息等)</th>
                <th className="p-4 text-right">模擬盈虧 (ROI)</th>
                <th className="p-4 text-center">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {watchlist.map((item) => {
                const ipo = ipos.find(i => i.symbol === item.symbol);
                const name = ipo?.name || item.symbol;
                
                // Financial calculations for this item
                const principal = item.shares * item.entryPrice;
                const brokerageFees = principal * 0.010085;
                const platformFee = item.marginPercent > 0 ? 100 : 50;
                const sunkCost = item.interestPaid + platformFee + brokerageFees;
                const totalCost = principal + sunkCost;
                
                // Current Value
                const curVal = item.shares * item.currentPrice;
                const itemNetProfit = curVal - principal - sunkCost;
                const itemRoi = totalCost > 0 ? (itemNetProfit / totalCost) * 100 : 0;

                const isProfit = itemNetProfit >= 0;

                return (
                  <tr key={item.symbol} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-gray-950 text-sm">{name}</div>
                      <div className="text-[10px] text-gray-400 font-mono mt-0.5">
                        {item.symbol}.HK • {item.marginPercent > 0 ? `${item.marginPercent}% 孖展` : '現金全額'}
                      </div>
                    </td>
                    <td className="p-4 text-right font-mono">
                      <div className="font-bold text-gray-900">{item.shares.toLocaleString()} 股</div>
                      <div className="text-[10px] text-gray-400">原始: HK$ {principal.toLocaleString()}</div>
                    </td>
                    <td className="p-4 text-right font-mono">
                      <div className="text-gray-900">HK$ {item.entryPrice.toFixed(2)}</div>
                      <div className="text-emerald-600 font-bold">HK$ {item.currentPrice.toFixed(2)}</div>
                    </td>
                    <td className="p-4 text-right font-mono text-red-600 font-semibold">
                      HK$ {sunkCost.toFixed(2)}
                    </td>
                    <td className="p-4 text-right font-mono">
                      <div className={`font-black flex items-center justify-end text-sm ${isProfit ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {isProfit ? '+' : ''}HK$ {itemNetProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className={`text-[10px] font-bold mt-0.5 ${isProfit ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {isProfit ? '▲' : '▼'} {itemRoi.toFixed(2)}%
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleDelete(item.symbol)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="刪除模擬紀錄"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Summary Footer */}
      {watchlist.length > 0 && (
        <div className="p-5 bg-gray-50 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div>
            <span className="text-[10px] text-gray-400 block uppercase font-bold tracking-wider">模擬申購總投入 (含雜費)</span>
            <span className="text-base font-extrabold text-gray-900 font-mono">
              HK$ {stats.totalInvestedPrincipal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 block uppercase font-bold tracking-wider">沉沒成本累計 (利息/手續費)</span>
            <span className="text-base font-extrabold text-red-600 font-mono">
              HK$ {stats.totalSunkCosts.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="p-3 bg-white border border-gray-200/60 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[9px] text-gray-400 block uppercase font-bold tracking-wider">綜合虛擬收益</span>
              <span className={`text-base font-black font-mono ${stats.netProfit >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {stats.netProfit >= 0 ? '+' : ''}{stats.netProfit.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
            <span className={`text-xs font-black font-mono px-2 py-1 rounded-lg ${
              stats.netProfit >= 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
            }`}>
              {stats.netProfit >= 0 ? '▲' : '▼'} {stats.profitPercent.toFixed(2)}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
