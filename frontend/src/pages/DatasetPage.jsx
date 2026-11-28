import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Database, Mic, Users, Activity } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { datasetAPI } from '../services/api'
import { useToast } from '../contexts/ToastContext'
import { getCountryFlag, getCountryColor } from '../utils/countryFlags'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'

const COUNTRIES_ORDER = [
  'Jerman', 'Perancis', 'Belanda', 'Yunani', 'Italia',
  'Spanyol', 'Swedia', 'Turki', 'Rusia', 'Inggris'
]

const speakers = ['Adi', 'Muhammad Faisal', 'Chandra', 'Fauzan']

export default function DatasetPage() {
  const toast = useToast()

  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    datasetAPI.getStats()
      .then(data => setStats(data))
      .catch(err => {
        toast(err.message || 'Failed to load dataset stats. Using static data.', 'warning')
        // fallback to static data
        setStats({
          total_samples: 1000,
          num_countries: 10,
          dataset_exists: true,
          country_counts: Object.fromEntries(COUNTRIES_ORDER.map(c => [c, 100])),
        })
      })
      .finally(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const countryData = COUNTRIES_ORDER.map(country => ({
    name: country,
    value: stats?.country_counts?.[country] ?? 100,
    fill: getCountryColor(country),
  }))

  const speakerData = speakers.map((speaker, idx) => ({
    name: speaker,
    samples: stats ? Math.round((stats.total_samples || 1000) / 4) : 250,
    fill: ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981'][idx],
  }))

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold gradient-text mb-2">Dataset Overview</h1>
        <p className="text-slate-400">Self-recorded audio dataset for European country name recognition</p>
      </motion.div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard className="text-center">
          <Database className="w-8 h-8 mx-auto mb-2 text-blue-400" />
          <div className="text-3xl font-bold mb-1">
            {loading ? '…' : (stats?.total_samples ?? 1000).toLocaleString()}
          </div>
          <div className="text-sm text-slate-400">Total Samples</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Activity className="w-8 h-8 mx-auto mb-2 text-purple-400" />
          <div className="text-3xl font-bold mb-1">{loading ? '…' : (stats?.num_countries ?? 10)}</div>
          <div className="text-sm text-slate-400">Countries</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Users className="w-8 h-8 mx-auto mb-2 text-green-400" />
          <div className="text-3xl font-bold mb-1">4</div>
          <div className="text-sm text-slate-400">Speakers</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Mic className="w-8 h-8 mx-auto mb-2 text-orange-400" />
          <div className="text-3xl font-bold mb-1">
            {loading ? '…' : Math.round((stats?.total_samples ?? 1000) / Math.max(1, stats?.num_countries ?? 10))}
          </div>
          <div className="text-sm text-slate-400">Per Country</div>
        </GlassCard>
      </div>

      {/* Audio Specifications */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Audio Specifications</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[['Format', 'WAV'], ['Sample Rate', '16,000 Hz'], ['Channels', 'Mono (1)']].map(([label, val]) => (
            <div key={label} className="glass-card p-4">
              <div className="text-sm text-slate-400 mb-1">{label}</div>
              <div className="text-lg font-semibold">{val}</div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <GlassCard>
          <h2 className="text-xl font-bold mb-4">Country Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={countryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name }) => name}
                outerRadius={80}
                dataKey="value"
              >
                {countryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip formatter={(v, name) => [`${v} samples`, name]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="text-center text-sm text-slate-400 mt-2">
            {loading ? 'Loading…' : `Each country: ${countryData[0]?.value ?? 100} samples`}
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="text-xl font-bold mb-4">Speaker Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={speakerData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{ backgroundColor: 'rgba(15,23,42,.9)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8 }}
              />
              <Bar dataKey="samples" radius={[8, 8, 0, 0]}>
                {speakerData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="text-center text-sm text-slate-400 mt-2">
            Each speaker: 25 samples per country
          </div>
        </GlassCard>
      </div>

      {/* Country Cards with real counts */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Recognition Classes</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {COUNTRIES_ORDER.map((country, index) => {
            const count = stats?.country_counts?.[country] ?? 100
            return (
              <motion.div
                key={country}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card p-4 text-center"
              >
                <div className="text-4xl mb-2">{getCountryFlag(country)}</div>
                <div className="font-semibold mb-1">{country}</div>
                <div className="text-sm text-slate-400">
                  {loading ? '…' : `${count} samples`}
                </div>
              </motion.div>
            )
          })}
        </div>
      </GlassCard>

      {/* Dataset Structure */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Dataset Structure</h2>
        <div className="bg-slate-900/50 p-4 rounded-xl font-mono text-sm">
          <div className="text-slate-400">dataset/</div>
          {COUNTRIES_ORDER.map(country => (
            <div key={country} className="ml-4">
              <div className="text-blue-400">├── {country}/</div>
              <div className="ml-8 text-slate-500">
                <div>├── adi_001.wav ... adi_025.wav</div>
                <div>├── faisal_001.wav ... faisal_025.wav</div>
                <div>├── chandra_001.wav ... chandra_025.wav</div>
                <div>└── fauzan_001.wav ... fauzan_025.wav</div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Collection Method */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Collection Method</h2>
        <div className="space-y-3 text-slate-300">
          <p>The dataset was self-recorded by the project team members. Each speaker recorded 25 samples for each of the 10 European country names.</p>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="glass-card p-4">
              <h3 className="font-semibold text-blue-400 mb-2">Recording Guidelines</h3>
              <ul className="text-sm space-y-1">
                <li>• Quiet environment</li>
                <li>• Clear pronunciation</li>
                <li>• Natural speaking pace</li>
                <li>• Indonesian language</li>
              </ul>
            </div>
            <div className="glass-card p-4">
              <h3 className="font-semibold text-purple-400 mb-2">Quality Control</h3>
              <ul className="text-sm space-y-1">
                <li>• 16kHz sample rate</li>
                <li>• Mono channel</li>
                <li>• WAV format</li>
                <li>• Consistent duration</li>
              </ul>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
