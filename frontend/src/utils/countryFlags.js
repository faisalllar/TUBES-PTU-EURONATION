// Country flag emojis for visualization
export const countryFlags = {
  'Jerman': '🇩🇪',
  'Perancis': '🇫🇷',
  'Belanda': '🇳🇱',
  'Yunani': '🇬🇷',
  'Italia': '🇮🇹',
  'Spanyol': '🇪🇸',
  'Swedia': '🇸🇪',
  'Turki': '🇹🇷',
  'Rusia': '🇷🇺',
  'Inggris': '🇬🇧',
}

export const countryColors = {
  'Jerman': '#3b82f6',
  'Perancis': '#8b5cf6',
  'Belanda': '#f59e0b',
  'Yunani': '#06b6d4',
  'Italia': '#10b981',
  'Spanyol': '#ef4444',
  'Swedia': '#fbbf24',
  'Turki': '#ec4899',
  'Rusia': '#6366f1',
  'Inggris': '#14b8a6',
}

export const getCountryFlag = (country) => {
  return countryFlags[country] || '🏳️'
}

export const getCountryColor = (country) => {
  return countryColors[country] || '#64748b'
}
