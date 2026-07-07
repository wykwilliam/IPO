import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Cache for Finnhub IPO data to minimize API calls
let finnhubCache: any = null;
let lastCacheTime = 0;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 2. Fetch IPOs from Finnhub
app.get('/api/ipo/finnhub', async (req, res) => {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    return res.json({
      success: false,
      message: 'FINNHUB_API_KEY 未設定，使用預設本地精選數據。您可以前往 AI Studio 的 Settings > Secrets 配置密鑰。',
      ipoCalendar: []
    });
  }

  // Check cache
  const now = Date.now();
  if (finnhubCache && (now - lastCacheTime < CACHE_DURATION)) {
    return res.json({ success: true, source: 'cache', ipoCalendar: finnhubCache });
  }

  try {
    // Look back 6 months and forward 3 months
    const today = new Date();
    const fromDate = new Date();
    fromDate.setMonth(today.getMonth() - 6);
    const toDate = new Date();
    toDate.setMonth(today.getMonth() + 3);

    const fromStr = fromDate.toISOString().split('T')[0];
    const toStr = toDate.toISOString().split('T')[0];

    const finnhubUrl = `https://finnhub.io/api/v1/calendar/ipo?from=${fromStr}&to=${toStr}&token=${apiKey}`;
    const response = await fetch(finnhubUrl);
    if (!response.ok) {
      throw new Error(`Finnhub returned status ${response.status}`);
    }

    const data = await response.json();
    const rawCalendar = data.ipoCalendar || [];

    // Filter and map to HKEX IPOs
    // Typically HK stocks have symbol with ".HK" or are on "Hong Kong Stock Exchange" or "HKEX"
    const hkIpos = rawCalendar.filter((ipo: any) => {
      const exchangeStr = (ipo.exchange || '').toLowerCase();
      const symbolStr = (ipo.symbol || '').toLowerCase();
      return (
        exchangeStr.includes('hong kong') ||
        exchangeStr.includes('hkex') ||
        exchangeStr.includes('hk') ||
        symbolStr.endsWith('.hk') ||
        /^\d{4,5}$/.test(ipo.symbol) // numeric symbol
      );
    }).map((ipo: any) => {
      // Standardize the fields
      let cleanSymbol = ipo.symbol || '';
      if (cleanSymbol.endsWith('.HK')) {
        cleanSymbol = cleanSymbol.replace('.HK', '');
      } else if (cleanSymbol.endsWith('.hk')) {
        cleanSymbol = cleanSymbol.replace('.hk', '');
      }
      // Zero-pad to 5 digits if it is numeric and shorter
      if (/^\d+$/.test(cleanSymbol)) {
        cleanSymbol = cleanSymbol.padStart(5, '0');
      }

      return {
        symbol: cleanSymbol,
        name: ipo.name,
        englishName: ipo.name,
        listingDate: ipo.date || '',
        offerPriceRange: ipo.price ? `${ipo.price}` : '待定',
        finalPrice: ipo.price ? parseFloat(ipo.price) : 0,
        boardLot: 200, // fallback
        industry: '多元化行業 (Finnhub)',
        marketCap: ipo.totalSharesValue ? `HK$ ${(ipo.totalSharesValue / 1e8).toFixed(1)} 億` : '待定',
        overSubscribed: 'Finnhub數據',
        firstDayClose: 0,
        firstDayReturn: 'N/A',
        currentPrice: ipo.price ? parseFloat(ipo.price) : 0,
        businessSummary: `${ipo.name} 公司 IPO 計劃。上市地點為香港交易所。`,
        status: new Date(ipo.date) > new Date() ? 'upcoming' : 'listed',
        prospectusHighlights: {
          revenue: '參見招股書',
          netProfit: '參見招股書',
          growthRate: 'N/A',
          valuationPE: 'N/A',
          sponsor: '待公佈'
        }
      };
    });

    finnhubCache = hkIpos;
    lastCacheTime = now;

    res.json({ success: true, source: 'api', ipoCalendar: hkIpos });
  } catch (error: any) {
    console.error('Finnhub API Error:', error);
    res.json({
      success: false,
      message: `讀取 Finnhub API 失敗: ${error.message || error}`,
      ipoCalendar: []
    });
  }
});

// 3. AI analysis of an IPO prospectus via Gemini
app.post('/api/ipo/analyze', async (req, res) => {
  const { symbol, name, englishName, industry, businessSummary, status, prospectusHighlights } = req.body;

  if (!symbol || !name) {
    return res.status(400).json({ error: 'Missing stock symbol or name' });
  }

  try {
    const prompt = `
      請作為一名資深香港證券分析師，針對以下港股 IPO 進行深度商業、財務及投資價值分析。
      
      公司基本信息：
      - 股票代號：${symbol}
      - 公司名稱：${name} (${englishName || ''})
      - 所屬行業：${industry}
      - 業務摘要：${businessSummary}
      - 財務概況：
        * 營收：${prospectusHighlights?.revenue || '待定'}
        * 淨利潤/虧損：${prospectusHighlights?.netProfit || '待定'}
        * 增長率：${prospectusHighlights?.growthRate || '待定'}
        * 估值/PE：${prospectusHighlights?.valuationPE || '待定'}
        * 聯席保薦人：${prospectusHighlights?.sponsor || '待定'}
      
      請依據你對該行業及香港資本市場的深厚理解，深入剖析其：
      1. 商業模式與核心競爭力 (businessAnalysis)。
      2. 3個主要的投資亮點/增長催化劑 (investmentHighlights)。
      3. 3個核心的風險因子或潛在痛點 (keyRisks)。
      4. 估值合理性分析，並對其發行價範圍/估值水平進行點評 (valuationAnalysis)。
      5. 市場認購情緒、保薦人過往歷史業績及基石投資者實力分析 (pricingSentiment)。
      6. 給予 0.0 到 10.0 的認購推薦評分 (rating)，以及一個明確的認購建議 (recommendation)：
         - STRONG_SUBSCRIBE (強力認購)
         - SUBSCRIBE (建議認購)
         - NEUTRAL (中性/觀望)
         - AVOID (迴避認購)
         - STRONG_AVOID (強烈迴避)
      7. 提供一小段精闢的申購導言或評語 (recommendationText)。

      重要提示：請使用繁體中文(Traditional Chinese)撰寫分析內容。如果該股目前尚未盈利或處於特定賽道（如18C特專科技、18A生科），請在估值分析中特別點出其特有邏輯。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "你是一位精通港股新股市場(HKEX IPO)的專業分析師，擅長從招股書和行業競爭格局中挖掘公司核心亮點、風險、估值以及給出權威的認購建議。分析務必客觀、深度、富有見地，並使用繁體中文(香港/台灣習慣用語)。",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            symbol: { type: Type.STRING },
            name: { type: Type.STRING },
            rating: { type: Type.NUMBER, description: "評分分值 (0.0 到 10.0 之間的一位小數)" },
            recommendation: { type: Type.STRING, description: "認購建議。必須是: STRONG_SUBSCRIBE, SUBSCRIBE, NEUTRAL, AVOID, STRONG_AVOID 之一" },
            recommendationText: { type: Type.STRING, description: "一小段申購總結或評語（繁體中文）" },
            businessAnalysis: { type: Type.STRING, description: "商業模式與核心產品線深度剖析（繁體中文）" },
            investmentHighlights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "至少3個主要投資亮點，列表形式（繁體中文）"
            },
            keyRisks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "至少3個主要潛在風險或疑慮，列表形式（繁體中文）"
            },
            valuationAnalysis: { type: Type.STRING, description: "估值水平及定價合理性分析，同行對比點評（繁體中文）" },
            pricingSentiment: { type: Type.STRING, description: "市場認購熱度、保薦人歷史表現與基石投資者陣容點評（繁體中文）" }
          },
          required: [
            'symbol',
            'name',
            'rating',
            'recommendation',
            'recommendationText',
            'businessAnalysis',
            'investmentHighlights',
            'keyRisks',
            'valuationAnalysis',
            'pricingSentiment'
          ]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error('Gemini did not return any content');
    }

    const analysisData = JSON.parse(resultText);
    res.json(analysisData);
  } catch (error: any) {
    console.error('Gemini Analysis Error:', error);
    res.status(500).json({
      error: 'AI 招股書深度分析失敗',
      details: error.message || error
    });
  }
});

// 4. AI Market Stock Picker and Momentum Analysis via Gemini
app.post('/api/stock-picker/analyze', async (req, res) => {
  const { symbol, name, industry, yesterdayClose, todayClose, changePct, volume, volumeIncrease, reason } = req.body;

  if (!symbol || !name) {
    return res.status(400).json({ error: 'Missing stock symbol or name' });
  }

  try {
    const prompt = `
      請作為一名精通港股二級市場、量化動量策略與資金流向的頂尖AI投資科學家，針對以下今天盤中/收市表現異常強勁（尤其是單日漲幅超10%）的爆升股票進行深度量化動量與催化劑分析。
      
      股票基本資料：
      - 股票代碼：${symbol}
      - 股票名稱：${name}
      - 所屬行業/板塊：${industry}
      - 昨日收市價：${yesterdayClose} 元
      - 今日最新價：${todayClose} 元
      - 今日單日漲幅：${changePct}% (昨日與今日對比)
      - 今日成交量/成交額：${volume}
      - 成交量較前五日均值增幅：${volumeIncrease}
      - 市場傳聞/已公佈利好消息：${reason}
      
      請依據你對港股市場交易規則、宏觀政策、行業板塊效應以及量化技術指標的深度理解，產出以下分析：
      1. 爆發誘因與核心催化劑 (catalyst)：深入分析觸發今日該股大漲（尤其是單日升10%以上）的背後核心驅動力，包括政策利好、財報超預期、重大業務突破或資金抱團炒作等。
      2. 主力資金流向分析 (capitalFlow)：對今日交易中的主力資金、機構席位買賣、北水（港股通）流入情況、大單成交占比等進行合理推演與精闢分析。
      3. 明日走勢與AI概率預估 (outlook)：評估今日大漲後，明日或短期內上漲動能是否具有持續性，給出具體的延續概率、市場預期以及支撐阻力帶。
      4. 推薦操作與量化評分：
         - 給予 0.0 到 10.0 的「AI 爆點動量評分」 (rating)。
         - 給出明確的交易評級 (recommendation)，只能是以下四者之一：
           * STRONG_BUY (強力買入 - 動量極強且催化劑可持續)
           * BUY (建議買入 - 技術面優質且有資金支持)
           * HOLD (繼續持有 - 短期有回調風險，不宜追高)
           * REDUCE (建議減持 - 消息面出盡或純屬投機炒作)
         - 預測短線目標價 (targetPrice) 和 止損價 (stopLoss)。
         
      注意：請完全使用繁體中文（Hong Kong/Taiwan terminology）回答。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "你是一位精通港股短線動量交易、機構資金流向分析及AI智慧選股的專業導師。分析內容必須專業、深刻、客觀，避免空洞的套話，並使用港式繁體中文。",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            symbol: { type: Type.STRING },
            name: { type: Type.STRING },
            rating: { type: Type.NUMBER, description: "動量評分 (0.0 到 10.0)" },
            recommendation: { type: Type.STRING, description: "操作評級。必須是: STRONG_BUY, BUY, HOLD, REDUCE 之一" },
            catalyst: { type: Type.STRING, description: "爆發誘因與核心催化劑解析（繁體中文）" },
            capitalFlow: { type: Type.STRING, description: "主力資金流向分析（繁體中文）" },
            outlook: { type: Type.STRING, description: "明日走勢與AI概率預估（繁體中文）" },
            targetPrice: { type: Type.NUMBER, description: "預期短線目標價 (數字)" },
            stopLoss: { type: Type.NUMBER, description: "短線防守/止損價 (數字)" }
          },
          required: [
            'symbol',
            'name',
            'rating',
            'recommendation',
            'catalyst',
            'capitalFlow',
            'outlook',
            'targetPrice',
            'stopLoss'
          ]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error('Gemini model did not return output');
    }

    const analysisData = JSON.parse(resultText);
    res.json(analysisData);
  } catch (error: any) {
    console.error('AI Stock Selection Analysis Error:', error);
    res.status(500).json({
      error: 'AI 爆升股深度解析失敗',
      details: error.message || error
    });
  }
});

// Create Vite server or serve static assets based on environment
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[HK IPO Analysis] Server running on http://localhost:${PORT}`);
  });
}

startServer();
