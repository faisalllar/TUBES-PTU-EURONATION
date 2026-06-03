import { useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, Download, Play, Loader } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { ttsAPI } from '../services/api'
import { getCountryFlag } from '../utils/countryFlags'

const countries = [
  'Jerman', 'Perancis', 'Belanda', 'Yunani', 'Italia',
  'Spanyol', 'Swedia', 'Turki', 'Rusia', 'Inggris'
]

const speeds = ['slow', 'normal', 'fast']
const voices = ['male', 'female']

export default function TTSPage() {
  const [text, setText] = useState('')
  const [selectedCountry, setSelectedCountry] = useState('')
  const [speed, setSpeed] = useState('normal')
  const [voice, setVoice] = useState('male')
  const [isGenerating, setIsGenerating] = useState(false)
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioURL, setAudioURL] = useState(null)

  const handleGenerate = async () => {
    const textToSpeak = selectedCountry || text
    
    if (!textToSpeak.trim()) {
      alert('Please enter text or select a country')
      return
    }

    setIsGenerating(true)
    try {
      const blob = await ttsAPI.generate(textToSpeak, speed, voice)
      const url = URL.createObjectURL(blob)
      
      setAudioBlob(blob)
      setAudioURL(url)
    } catch (error) {
      alert('TTS generation failed: ' + (error.response?.data?.detail || error.message))
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = () => {
    if (!audioBlob) return

    const url = URL.createObjectURL(audioBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tts_${(selectedCountry || text).toLowerCase().replace(/\s+/g, '_')}.mp3`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">
          Text-to-Speech
        </h1>
        <p className="text-slate-400">
          Convert Indonesian text to natural speech
        </p>
      </motion.div>

      {/* Input Section */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Input</h2>
        
        {/* Text Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            Custom Text
          </label>
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setSelectedCountry('')
            }}
            placeholder="Type any Indonesian text..."
            className="glass-input w-full min-h-[100px] resize-none"
          />
        </div>

        {/* Country Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-3">
            Or Select a Country
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {countries.map((country) => (
              <button
                key={country}
                onClick={() => {
                  setSelectedCountry(country)
                  setText('')
                }}
                className={`p-4 rounded-xl text-center transition-all ${
                  selectedCountry === country
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500'
                    : 'glass-button'
                }`}
              >
                <div className="text-3xl mb-1">{getCountryFlag(country)}</div>
                <div className="text-sm font-medium">{country}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Speed Control */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Speech Speed
            </label>
            <div className="grid grid-cols-3 gap-2">
              {speeds.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`py-3 rounded-xl capitalize transition-all ${
                    speed === s
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                      : 'glass-button'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Selection */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Voice Type
              <span className="text-slate-500 text-xs ml-2">(UI Placeholder)</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {voices.map((v) => (
                <button
                  key={v}
                  onClick={() => setVoice(v)}
                  className={`py-3 rounded-xl capitalize transition-all ${
                    voice === v
                      ? 'bg-gradient-to-r from-green-500 to-teal-500'
                      : 'glass-button'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || (!text.trim() && !selectedCountry)}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 font-semibold transition-all disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <Loader className="inline mr-2 animate-spin" size={20} />
              Generating Speech...
            </>
          ) : (
            <>
              <Volume2 className="inline mr-2" size={20} />
              Generate Speech
            </>
          )}
        </button>
      </GlassCard>

      {/* Audio Output */}
      {audioURL && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <GlassCard>
            <h2 className="text-xl font-bold mb-4">Generated Audio</h2>
            
            {/* Audio Player */}
            <div className="glass-card p-6 mb-4">
              <div className="flex items-center gap-4 mb-4">
                <Play className="w-6 h-6 text-green-400" />
                <span className="text-lg font-semibold">
                  {selectedCountry || text}
                </span>
              </div>
              <audio
                src={audioURL}
                controls
                autoPlay
                className="w-full"
              />
            </div>

            {/* Download Button */}
            <button
              onClick={handleDownload}
              className="w-full py-3 rounded-xl glass-button font-semibold hover:bg-white/20 transition-all"
            >
              <Download className="inline mr-2" size={20} />
              Download MP3
            </button>
          </GlassCard>
        </motion.div>
      )}

      {/* Info Card */}
      <GlassCard>
        <h3 className="font-semibold mb-3">ℹ️ Information</h3>
        <ul className="space-y-2 text-sm text-slate-300">
          <li>• Uses gTTS (Google Text-to-Speech) for Indonesian language</li>
          <li>• Voice selection is a UI placeholder for future enhancement</li>
          <li>• Supports custom text and predefined country names</li>
          <li>• Generated audio can be played and downloaded as MP3</li>
        </ul>
      </GlassCard>
    </div>
  )
}
