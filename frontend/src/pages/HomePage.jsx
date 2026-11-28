import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Mic, Volume2, Database, BarChart3, Sparkles, Target, CheckCircle, AlertCircle } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { healthAPI, metricsAPI, datasetAPI } from '../services/api'

const features = [
  {
    icon: Mic,
    title: 'Automatic Speech Recognition',
    description: 'CNN-based ASR system with MFCC feature extraction',
    to: '/asr',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Volume2,
    title: 'Text-to-Speech',
    description: 'Indonesian language TTS with customizable speed',
    to: '/tts',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: Database,
    title: 'Dataset',
    description: '1,000 audio samples across 10 European countries',
    to: '/dataset',
    gradient: 'from-orange-500 to-red-500',
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    description: 'Model performance metrics and visualizations',
    to: '/analytics',
    gradient: 'from-green-500 to-teal-500',
  },
]

const teamMembers = [
  'Adi',
  'Muhammad Faisal Abdurrahman',
  'Chandra',
  'Fauzan',
]

export default function HomePage() {
  const [liveStatus, setLiveStatus] = useState({
    modelLoaded: null,
    totalSamples: 1000,
    numCountries: 10,
    accuracy: 0.936,
  })

  useEffect(() => {
    Promise.allSettled([
      healthAPI.check(),
      metricsAPI.getDemoMetrics(),
      datasetAPI.getStats(),
    ]).then(([healthRes, metricsRes, datasetRes]) => {
      setLiveStatus(prev => ({
        modelLoaded: healthRes.status === 'fulfilled' ? healthRes.value.model_loaded : false,
        accuracy: metricsRes.status === 'fulfilled' ? (metricsRes.value.accuracy ?? prev.accuracy) : prev.accuracy,
        totalSamples: datasetRes.status === 'fulfilled' ? (datasetRes.value.total_samples ?? prev.totalSamples) : prev.totalSamples,
        numCountries: datasetRes.status === 'fulfilled' ? (datasetRes.value.num_countries ?? prev.numCountries) : prev.numCountries,
      }))
    })
  }, [])

  const stats = [
    { label: 'Total Samples', value: liveStatus.totalSamples.toLocaleString(), icon: Database },
    { label: 'Countries', value: String(liveStatus.numCountries), icon: Target },
    { label: 'Model Accuracy', value: `${(liveStatus.accuracy * 100).toFixed(1)}%`, icon: BarChart3 },
    { label: 'MFCC Features', value: '39', icon: Sparkles },
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4 py-12"
      >
        <div className="flex justify-center mb-2">
          {liveStatus.modelLoaded === null ? (
            <span className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-slate-400">
              Connecting to backend...
            </span>
          ) : liveStatus.modelLoaded ? (
            <span className="px-3 py-1 rounded-full text-xs bg-green-500/10 border border-green-500/30 text-green-400 inline-flex items-center gap-1.5">
              <CheckCircle size={14} /> CNN Model Active &amp; Ready
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 inline-flex items-center gap-1.5">
              <AlertCircle size={14} /> Backend Offline / Demo Mode
            </span>
          )}
        </div>

        <h1 className="text-5xl md:text-7xl font-bold gradient-text">
          EuroNation Speech AI
        </h1>
        <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto">
          Automatic Speech Recognition and Text-to-Speech System
        </p>
        <p className="text-lg text-slate-400">
          Indonesian Spoken European Country Names
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard className="text-center">
              <stat.icon className="w-8 h-8 mx-auto mb-2 text-blue-400" />
              <div className="text-3xl font-bold text-white mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-slate-400">{stat.label}</div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
          >
            <Link to={feature.to}>
              <GlassCard className="h-full hover:scale-105 transition-transform cursor-pointer group">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-slate-400">{feature.description}</p>
              </GlassCard>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Project Overview */}
      <GlassCard>
        <h2 className="text-2xl font-bold mb-4">Project Overview</h2>
        <div className="space-y-4 text-slate-300">
          <p>
            EuroNation Speech AI is a comprehensive speech processing system developed as a
            university final project in Speech Signal Processing. The system demonstrates
            end-to-end speech recognition and synthesis capabilities.
          </p>
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <div className="glass-card p-4">
              <h3 className="font-semibold text-blue-400 mb-2">Feature Extraction</h3>
              <p className="text-sm text-slate-400">
                39 MFCC dynamic features including Delta and Delta-Delta coefficients
              </p>
            </div>
            <div className="glass-card p-4">
              <h3 className="font-semibold text-purple-400 mb-2">CNN Classification</h3>
              <p className="text-sm text-slate-400">
                Deep convolutional neural network trained on self-recorded dataset
              </p>
            </div>
            <div className="glass-card p-4">
              <h3 className="font-semibold text-green-400 mb-2">Speech Synthesis</h3>
              <p className="text-sm text-slate-400">
                Indonesian language TTS with adjustable speed and voice options
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Team Members */}
      <GlassCard>
        <h2 className="text-2xl font-bold mb-4">Team Members</h2>
        <div className="grid md:grid-cols-4 gap-4">
          {teamMembers.map((member, index) => (
            <motion.div
              key={member}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="glass-card p-4 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 mx-auto mb-3 flex items-center justify-center text-2xl font-bold">
                {member.charAt(0)}
              </div>
              <p className="font-medium">{member}</p>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      {/* Technology Stack */}
      <GlassCard>
        <h2 className="text-2xl font-bold mb-4">Technology Stack</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-semibold text-blue-400 mb-3">Frontend</h3>
            <ul className="space-y-2 text-slate-300 text-sm">
              <li>• React + Vite</li>
              <li>• TailwindCSS</li>
              <li>• Framer Motion</li>
              <li>• Recharts</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-purple-400 mb-3">Backend</h3>
            <ul className="space-y-2 text-slate-300 text-sm">
              <li>• FastAPI</li>
              <li>• Python 3.8+</li>
              <li>• gTTS</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-green-400 mb-3">Machine Learning</h3>
            <ul className="space-y-2 text-slate-300 text-sm">
              <li>• TensorFlow / Keras</li>
              <li>• Librosa</li>
              <li>• NumPy</li>
              <li>• Scikit-Learn</li>
            </ul>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
