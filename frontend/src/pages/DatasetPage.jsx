import { motion } from 'framer-motion'
import { Database, Mic, Users, Activity } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { getCountryFlag, getCountryColor } from '../utils/countryFlags'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'

const countries = [
  'Jerman', 'Perancis', 'Belanda', 'Yunani', 'Italia',
  'Spanyol', 'Swedia', 'Turki', 'Rusia', 'Inggris'
]

const speakers = ['Adi', 'Muhammad Faisal', 'Chandra', 'Fauzan']

export default function DatasetPage() {
  const countryData = countries.map(country => ({
    name: country,
    value: 100,
    fill: getCountryColor(country)
  }))

  const speakerData = speakers.map((speaker, idx) => ({
    name: speaker,
    samples: 250,
    fill: ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981'][idx]
  }))

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">
          Dataset Overview
        </h1>
        <p className="text-slate-400">
          Self-recorded audio dataset for European country name recognition
        </p>
      </motion.div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard className="text-center">
          <Database className="w-8 h-8 mx-auto mb-2 text-blue-400" />
          <div className="text-3xl font-bold mb-1">1,000</div>
          <div className="text-sm text-slate-400">Total Samples</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Activity className="w-8 h-8 mx-auto mb-2 text-purple-400" />
          <div className="text-3xl font-bold mb-1">10</div>
          <div className="text-sm text-slate-400">Countries</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Users className="w-8 h-8 mx-auto mb-2 text-green-400" />
          <div className="text-3xl font-bold mb-1">4</div>
          <div className="text-sm text-slate-400">Speakers</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Mic className="w-8 h-8 mx-auto mb-2 text-orange-400" />
          <div className="text-3xl font-bold mb-1">100</div>
          <div className="text-sm text-slate-400">Per Country</div>
        </GlassCard>
      </div>

      {/* Audio Specifications */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Audio Specifications</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="glass-card p-4">
            <div className="text-sm text-slate-400 mb-1">Format</div>
            <div className="text-lg font-semibold">WAV</div>
          </div>
          <div className="glass-card p-4">
            <div className="text-sm text-slate-400 mb-1">Sample Rate</div>
            <div className="text-lg font-semibold">16,000 Hz</div>
          </div>
          <div className="glass-card p-4">
            <div className="text-sm text-slate-400 mb-1">Channels</div>
            <div className="text-lg font-semibold">Mono (1)</div>
          </div>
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
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="text-center text-sm text-slate-400 mt-2">
            Each country: 100 samples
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
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px'
                }}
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

      {/* Country Cards */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Recognition Classes</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {countries.map((country, index) => (
            <motion.div
              key={country}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="glass-card p-4 text-center"
            >
              <div className="text-4xl mb-2">{getCountryFlag(country)}</div>
              <div className="font-semibold mb-1">{country}</div>
              <div className="text-sm text-slate-400">100 samples</div>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      {/* Dataset Structure */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Dataset Structure</h2>
        <div className="bg-slate-900/50 p-4 rounded-xl font-mono text-sm">
          <div className="text-slate-400">dataset/</div>
          {countries.map(country => (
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
          <p>
            The dataset was self-recorded by the project team members. Each speaker recorded 
            25 samples for each of the 10 European country names.
          </p>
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
