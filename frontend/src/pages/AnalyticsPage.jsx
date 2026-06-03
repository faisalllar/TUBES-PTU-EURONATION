import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Target, Activity, Award, AlertCircle } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { metricsAPI } from '../services/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const countries = [
  'Jerman', 'Perancis', 'Belanda', 'Yunani', 'Italia',
  'Spanyol', 'Swedia', 'Turki', 'Rusia', 'Inggris'
]

export default function AnalyticsPage() {
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await metricsAPI.getDemoMetrics()
        setMetrics(data)
      } catch (error) {
        console.error('Failed to fetch metrics:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchMetrics()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-slate-400">Loading analytics...</div>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-slate-400">Failed to load analytics</div>
      </div>
    )
  }

  const trainingData = metrics.training_history.epochs.map((epoch, idx) => ({
    epoch,
    accuracy: (metrics.training_history.accuracy[idx] * 100).toFixed(2),
    val_accuracy: (metrics.training_history.val_accuracy[idx] * 100).toFixed(2),
    loss: metrics.training_history.loss[idx].toFixed(4),
    val_loss: metrics.training_history.val_loss[idx].toFixed(4)
  }))

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">
          Model Analytics
        </h1>
        <p className="text-slate-400">
          Performance metrics and training visualizations
        </p>
        {metrics.is_demo_data && (
          <div className="mt-3 glass-card p-3 flex items-center gap-2 text-yellow-400">
            <AlertCircle size={20} />
            <span className="text-sm">
              Showing demo data. Train the model to see real metrics.
            </span>
          </div>
        )}
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard className="text-center">
          <Target className="w-8 h-8 mx-auto mb-2 text-blue-400" />
          <div className="text-3xl font-bold mb-1">
            {(metrics.accuracy * 100).toFixed(1)}%
          </div>
          <div className="text-sm text-slate-400">Accuracy</div>
        </GlassCard>
        <GlassCard className="text-center">
          <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-400" />
          <div className="text-3xl font-bold mb-1">
            {(metrics.precision * 100).toFixed(1)}%
          </div>
          <div className="text-sm text-slate-400">Precision</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Activity className="w-8 h-8 mx-auto mb-2 text-purple-400" />
          <div className="text-3xl font-bold mb-1">
            {(metrics.recall * 100).toFixed(1)}%
          </div>
          <div className="text-sm text-slate-400">Recall</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Award className="w-8 h-8 mx-auto mb-2 text-orange-400" />
          <div className="text-3xl font-bold mb-1">
            {(metrics.f1_score * 100).toFixed(1)}%
          </div>
          <div className="text-sm text-slate-400">F1-Score</div>
        </GlassCard>
      </div>

      {/* Training Curves */}
      <div className="grid md:grid-cols-2 gap-6">
        <GlassCard>
          <h2 className="text-xl font-bold mb-4">Accuracy Curve</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trainingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="epoch" stroke="#94a3b8" label={{ value: 'Epoch', position: 'insideBottom', offset: -5 }} />
              <YAxis stroke="#94a3b8" label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="accuracy" stroke="#3b82f6" name="Training" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="val_accuracy" stroke="#10b981" name="Validation" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <h2 className="text-xl font-bold mb-4">Loss Curve</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trainingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="epoch" stroke="#94a3b8" label={{ value: 'Epoch', position: 'insideBottom', offset: -5 }} />
              <YAxis stroke="#94a3b8" label={{ value: 'Loss', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="loss" stroke="#ef4444" name="Training" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="val_loss" stroke="#f59e0b" name="Validation" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Confusion Matrix */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Confusion Matrix</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="p-2 text-left text-slate-400">True \ Pred</th>
                {countries.map(country => (
                  <th key={country} className="p-2 text-center text-slate-400 text-xs">
                    {country.slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {countries.map((trueLabel, i) => (
                <tr key={trueLabel}>
                  <td className="p-2 font-semibold text-slate-300">{trueLabel}</td>
                  {metrics.confusion_matrix[i].map((value, j) => (
                    <td
                      key={j}
                      className="p-2 text-center"
                      style={{
                        backgroundColor: i === j
                          ? `rgba(34, 197, 94, ${value / 100})`
                          : value > 0
                          ? `rgba(239, 68, 68, ${value / 50})`
                          : 'transparent'
                      }}
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Per-Class Metrics */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Per-Class Performance</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {countries.map(country => {
            const classMetrics = metrics.per_class_metrics[country]
            return (
              <div key={country} className="glass-card p-4">
                <h3 className="font-semibold mb-3">{country}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Precision:</span>
                    <span className="font-semibold">{(classMetrics.precision * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Recall:</span>
                    <span className="font-semibold">{(classMetrics.recall * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">F1-Score:</span>
                    <span className="font-semibold">{(classMetrics.f1 * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </GlassCard>

      {/* CNN Architecture */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">CNN Architecture</h2>
        <div className="space-y-3">
          <div className="glass-card p-4 border-l-4 border-blue-500">
            <div className="font-semibold text-blue-400">Input Layer</div>
            <div className="text-sm text-slate-400 mt-1">Shape: (100, 39, 1) - Time steps × Features × Channel</div>
          </div>
          <div className="glass-card p-4 border-l-4 border-purple-500">
            <div className="font-semibold text-purple-400">Conv Block 1</div>
            <div className="text-sm text-slate-400 mt-1">Conv2D(32) → BatchNorm → MaxPool → Dropout(0.25)</div>
          </div>
          <div className="glass-card p-4 border-l-4 border-purple-500">
            <div className="font-semibold text-purple-400">Conv Block 2</div>
            <div className="text-sm text-slate-400 mt-1">Conv2D(64) → BatchNorm → MaxPool → Dropout(0.25)</div>
          </div>
          <div className="glass-card p-4 border-l-4 border-purple-500">
            <div className="font-semibold text-purple-400">Conv Block 3</div>
            <div className="text-sm text-slate-400 mt-1">Conv2D(128) → BatchNorm → MaxPool → Dropout(0.25)</div>
          </div>
          <div className="glass-card p-4 border-l-4 border-green-500">
            <div className="font-semibold text-green-400">Dense Layers</div>
            <div className="text-sm text-slate-400 mt-1">Dense(256) → Dense(128) → Dense(10, softmax)</div>
          </div>
        </div>
      </GlassCard>

      {/* MFCC Features */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">MFCC Feature Extraction</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="glass-card p-4">
            <h3 className="font-semibold text-blue-400 mb-2">Static Features (13)</h3>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• 12 MFCC coefficients</li>
              <li>• 1 Energy (RMS)</li>
            </ul>
          </div>
          <div className="glass-card p-4">
            <h3 className="font-semibold text-purple-400 mb-2">Delta Features (13)</h3>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• 12 Delta MFCC</li>
              <li>• 1 Delta Energy</li>
            </ul>
          </div>
          <div className="glass-card p-4">
            <h3 className="font-semibold text-green-400 mb-2">Delta-Delta (13)</h3>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• 12 Delta-Delta MFCC</li>
              <li>• 1 Delta-Delta Energy</li>
            </ul>
          </div>
        </div>
        <div className="mt-4 text-center glass-card p-3">
          <span className="font-bold text-lg">Total: 39 Dynamic Features</span>
        </div>
      </GlassCard>
    </div>
  )
}
