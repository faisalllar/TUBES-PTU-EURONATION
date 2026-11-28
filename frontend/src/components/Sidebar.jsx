import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Home, Mic, Volume2, ArrowRightLeft, Database,
  BarChart3, Info, Menu, X, CheckCircle, AlertCircle
} from 'lucide-react'
import { healthAPI } from '../services/api'

const navigation = [
  { name: 'Home', to: '/', icon: Home },
  { name: 'ASR', to: '/asr', icon: Mic },
  { name: 'TTS', to: '/tts', icon: Volume2 },
  { name: 'ASR → TTS', to: '/asr-to-tts', icon: ArrowRightLeft },
  { name: 'Dataset', to: '/dataset', icon: Database },
  { name: 'Analytics', to: '/analytics', icon: BarChart3 },
  { name: 'About', to: '/about', icon: Info },
]

export default function Sidebar() {
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const [modelLoaded, setModelLoaded] = useState(null) // null = loading
  const [isMdUp, setIsMdUp] = useState(false)

  // Fix: determine desktop state via ResizeObserver instead of raw window.innerWidth
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    setIsMdUp(mq.matches)
    const handler = (e) => setIsMdUp(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  // Check model status from /api/health
  useEffect(() => {
    healthAPI.check()
      .then(data => setModelLoaded(data.model_loaded))
      .catch(() => setModelLoaded(false))
  }, [])

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 glass-button p-3"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: (isOpen || isMdUp) ? 0 : -300 }}
        className="fixed left-0 top-0 h-full w-64 glass-card p-6 z-40 border-r"
      >
        {/* Logo */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold gradient-text">EuroNation</h1>
          <p className="text-sm text-slate-400 mt-1">Speech AI</p>

          {/* Model status pill */}
          <div className="mt-3">
            {modelLoaded === null ? (
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <span className="inline-block w-2 h-2 rounded-full bg-slate-500 animate-pulse" />
                Checking model...
              </span>
            ) : modelLoaded ? (
              <span className="text-xs text-green-400 flex items-center gap-1">
                <CheckCircle size={12} />
                CNN Model Loaded ✓
              </span>
            ) : (
              <span className="text-xs text-yellow-400 flex items-center gap-1">
                <AlertCircle size={12} />
                Model not loaded (demo mode)
              </span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.to

            return (
              <Link
                key={item.name}
                to={item.to}
                onClick={() => setIsOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive
                    ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-blue-300'
                    : 'hover:bg-white/5 text-slate-300 hover:text-white'
                  }
                `}
              >
                <Icon size={20} />
                <span className="font-medium">{item.name}</span>
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-6 left-6 right-6">
          <div className="glass-card p-4 text-center">
            <p className="text-xs text-slate-400">University Final Project</p>
            <p className="text-xs text-slate-500 mt-1">Speech Signal Processing</p>
          </div>
        </div>
      </motion.aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-30"
        />
      )}
    </>
  )
}
