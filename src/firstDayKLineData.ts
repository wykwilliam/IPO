export interface KLinePoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number; // in Millions (HK$ or shares)
}

export interface StockFirstDayData {
  symbol: string;
  name: string;
  offerPrice: number;
  firstDayClose: number;
  firstDayHigh: number;
  firstDayLow: number;
  turnoverAmount: string; // 成交額
  turnoverRate: string;   // 換手率
  kline: KLinePoint[];
}

export const FIRST_DAY_KLINE_DATABASE: Record<string, StockFirstDayData> = {
  "02518": {
    symbol: "02518",
    name: "華潤飲料",
    offerPrice: 14.50,
    firstDayClose: 16.68,
    firstDayHigh: 16.90,
    firstDayLow: 14.80,
    turnoverAmount: "12.84億 HK$",
    turnoverRate: "28.5%",
    kline: [
      { time: "09:30-10:30", open: 15.20, high: 16.20, low: 14.80, close: 15.80, volume: 45.2 },
      { time: "10:30-11:30", open: 15.80, high: 16.50, low: 15.60, close: 16.20, volume: 28.5 },
      { time: "11:30-12:00", open: 16.20, high: 16.35, low: 15.90, close: 16.10, volume: 15.1 },
      { time: "13:00-14:00", open: 16.10, high: 16.40, low: 15.85, close: 16.00, volume: 12.4 },
      { time: "14:00-15:00", open: 16.00, high: 16.60, low: 15.95, close: 16.45, volume: 19.8 },
      { time: "15:00-16:00", open: 16.45, high: 16.90, low: 16.30, close: 16.68, volume: 32.6 }
    ]
  },
  "00300": {
    symbol: "00300",
    name: "美的集團",
    offerPrice: 54.80,
    firstDayClose: 59.10,
    firstDayHigh: 60.00,
    firstDayLow: 56.50,
    turnoverAmount: "34.52億 HK$",
    turnoverRate: "18.2%",
    kline: [
      { time: "09:30-10:30", open: 57.20, high: 59.50, low: 56.50, close: 58.00, volume: 120.4 },
      { time: "10:30-11:30", open: 58.00, high: 58.80, low: 57.60, close: 58.40, volume: 75.2 },
      { time: "11:30-12:00", open: 58.40, high: 58.90, low: 58.20, close: 58.60, volume: 40.8 },
      { time: "13:00-14:00", open: 58.60, high: 59.00, low: 58.40, close: 58.80, volume: 35.1 },
      { time: "14:00-15:00", open: 58.80, high: 59.60, low: 58.50, close: 59.20, volume: 55.6 },
      { time: "15:00-16:00", open: 59.20, high: 60.00, low: 59.00, close: 59.10, volume: 90.3 }
    ]
  },
  "09680": {
    symbol: "09680",
    name: "地平線 (Horizon Robotics)",
    offerPrice: 3.99,
    firstDayClose: 4.10,
    firstDayHigh: 4.30,
    firstDayLow: 3.80,
    turnoverAmount: "21.60億 HK$",
    turnoverRate: "32.1%",
    kline: [
      { time: "09:30-10:30", open: 4.15, high: 4.30, low: 3.90, close: 4.02, volume: 78.4 },
      { time: "10:30-11:30", open: 4.02, high: 4.12, low: 3.80, close: 3.95, volume: 45.1 },
      { time: "11:30-12:00", open: 3.95, high: 4.00, low: 3.88, close: 3.90, volume: 22.8 },
      { time: "13:00-14:00", open: 3.90, high: 4.05, low: 3.85, close: 4.00, volume: 18.5 },
      { time: "14:00-15:00", open: 4.00, high: 4.15, low: 3.98, close: 4.08, volume: 31.2 },
      { time: "15:00-16:00", open: 4.08, high: 4.20, low: 4.05, close: 4.10, volume: 55.4 }
    ]
  },
  "02555": {
    symbol: "02555",
    name: "茶百道",
    offerPrice: 17.50,
    firstDayClose: 12.80,
    firstDayHigh: 17.00,
    firstDayLow: 12.10,
    turnoverAmount: "4.86億 HK$",
    turnoverRate: "15.4%",
    kline: [
      { time: "09:30-10:30", open: 16.20, high: 17.00, low: 14.50, close: 14.80, volume: 25.4 },
      { time: "10:30-11:30", open: 14.80, high: 15.20, low: 13.80, close: 14.00, volume: 15.2 },
      { time: "11:30-12:00", open: 14.00, high: 14.20, low: 13.50, close: 13.60, volume: 8.1 },
      { time: "13:00-14:00", open: 13.60, high: 13.90, low: 12.50, close: 12.80, volume: 12.3 },
      { time: "14:00-15:00", open: 12.80, high: 13.10, low: 12.10, close: 12.30, volume: 14.7 },
      { time: "15:00-16:00", open: 12.30, high: 13.00, low: 12.20, close: 12.80, volume: 20.9 }
    ]
  },
  "02533": {
    symbol: "02533",
    name: "黑芝麻智能",
    offerPrice: 28.00,
    firstDayClose: 20.45,
    firstDayHigh: 28.50,
    firstDayLow: 19.80,
    turnoverAmount: "1.25億 HK$",
    turnoverRate: "8.9%",
    kline: [
      { time: "09:30-10:30", open: 27.50, high: 28.50, low: 24.00, close: 24.50, volume: 4.8 },
      { time: "10:30-11:30", open: 24.50, high: 25.10, low: 22.00, close: 22.30, volume: 2.5 },
      { time: "11:30-12:00", open: 22.30, high: 22.80, low: 21.00, close: 21.50, volume: 1.1 },
      { time: "13:00-14:00", open: 21.50, high: 22.00, low: 19.80, close: 20.10, volume: 1.8 },
      { time: "14:00-15:00", open: 20.10, high: 21.30, low: 20.00, close: 20.80, volume: 2.1 },
      { time: "15:00-16:00", open: 20.80, high: 21.10, low: 20.20, close: 20.45, volume: 3.2 }
    ]
  },
  "06936": {
    symbol: "06936",
    name: "順豐控股",
    offerPrice: 34.30,
    firstDayClose: 36.50,
    firstDayHigh: 37.20,
    firstDayLow: 33.90,
    turnoverAmount: "18.42億 HK$",
    turnoverRate: "12.4%",
    kline: [
      { time: "09:30-10:30", open: 34.80, high: 36.20, low: 33.90, close: 35.50, volume: 6.8 },
      { time: "10:30-11:30", open: 35.50, high: 36.50, low: 35.20, close: 36.00, volume: 4.1 },
      { time: "11:30-12:00", open: 36.00, high: 36.15, low: 35.70, close: 35.90, volume: 2.2 },
      { time: "13:00-14:00", open: 35.90, high: 36.40, low: 35.80, close: 36.10, volume: 1.9 },
      { time: "14:00-15:00", open: 36.10, high: 36.80, low: 36.00, close: 36.35, volume: 3.4 },
      { time: "15:00-16:00", open: 36.35, high: 37.20, low: 36.20, close: 36.50, volume: 5.6 }
    ]
  }
};
