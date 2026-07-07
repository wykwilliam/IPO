import React, { useState } from 'react';
import { StockIPO } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  ReferenceLine
} from 'recharts';
import { BarChart3, TrendingUp, HelpCircle, ShieldAlert, Zap, Globe, DollarSign, Award } from 'lucide-react';

interface IPOChartComparisonProps {
  selectedIPO: StockIPO;
}

interface PeerComparisonData {
  symbol: string;
  name: string;
  industry: string;
  valuationMetric: 'PE' | 'PS';
  chartData: {
    name: string;
    '毛利率 (%)': number;
    '營收增速 (%)': number;
    '估值倍數': number;
    isTarget: boolean;
  }[];
  qualitativeAnalysis: {
    title: string;
    description: string;
    icon: any;
  }[];
}

const PEER_DATABASE: Record<string, PeerComparisonData> = {
  "02518": {
    symbol: "02518",
    name: "華潤飲料",
    industry: "食品飲料",
    valuationMetric: 'PE',
    chartData: [
      { name: "華潤飲料 (本股)", "毛利率 (%)": 44.7, "營收增速 (%)": 12.4, "估值倍數": 18.5, isTarget: true },
      { name: "農夫山泉 (09633)", "毛利率 (%)": 59.5, "營收增速 (%)": 15.2, "估值倍數": 28.2, isTarget: false },
      { name: "康師傅 (00322)", "毛利率 (%)": 30.5, "營收增速 (%)": 3.5, "估值倍數": 14.2, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 42.1, "營收增速 (%)": 7.8, "估值倍數": 19.5, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "渠道壁壘與供應鏈效率",
        description: "華潤飲料「怡寶」憑藉極高週轉率和渠道滲透率抵消了毛利率低於農夫山泉的劣勢（農夫山泉具備天然水源高溢價，毛利超59%）。",
        icon: Zap
      },
      {
        title: "估值折讓空間",
        description: "本股定價 18.5 倍 PE 相比農夫山泉 28 倍具備顯著的折讓，具備高安全邊際與強烈的估值收斂動力。",
        icon: Award
      },
      {
        title: "第二曲線增速",
        description: "其非水飲品增速良好，隨著茶飲料營收佔比增加，預期整體毛利率仍有 2-3% 的爬坡上行空間。",
        icon: TrendingUp
      }
    ]
  },
  "09680": {
    symbol: "09680",
    name: "地平線 (Horizon Robotics)",
    industry: "人工智能/半導體",
    valuationMetric: 'PS',
    chartData: [
      { name: "地平線 (本股)", "毛利率 (%)": 72.0, "營收增速 (%)": 151.6, "估值倍數": 16.5, isTarget: true },
      { name: "寒武紀 (688256)", "毛利率 (%)": 65.2, "營收增速 (%)": -12.5, "估值倍數": 32.4, isTarget: false },
      { name: "黑芝麻 (02533)", "毛利率 (%)": 24.7, "營收增速 (%)": 48.2, "估值倍數": 22.0, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 48.5, "營收增速 (%)": 28.6, "估值倍數": 18.2, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "頂尖軟硬一體毛利",
        description: "72%的毛利率在國產智駕芯片賽道名列前茅，主要得益於高度成熟的授權與工具鏈銷售，相比傳統純硬件更具溢價能力。",
        icon: Award
      },
      {
        title: "爆發式營收增速",
        description: "151.6%的超高增長傲視群雄，與理想、比亞迪等新能源大廠的合資深度綁定，保證了未來3年的出貨能見度。",
        icon: Zap
      },
      {
        title: "稀缺性定價合理性",
        description: "16.5x 的 PS (市銷率) 雖然看似高企，但考慮到增速是同業平均的 5 倍以上，該稀缺龍頭估值完全在溢價合理範圍內。",
        icon: Globe
      }
    ]
  },
  "00300": {
    symbol: "00300",
    name: "美的集團",
    industry: "消費電子/家電",
    valuationMetric: 'PE',
    chartData: [
      { name: "美的集團 (本股)", "毛利率 (%)": 27.2, "營收增速 (%)": 10.3, "估值倍數": 11.2, isTarget: true },
      { name: "海爾智家 (06690)", "毛利率 (%)": 31.5, "營收增速 (%)": 7.2, "估值倍數": 14.5, isTarget: false },
      { name: "格力電器 (000651)", "毛利率 (%)": 28.6, "營收增速 (%)": 4.8, "估值倍數": 8.5, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 28.1, "營收增速 (%)": 6.5, "估值倍數": 12.0, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "極高資本報酬率 (ROE)",
        description: "雖然毛利率略低於主打高端出海的海爾智家，但美的憑藉精益供應鏈和工業自動化，資產周轉率極高，淨資產收益率長期穩超 20%。",
        icon: Zap
      },
      {
        title: "H 股發行折讓套利",
        description: "本次發行定價相比 A 股現行股價折讓約 20% 以上，造就了 11.2 倍的防守性 PE 以及預期高於 5.5% 的超高股息率。",
        icon: DollarSign
      },
      {
        title: "高端化與海外整合",
        description: "旗下庫卡(KUKA)機器人與東芝(Toshiba)家電海外品牌整合，是支持其高估值再評價的重要增長底盤。",
        icon: Globe
      }
    ]
  },
  "02555": {
    symbol: "02555",
    name: "茶百道",
    industry: "餐飲連鎖",
    valuationMetric: 'PE',
    chartData: [
      { name: "茶百道 (本股)", "毛利率 (%)": 34.4, "營收增速 (%)": 34.8, "估值倍數": 22.5, isTarget: true },
      { name: "奈雪的茶 (02150)", "毛利率 (%)": 15.6, "營收增速 (%)": 18.2, "估值倍數": 45.0, isTarget: false },
      { name: "達美樂 (01405)", "毛利率 (%)": 28.2, "營收增速 (%)": 22.5, "估值倍數": 38.0, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 26.5, "營收增速 (%)": 21.0, "估值倍數": 25.5, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "輕資產加盟之高利潤",
        description: "34.4% 的毛利率在同業中優勢顯著，主要是加盟模式下原料供應和特許經營權收入佔比高，相比奈雪的直營重資產更易釋放高利潤。",
        icon: Award
      },
      {
        title: "首日定價博弈偏高",
        description: "發行市盈率 22.5 倍在港股餐飲中游，首日公開發售認購足額程度偏低，造成了二級市場對溢價消化不良的破發警訊。",
        icon: ShieldAlert
      },
      {
        title: "下沉市場競爭烈度",
        description: "加盟擴張紅利逐步放緩，與蜜雪冰城及霸王茶姬的紅海戰役使得利潤中樞在中長期面臨重整挑戰。",
        icon: TrendingUp
      }
    ]
  },
  "02533": {
    symbol: "02533",
    name: "黑芝麻智能",
    industry: "半導體",
    valuationMetric: 'PS',
    chartData: [
      { name: "黑芝麻智能 (本股)", "毛利率 (%)": 24.7, "營收增速 (%)": 48.2, "估值倍數": 22.0, isTarget: true },
      { name: "聯發科 (2454)", "毛利率 (%)": 48.5, "營收增速 (%)": 11.2, "估值倍數": 6.2, isTarget: false },
      { name: "地平線 (09680)", "毛利率 (%)": 72.0, "營收增速 (%)": 151.6, "估值倍數": 16.5, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 39.5, "營收增速 (%)": 20.4, "估值倍數": 12.5, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "毛利劣勢面臨壓力",
        description: "24.7% 的毛利率低於地平線(72%)，表明自研IP比重及核心算力晶片生態授權模式仍處於早期，依賴重資產封測與代工外包。",
        icon: ShieldAlert
      },
      {
        title: "高成長與高昂投入",
        description: "48.2% 的增速優於行業平均，得益於華山系列車載SoC在國產車企中進入量產定點。但研發支出對營收佔比極高，未來兩年仍有燒錢壓力。",
        icon: Zap
      },
      {
        title: "特專科技(18C)流動性",
        description: "作為首家在港以 18C 章上市的特專芯片公司，受限於香港市場對無盈利硬科技的風險偏好，短期流動性與股價定價偏向防守。",
        icon: Globe
      }
    ]
  },
  "06936": {
    symbol: "06936",
    name: "順豐控股",
    industry: "物流運輸",
    valuationMetric: 'PE',
    chartData: [
      { name: "順豐控股 (本股)", "毛利率 (%)": 13.8, "營收增速 (%)": 8.1, "估值倍數": 15.4, isTarget: true },
      { name: "中通快遞 (02057)", "毛利率 (%)": 29.2, "營收增速 (%)": 10.5, "估值倍數": 18.2, isTarget: false },
      { name: "圓通速遞 (600233)", "毛利率 (%)": 11.5, "營收增速 (%)": 12.4, "估值倍數": 12.0, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 16.5, "營收增速 (%)": 9.5, "估值倍數": 14.2, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "直營制重資產與定價權",
        description: "順豐採用全直營重資產快遞模式，毛利率（13.8%）雖低於以加盟轉運網絡為主的電商快遞龍頭中通（29.2%），但具備時效件的絕對定價權與品牌溢價。",
        icon: Award
      },
      {
        title: "AH 股估值聯動",
        description: "在港股 H 股 15.4 倍的定價，相比其在 A 股通常交易在 18-20 倍的市盈率有約 15% 的折讓。在國際大盤股中有很好的長線托底支撐。",
        icon: DollarSign
      },
      {
        title: "出海全球化與物流科技",
        description: "募集資金深度用於東南亞嘉里物流(Kerry Logistics)的整合與鄂州花湖機場航空樞紐的鏈接，提供強大的二次成長故事。",
        icon: Globe
      }
    ]
  },
  "09999": {
    symbol: "09999",
    name: "智能出行科技",
    industry: "自動駕駛/軟件",
    valuationMetric: 'PS',
    chartData: [
      { name: "智能出行 (本股)", "毛利率 (%)": -15.2, "營收增速 (%)": 185.0, "估值倍數": 15.0, isTarget: true },
      { name: "知行科技 (01274)", "毛利率 (%)": 11.8, "營收增速 (%)": 45.4, "估值倍數": 8.5, isTarget: false },
      { name: "如祺出行 (09680)", "毛利率 (%)": 6.8, "營收增速 (%)": 25.0, "估值倍數": 10.2, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 10.5, "營收增速 (%)": 55.0, "估值倍數": 11.0, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "Robotaxi 初期折舊壓力",
        description: "毛利率為 -15.2%（為負值），主要由於無人出租車隊初期車輛採購、高額激光雷達折舊以及地圖調研開支龐大，仍需規模化以實現毛利扭虧。",
        icon: ShieldAlert
      },
      {
        title: "領跑行業的增長引擎",
        description: "185.0% 的營收增速居行業前列，隨著一二線城市常態化商用路測解禁，高成長的訂單流水是其支持 15x PS 估值的主要依託。",
        icon: Zap
      },
      {
        title: "高研發費用率與資金安全",
        description: "研發開支巨大，中短期依賴一線主權基石基金的保駕護航。一旦商業化閉環跑通，毛利率具備極大向上修復彈性。",
        icon: Award
      }
    ]
  },
  "08888": {
    symbol: "08888",
    name: "宏寰新能源",
    industry: "新能源/環保",
    valuationMetric: 'PE',
    chartData: [
      { name: "宏寰新能源 (本股)", "毛利率 (%)": 38.4, "營收增速 (%)": 18.2, "估值倍數": 16.8, isTarget: true },
      { name: "龍源電力 (00916)", "毛利率 (%)": 42.5, "營收增速 (%)": 5.2, "估值倍數": 12.5, isTarget: false },
      { name: "信義光能 (00968)", "毛利率 (%)": 26.2, "營收增速 (%)": 20.4, "估值倍數": 14.8, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 32.5, "營收增速 (%)": 12.0, "估值倍數": 13.5, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "優質水風光一體毛利",
        description: "38.4% 的毛利率優於行業平均水準，主因其中國西南地區風力發電與水力儲能具備天然地理屏障，發電上網利用小時數極高。",
        icon: Award
      },
      {
        title: "綠色信貸利息優勢",
        description: "具備央國企融資背景，發債和綠色信貸利率極低（常年在2.5-2.8%左右），極大降低了重資產發電組件鋪設的負債成本。",
        icon: DollarSign
      },
      {
        title: "政策性回撥與高息資產",
        description: "在電網回撥機制完善和可再生能源補貼清算下，未來具備轉為高股息防守型資產（預計股息率大於4.8%）的巨大潛力。",
        icon: TrendingUp
      }
    ]
  },
  "07777": {
    symbol: "07777",
    name: "華夏大模型科技",
    industry: "人工智能/軟件",
    valuationMetric: 'PS',
    chartData: [
      { name: "華夏大模型 (本股)", "毛利率 (%)": 62.5, "營收增速 (%)": 320.0, "估值倍數": 18.2, isTarget: true },
      { name: "百度集團 (09888)", "毛利率 (%)": 51.5, "營收增速 (%)": 6.8, "估值倍數": 2.2, isTarget: false },
      { name: "商湯科技 (00020)", "毛利率 (%)": 44.5, "營收增速 (%)": 15.2, "估值倍數": 8.5, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 48.5, "營收增速 (%)": 45.0, "估值倍數": 7.5, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "高純度大模型毛利",
        description: "62.5% 的高毛利是由於其私有化部署和訂製化大模型API調用具有極低的可變成本。這使其盈利底盤比依賴大量硬件轉包的商湯更為紮實。",
        icon: Award
      },
      {
        title: "爆裂性增速故事",
        description: "320% 的營收成長居於全港股 AI 概念股之冠。主要是大模型在金融與政務垂直場景的「殺手級」私有化合約密集落地簽約。",
        icon: Zap
      },
      {
        title: "估值溢價的消化能力",
        description: "18.2x PS 相比行業平均有大幅度溢價，但若能延續當前3位數的年增長率，估值將在1.5年內迅速消化至單位數，是典型的高成長核心智產標的。",
        icon: Globe
      }
    ]
  }
};

export default function IPOChartComparison({ selectedIPO }: IPOChartComparisonProps) {
  const [activeTab, setActiveTab] = useState<'gross-margin' | 'revenue-growth' | 'valuation'>('gross-margin');

  // Find or fallback comparison data
  const comparison = PEER_DATABASE[selectedIPO.symbol] || {
    symbol: selectedIPO.symbol,
    name: selectedIPO.name,
    industry: selectedIPO.industry,
    valuationMetric: 'PE' as const,
    chartData: [
      { name: `${selectedIPO.name} (本股)`, "毛利率 (%)": 45.0, "營收增速 (%)": parseFloat(selectedIPO.prospectusHighlights.growthRate) || 12.0, "估值倍數": parseFloat(selectedIPO.prospectusHighlights.valuationPE) || 15.0, isTarget: true },
      { name: "同業競品 A", "毛利率 (%)": 35.0, "營收增速 (%)": 8.5, "估值倍數": 18.0, isTarget: false },
      { name: "行業平均", "毛利率 (%)": 38.0, "營收增速 (%)": 10.0, "估值倍數": 14.0, isTarget: false }
    ],
    qualitativeAnalysis: [
      {
        title: "穩健的行業地位",
        description: `${selectedIPO.name} 在 ${selectedIPO.industry} 行業具備良好的成長背景。當前估值與毛利水準與同類競品大體持平。`,
        icon: Award
      },
      {
        title: "成長性展望",
        description: "其招股書披露的歷史增長良好，可望在香港交易所上市後憑藉資本優勢開展下沉市場的整合擴張。",
        icon: TrendingUp
      }
    ]
  };

  const getMetricTitle = () => {
    switch (activeTab) {
      case 'gross-margin':
        return '行業毛利率 (%) 對比';
      case 'revenue-growth':
        return '年營收增長率 (%) 對比';
      case 'valuation':
        return `發行估值倍數 (${comparison.valuationMetric} 倍) 對比`;
    }
  };

  const getActiveDataKey = () => {
    switch (activeTab) {
      case 'gross-margin':
        return '毛利率 (%)';
      case 'revenue-growth':
        return '營收增速 (%)';
      case 'valuation':
        return '估值倍數';
    }
  };

  const currentKey = getActiveDataKey();

  // Custom bar component to highlight the selected/target IPO
  const CustomBar = (props: any) => {
    const { fill, x, y, width, height, payload } = props;
    // Highlight target in deep indigo/teal and others in light grays
    const barColor = payload.isTarget
      ? 'url(#colorTarget)'
      : payload.name.includes('平均')
      ? '#94a3b8' // Slate-400 for average
      : '#cbd5e1'; // Slate-300 for peers

    return (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={barColor}
        rx={6}
        ry={6}
        className="transition-all duration-300 hover:opacity-90"
      />
    );
  };

  // Custom Tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-800 text-white p-3 rounded-xl shadow-xl font-sans text-xs">
          <p className="font-bold mb-1.5 text-slate-200">{data.name}</p>
          <div className="space-y-1">
            <div className="flex justify-between space-x-4">
              <span className="text-slate-400">毛利率:</span>
              <span className="font-mono font-bold text-emerald-400">{data['毛利率 (%)']}%</span>
            </div>
            <div className="flex justify-between space-x-4">
              <span className="text-slate-400">營收增速:</span>
              <span className="font-mono font-bold text-sky-400">{data['營收增速 (%)']}%</span>
            </div>
            <div className="flex justify-between space-x-4">
              <span className="text-slate-400">估值 ({comparison.valuationMetric}):</span>
              <span className="font-mono font-bold text-amber-400">
                {data['估值倍數'] ? `${data['估值倍數']}x` : 'N/A'}
              </span>
            </div>
          </div>
          {data.isTarget && (
            <div className="mt-2 pt-1 border-t border-slate-800 text-[10px] text-indigo-300 font-bold">
              ★ 目前選定之 IPO
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full" id="ipo-industry-comparison-panel">
      {/* Panel Header */}
      <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-base">行業對比與同業定位</h3>
            <p className="text-xs text-gray-500">
              將 {selectedIPO.name} 與已上市同行競品、行業均值進行核心財務透視
            </p>
          </div>
        </div>
        <div className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2.5 py-1 rounded-lg">
          行業分類: {selectedIPO.industry}
        </div>
      </div>

      {/* Chart Navigation Tabs */}
      <div className="px-5 pt-4 bg-white flex border-b border-gray-100">
        {[
          { id: 'gross-margin', label: '毛利率對比 %', metric: 'grossMargin' },
          { id: 'revenue-growth', label: '營收增速 %', metric: 'growthRate' },
          { id: 'valuation', label: `估值倍數 (${comparison.valuationMetric})`, metric: 'valuation' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 -mb-[2px] ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chart Area */}
      <div className="p-5 flex-1 min-h-[300px] bg-gradient-to-b from-white to-gray-50/40">
        <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider mb-4 flex items-center space-x-1.5">
          <span>{getMetricTitle()}</span>
          <span className="text-[10px] font-normal text-gray-400 lowercase">(招股書數據 & 近一季財報)</span>
        </h4>

        {/* Recharts Container */}
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparison.chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <defs>
                <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.95}/>
                  <stop offset="95%" stopColor="#4338ca" stopOpacity={0.95}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="name"
                tick={{ fill: '#64748b', fontSize: 10 }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 10 }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
                unit={activeTab === 'valuation' ? 'x' : '%'}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(241, 245, 249, 0.5)' }} />
              <Bar
                dataKey={currentKey}
                shape={<CustomBar />}
                radius={[6, 6, 0, 0]}
                maxBarSize={45}
              />
              {/* Reference line for industry average */}
              {comparison.chartData.find(d => d.name.includes('平均')) && (
                <ReferenceLine
                  y={comparison.chartData.find(d => d.name.includes('平均'))?.[currentKey]}
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  label={{
                    value: '行業平均',
                    fill: '#64748b',
                    fontSize: 9,
                    fontWeight: 'bold',
                    position: 'top'
                  }}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dynamic Qualitative Peer Breakdown Cards */}
      <div className="p-5 border-t border-gray-100 bg-gray-50 grid grid-cols-1 md:grid-cols-3 gap-4">
        {comparison.qualitativeAnalysis.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <div key={index} className="bg-white border border-gray-100/80 p-4 rounded-xl shadow-sm flex flex-col space-y-2">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                  <IconComponent className="h-4 w-4" />
                </div>
                <h5 className="font-bold text-gray-900 text-xs">{item.title}</h5>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
