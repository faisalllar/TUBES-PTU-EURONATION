import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function WaveformVisualization({ data }) {
  if (!data || !data.time || !data.amplitude) {
    return <div className="text-slate-400 text-center py-8">No waveform data available</div>
  }

  const chartData = data.time.slice(0, 500).map((time, index) => ({
    time: time.toFixed(3),
    amplitude: data.amplitude[index]
  }))

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis
          dataKey="time"
          stroke="#94a3b8"
          label={{ value: 'Time (s)', position: 'insideBottom', offset: -5 }}
        />
        <YAxis
          stroke="#94a3b8"
          label={{ value: 'Amplitude', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px'
          }}
        />
        <Line
          type="monotone"
          dataKey="amplitude"
          stroke="#3b82f6"
          strokeWidth={1}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
