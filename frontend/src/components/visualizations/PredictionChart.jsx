import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { getCountryColor } from '../../utils/countryFlags'

export default function PredictionChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="text-slate-400 text-center py-8">No prediction data available</div>
  }

  const chartData = data.map(item => ({
    name: item.label,
    score: Number((item.score * 100).toFixed(2)),
    fill: getCountryColor(item.label)
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="name" stroke="#94a3b8" />
        <YAxis stroke="#94a3b8" label={{ value: 'Confidence (%)', angle: -90, position: 'insideLeft' }} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px'
          }}
        />
        <Bar dataKey="score" radius={[8, 8, 0, 0]}>
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
