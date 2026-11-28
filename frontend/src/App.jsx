import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { ToastProvider } from './contexts/ToastContext'
import Sidebar from './components/Sidebar'
import HomePage from './pages/HomePage'
import ASRPage from './pages/ASRPage'
import TTSPage from './pages/TTSPage'
import ASRToTTSPage from './pages/ASRToTTSPage'
import DatasetPage from './pages/DatasetPage'
import AnalyticsPage from './pages/AnalyticsPage'
import AboutPage from './pages/AboutPage'

function App() {
  return (
    <ToastProvider>
      <Router>
        <div className="flex min-h-screen animated-bg">
          <Sidebar />

          <main className="flex-1 ml-0 md:ml-64 p-4 md:p-8 overflow-x-hidden">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/asr" element={<ASRPage />} />
                <Route path="/tts" element={<TTSPage />} />
                <Route path="/asr-to-tts" element={<ASRToTTSPage />} />
                <Route path="/dataset" element={<DatasetPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/about" element={<AboutPage />} />
              </Routes>
            </AnimatePresence>
          </main>
        </div>
      </Router>
    </ToastProvider>
  )
}

export default App
