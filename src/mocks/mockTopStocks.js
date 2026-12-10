// Stand-in for the real backend response, shaped exactly like the Lambda
// will return it, so swapping to the real API later needs no UI changes.

const SCORE_TOTAL = 7

const STOCK_SEEDS = [
  { symbol: 'RELIANCE', company: 'Reliance Industries Ltd', startPrice: 2350 },
  { symbol: 'TCS', company: 'Tata Consultancy Services Ltd', startPrice: 3650 },
  { symbol: 'HDFCBANK', company: 'HDFC Bank Ltd', startPrice: 1680 },
  { symbol: 'INFY', company: 'Infosys Ltd', startPrice: 1490 },
  { symbol: 'ICICIBANK', company: 'ICICI Bank Ltd', startPrice: 1210 },
  { symbol: 'LT', company: 'Larsen & Toubro Ltd', startPrice: 3420 },
  { symbol: 'BHARTIARTL', company: 'Bharti Airtel Ltd', startPrice: 1580 },
  { symbol: 'ITC', company: 'ITC Ltd', startPrice: 465 },
  { symbol: 'SBIN', company: 'State Bank of India', startPrice: 790 },
  { symbol: 'AXISBANK', company: 'Axis Bank Ltd', startPrice: 1120 },
]

function round2(n) {
  return Math.round(n * 100) / 100
}

// Deterministic pseudo-random so a stock's chart shape stays stable
// between re-renders instead of jumping around on every click.
function seededRandom(seed) {
  let value = seed
  return () => {
    value = (value * 9301 + 49297) % 233280
    return value / 233280
  }
}

function buildHistory(symbol, days, startPrice) {
  const seed = symbol.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const rand = seededRandom(seed)
  const today = new Date()

  const history = []
  let close = startPrice
  let ema = startPrice

  for (let i = days; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)

    const drift = (rand() - 0.48) * 0.02 // slight upward bias, like a trending market
    const open = close
    close = Math.max(1, open * (1 + drift))
    const high = Math.max(open, close) * (1 + rand() * 0.01)
    const low = Math.min(open, close) * (1 - rand() * 0.01)
    const volume = Math.round(500000 + rand() * 1500000)

    ema = ema + (2 / 201) * (close - ema) // 200-day EMA

    history.push({
      date: date.toISOString().slice(0, 10),
      open: round2(open),
      high: round2(high),
      low: round2(low),
      close: round2(close),
      volume,
      ema: round2(ema),
    })
  }
  return history
}

function buildStock(seed, rank) {
  const history = buildHistory(seed.symbol, 504, seed.startPrice) // ~2 years of daily bars
  const last = history[history.length - 1]
  const prev = history[history.length - 2]
  const pChange = round2(((last.close - prev.close) / prev.close) * 100)
  const yearHigh = round2(Math.max(...history.slice(-252).map((h) => h.high)))

  const volumeAvg = history.slice(-20).reduce((sum, h) => sum + h.volume, 0) / 20
  const volumeIndication =
    last.volume > volumeAvg ? 'Above Average Volume'
      : last.volume < volumeAvg ? 'Below Average Volume'
      : 'Average Volume'

  const scoreGot = Math.max(0, Math.min(SCORE_TOTAL, Math.round(SCORE_TOTAL * (0.3 + ((rank * 37) % 70) / 100))))

  return {
    symbol: seed.symbol,
    company: seed.company,
    ltp: last.close,
    pChange,
    yearHigh,
    volumeIndication,
    score: { status: 'ok', got: scoreGot, total: SCORE_TOTAL },
    history,
  }
}

export function getMockTopStocks({ source, index, minChange, topN }) {
  const stocks = STOCK_SEEDS.map(buildStock)
    .filter((s) => s.pChange >= minChange)
    .sort((a, b) => b.pChange - a.pChange)
    .slice(0, topN)

  return {
    asOf: new Date().toISOString(),
    source,
    index,
    stocks,
  }
}
