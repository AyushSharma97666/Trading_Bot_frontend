import { Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar'
import TopStocks from './pages/TopStocks/TopStocks'
import ScreenerMatrixPage from './pages/ScreenerMatrix/ScreenerMatrixPage'

function App() {
  return (
    <div className="min-h-screen bg-bg font-body text-ink">
      <NavBar />
      <Routes>
        <Route path="/" element={<TopStocks />} />
        <Route path="/matrix" element={<ScreenerMatrixPage />} />
        <Route path="/matrix/:symbol" element={<ScreenerMatrixPage />} />
      </Routes>
    </div>
  )
}

export default App
