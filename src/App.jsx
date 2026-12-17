import TopStocks from './pages/TopStocks/TopStocks'
import './App.css'

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h2>📈 Smart Trading Platform</h2>
        <span className="muted">Top Stocks (preview — mock data)</span>
      </header>
      <main className="app-main">
        <TopStocks />
      </main>
    </div>
  )
}

export default App
