import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Target, Activity, Award, AlertCircle, Info } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { metricsAPI } from '../services/api'
import { useToast } from '../contexts/ToastContext'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'

const COUNTRIES = [
  'Jerman', 'Perancis', 'Belanda', 'Yunani', 'Italia',
  'Spanyol', 'Swedia', 'Turki', 'Rusia', 'Inggris'
]

// ─── Confusion Matrix heatmap ─────────────────────────────────────────────────
function ConfusionMatrix({ matrix, countries }) {
  if (!matrix || matrix.length === 0) return null

  // Max value for normalizing colour intensity (excluding diagonal to avoid swamping errors)
  const offDiagMax = Math.max(
    1,
    ...matrix.flatMap((row, i) => row.filter((_, j) => i !== j))
  )

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-separate" style={{ borderSpacing: 2 }}>
        <thead>
          <tr>
            <th className="p-1 text-left text-slate-500 font-normal">True ↓ / Pred →</th>
            {countries.map(c => (
              <th key={c} className="p-1 text-center text-slate-400 font-medium" style={{ minWidth: 44 }}>
                {c.slice(0, 3)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {countries.map((trueLabel, i) => {
            const row = matrix[i] || []
            const rowSum = Math.max(1, row.reduce((acc, v) => acc + v, 0))
            return (
              <tr key={trueLabel}>
                <td className="p-1 pr-3 font-semibold text-slate-300 whitespace-nowrap">{trueLabel}</td>
                {row.map((value, j) => {
                  const isDiag = i === j
                  const alpha = isDiag
                    ? Math.min(0.9, 0.2 + (value / rowSum) * 0.7)
                    : Math.min(0.85, (value / offDiagMax) * 0.85)
                  const bg = isDiag
                    ? `rgba(34,197,94,${alpha})`
                    : value > 0
                      ? `rgba(239,68,68,${alpha})`
                      : 'transparent'
                  return (
                    <td
                      key={j}
                      className="p-1 text-center rounded font-mono font-semibold transition-all"
                      style={{ backgroundColor: bg, color: alpha > 0.4 ? '#fff' : '#94a3b8' }}
                      title={`True: ${trueLabel} → Pred: ${countries[j]} = ${value}`}
                    >
                      {value}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="flex gap-6 mt-3 text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded bg-green-500/70" /> Correct prediction
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded bg-red-500/70" /> Misclassification
        </span>
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const toast = useToast()

  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    metricsAPI.getDemoMetrics()
      .then(data => setMetrics(data))
      .catch(err => toast(err.message || 'Failed to load analytics', 'error'))
      .finally(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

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
        <div className="text-slate-400">Failed to load analytics. Is the backend running?</div>
      </div>
    )
  }

  // Use dynamic class names from evaluation results if available
  const classNames = metrics.class_names || COUNTRIES

  // Build chart data from real or demo training history
  const hist = metrics?.training_history
  const trainingData = hist?.epochs?.map((epoch, idx) => ({
    epoch,
    accuracy: +((hist.accuracy?.[idx] || 0) * 100).toFixed(2),
    val_accuracy: +((hist.val_accuracy?.[idx] || 0) * 100).toFixed(2),
    loss: +(hist.loss?.[idx] || 0).toFixed(4),
    val_loss: +(hist.val_loss?.[idx] || 0).toFixed(4),
  })) || []

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold gradient-text mb-2">Model Analytics</h1>
        <p className="text-slate-400">Performance metrics and training visualizations</p>
        {metrics.is_demo_data && (
          <div className="mt-3 glass-card p-3 flex items-center gap-2 text-yellow-400">
            <AlertCircle size={20} />
            <span className="text-sm">Showing demo data. Train the model to see real metrics.</span>
          </div>
        )}
        {!metrics.is_demo_data && (
          <div className="mt-3 glass-card p-3 flex items-center gap-2 text-green-400">
            <Info size={20} />
            <span className="text-sm">Showing real evaluation results from trained model.</span>
          </div>
        )}
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Accuracy', value: metrics?.accuracy, icon: Target, color: 'text-blue-400' },
          { label: 'Precision', value: metrics?.precision, icon: TrendingUp, color: 'text-green-400' },
          { label: 'Recall', value: metrics?.recall, icon: Activity, color: 'text-purple-400' },
          { label: 'F1-Score', value: metrics?.f1_score, icon: Award, color: 'text-orange-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <GlassCard key={label} className="text-center">
            <Icon className={`w-8 h-8 mx-auto mb-2 ${color}`} />
            <div className="text-3xl font-bold mb-1">
              {((value || 0) * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-slate-400">{label}</div>
          </GlassCard>
        ))}
      </div>

      {/* Training Curves */}
      {trainingData.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          <GlassCard>
            <h2 className="text-xl font-bold mb-1">Accuracy Curve</h2>
            <p className="text-xs text-slate-500 mb-4">
              {metrics.is_demo_data ? 'Demo data' : 'Real training history'}
            </p>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trainingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="epoch" stroke="#94a3b8" label={{ value: 'Epoch', position: 'insideBottom', offset: -4 }} />
                <YAxis stroke="#94a3b8" domain={[0, 100]} tickFormatter={v => `${v}%`} />
                <Tooltip
                  formatter={(v, name) => [`${v}%`, name]}
                  contentStyle={{ backgroundColor: 'rgba(15,23,42,.95)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8 }}
                />
                <Legend />
                <Line type="monotone" dataKey="accuracy" stroke="#3b82f6" name="Train Acc" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="val_accuracy" stroke="#10b981" name="Validation Acc" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>

          <GlassCard>
            <h2 className="text-xl font-bold mb-1">Loss Curve</h2>
            <p className="text-xs text-slate-500 mb-4">
              {metrics.is_demo_data ? 'Demo data' : 'Real training history'}
            </p>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trainingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="epoch" stroke="#94a3b8" label={{ value: 'Epoch', position: 'insideBottom', offset: -4 }} />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(15,23,42,.95)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8 }}
                />
                <Legend />
                <Line type="monotone" dataKey="loss" stroke="#ef4444" name="Train Loss" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="val_loss" stroke="#f59e0b" name="Val Loss" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>
      )}

      {/* Training Info row */}
      {(metrics.training_samples || metrics.epochs_trained) && (
        <div className="grid grid-cols-3 gap-4">
          <GlassCard className="text-center">
            <div className="text-2xl font-bold">{metrics.training_samples || 800}</div>
            <div className="text-sm text-slate-400 mt-1">Training Samples</div>
          </GlassCard>
          <GlassCard className="text-center">
            <div className="text-2xl font-bold">{metrics.validation_samples || 200}</div>
            <div className="text-sm text-slate-400 mt-1">Validation Samples</div>
          </GlassCard>
          <GlassCard className="text-center">
            <div className="text-2xl font-bold">{metrics.epochs_trained || 50}</div>
            <div className="text-sm text-slate-400 mt-1">Epochs Trained</div>
          </GlassCard>
        </div>
      )}

      {/* Confusion Matrix */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-1">Confusion Matrix</h2>
        <p className="text-xs text-slate-500 mb-4">
          Rows = true label · Columns = predicted label
          {!metrics.is_demo_data && ' · From actual evaluation'}
        </p>
        <ConfusionMatrix matrix={metrics?.confusion_matrix} countries={classNames} />
      </GlassCard>

      {/* Per-Class Metrics */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Per-Class Performance</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {classNames.map(country => {
            const cm = metrics?.per_class_metrics?.[country] || { precision: 0, recall: 0, f1: 0 }
            const f1Pct = (cm.f1 || 0) * 100
            const barColor = f1Pct >= 95 ? 'from-green-500 to-emerald-400'
              : f1Pct >= 90 ? 'from-blue-500 to-cyan-400'
                : 'from-orange-500 to-yellow-400'
            return (
              <div key={country} className="glass-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">{country}</h3>
                  <span className="text-sm font-bold text-slate-300">F1: {f1Pct.toFixed(1)}%</span>
                </div>
                {/* F1 progress bar */}
                <div className="w-full bg-slate-700/50 rounded-full h-1.5 mb-3">
                  <div
                    className={`h-1.5 rounded-full bg-gradient-to-r ${barColor} transition-all`}
                    style={{ width: `${f1Pct}%` }}
                  />
                </div>
                <div className="space-y-1 text-sm">
                  {[['Precision', cm.precision], ['Recall', cm.recall], ['F1-Score', cm.f1]].map(([label, val]) => (
                    <div key={label} className="flex justify-between">
                      <span className="text-slate-400">{label}:</span>
                      <span className="font-semibold">{((val || 0) * 100).toFixed(1)}%</span>
                    </div>
                  ))}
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
          {[
            { label: 'Input Layer', desc: 'Shape: (180, 39, 1) — Time steps (1.8s) × CMVN MFCC Features × Channel', color: 'border-blue-500', textColor: 'text-blue-400' },
            { label: 'Conv Block 1', desc: 'Conv2D(32) → BatchNorm → MaxPool(2,2) → Dropout(0.15)', color: 'border-purple-500', textColor: 'text-purple-400' },
            { label: 'Conv Block 2', desc: 'Conv2D(64) → BatchNorm → MaxPool(2,2) → Dropout(0.20)', color: 'border-purple-500', textColor: 'text-purple-400' },
            { label: 'Conv Block 3', desc: 'Conv2D(128) → BatchNorm → MaxPool(3,2) → Dropout(0.25)', color: 'border-purple-500', textColor: 'text-purple-400' },
            { label: 'Conv Block 4', desc: 'Conv2D(128) → BatchNorm → MaxPool(3,2) → Dropout(0.25)', color: 'border-purple-500', textColor: 'text-purple-400' },
            { label: 'Dense Layers', desc: 'Dense(128, L2) → BatchNorm → Dropout(0.40) → Dense(10, softmax)', color: 'border-green-500', textColor: 'text-green-400' },
          ].map(({ label, desc, color, textColor }) => (
            <div key={label} className={`glass-card p-4 border-l-4 ${color}`}>
              <div className={`font-semibold ${textColor}`}>{label}</div>
              <div className="text-sm text-slate-400 mt-1">{desc}</div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* MFCC Features */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">MFCC Feature Extraction</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { title: 'Static Features (13)', items: ['12 MFCC coefficients', '1 Energy (RMS)'], color: 'text-blue-400' },
            { title: 'Delta Features (13)', items: ['12 Delta MFCC', '1 Delta Energy'], color: 'text-purple-400' },
            { title: 'Delta-Delta (13)', items: ['12 Delta-Delta MFCC', '1 Delta-Delta Energy'], color: 'text-green-400' },
          ].map(({ title, items, color }) => (
            <div key={title} className="glass-card p-4">
              <h3 className={`font-semibold ${color} mb-2`}>{title}</h3>
              <ul className="text-sm text-slate-400 space-y-1">
                {items.map(it => <li key={it}>• {it}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center glass-card p-3">
          <span className="font-bold text-lg">Total: 39 Dynamic Features</span>
        </div>
      </GlassCard>
    </div>
  )
}
