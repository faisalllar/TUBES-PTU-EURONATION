export default function MFCCVisualization({ data }) {
  if (!data || !data.data) {
    return <div className="text-slate-400 text-center py-8">No MFCC data available</div>
  }

  const mfccData = data.data
  const maxCols = 50 // Display subset for performance
  const displayData = mfccData.map(row => row.slice(0, maxCols))

  // Normalize for visualization
  const flatData = displayData.flat()
  const min = Math.min(...flatData)
  const max = Math.max(...flatData)
  const range = max - min || 1

  const normalize = (value) => {
    return ((value - min) / range) * 255
  }

  const getColor = (value) => {
    const intensity = normalize(value)
    return `rgb(${intensity}, ${intensity * 0.5}, ${255 - intensity})`
  }

  return (
    <div className="overflow-hidden rounded-lg">
      <div className="text-xs text-slate-400 mb-2">
        {data.total_features || 39} features × {displayData[0]?.length || 0} time steps (showing first 50)
      </div>
      <div className="grid gap-[1px]" style={{
        gridTemplateColumns: `repeat(${displayData[0]?.length || maxCols}, 1fr)`
      }}>
        {displayData.map((row, rowIdx) => (
          row.map((value, colIdx) => (
            <div
              key={`${rowIdx}-${colIdx}`}
              className="aspect-square"
              style={{ backgroundColor: getColor(value) }}
              title={`Feature ${rowIdx + 1}, Frame ${colIdx + 1}: ${value.toFixed(3)}`}
            />
          ))
        ))}
      </div>
    </div>
  )
}
