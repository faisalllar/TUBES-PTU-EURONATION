import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const asrAPI = {
  predict: async (audioFile) => {
    const formData = new FormData()
    formData.append('audio', audioFile)
    
    const response = await api.post('/api/predict', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
  
  visualize: async (audioFile) => {
    const formData = new FormData()
    formData.append('audio', audioFile)
    
    const response = await api.post('/api/visualize', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
}

export const ttsAPI = {
  generate: async (text, speed = 'normal', voice = 'male') => {
    const response = await api.post('/api/tts', {
      text,
      speed,
      voice,
    }, {
      responseType: 'blob',
    })
    return response.data
  },
}

export const healthAPI = {
  check: async () => {
    const response = await api.get('/api/health')
    return response.data
  },
  
  getCountries: async () => {
    const response = await api.get('/api/countries')
    return response.data
  },
}

export const metricsAPI = {
  getDemoMetrics: async () => {
    const response = await api.get('/api/demo/metrics')
    return response.data
  },
}

export default api
