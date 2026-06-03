import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Mic, Upload, ArrowRight, Play, Download, Loader } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { asrAPI, ttsAPI } from '../services/api'
import { getCountryFlag } from '../utils/countryFlags'

export default function ASRToTTSPage() {
  const [audioFile, setAudioFile] = useState(null)
  const [audioURL, setAudioURL] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [prediction, setPrediction] = useState(null)
  const [ttsAudioURL, setTtsAudioURL] = useState(null)
  const [ttsBlob, setTtsBlob] = useState(null)
  
  const fileInputRef = useRef(null)

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setAudioFile(file)
      setAudioURL(URL.createObjectURL(file))
      setPrediction(null)
      setTtsAudioURL(null)
    }
  }

  const handleProcess = async () => {
    if (!audioFile) return

    setIsProcessing(true)
    try {
      // Step 1: ASR
      const predResult = await asrAPI.predict(audioFile)
      setPrediction(predResult)

      // Step 2: TTS
      await new Promise(resolve => setTimeout(resolve, 500)) // Brief delay for UX
      const blob = await ttsAPI.generate(predResult.prediction, 'normal', 'male')
      const url = URL.createObjectURL(blob)
      
      setTtsBlob(blob)
      setTtsAudioURL(url)
    } catch (error) {
      alert('Processing failed: ' + (error.response?.data?.detail || error.message))
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!ttsBlob) return

    const url = URL.createObjectURL(ttsBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${prediction.prediction.toLowerCase()}_synthesized.mp3`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">
          ASR to TTS Pipeline
        </h1>
        <p className="text-slate-400">
          Complete workflow: Speech Input → Recognition → Text → Speech Output
        </p>
      </motion.div>

      {/* Input Section */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Step 1: Input Audio</h2>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".wav,audio/wav"
          onChange={handleFileUpload}
          className="hidden"
        />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-4 rounded-xl glass-button font-semibold mb-4"
        >
          <Upload className="inline mr-2" size={20} />
          Upload WAV File
        </button>

        {audioURL && (
          <div className="glass-card p-4">
            <div className="flex items-center gap-4">
              <Play className="w-5 h-5 text-green-400" />
              <audio src={audioURL} controls className="flex-1" />
            </div>
            {audioFile && (
              <p className="mt-2 text-sm text-slate-400 truncate">
                {audioFile.name}
              </p>
            )}
          </div>
        )}

        {audioFile && !prediction && (
          <button
            onClick={handleProcess}
            disabled={isProcessing}
            className="mt-4 w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 font-semibold transition-all disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader className="inline mr-2 animate-spin" size={20} />
                Processing Pipeline...
              </>
            ) : (
              <>
                <ArrowRight className="inline mr-2" size={20} />
                Start ASR → TTS Pipeline
              </>
            )}
          </button>
        )}
      </GlassCard>

      {/* Pipeline Visualization */}
      {(isProcessing || prediction) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid md:grid-cols-5 gap-4 items-center"
        >
          {/* Step 1 */}
          <GlassCard className="text-center">
            <Mic className="w-8 h-8 mx-auto mb-2 text-blue-400" />
            <div className="font-semibold">Input Audio</div>
            <div className="text-xs text-slate-400 mt-1">Original</div>
          </GlassCard>

          <ArrowRight className="hidden md:block mx-auto text-blue-400" />

          {/* Step 2 */}
          <GlassCard className={`text-center ${isProcessing && !prediction ? 'animate-pulse' : ''}`}>
            <div className="text-3xl mb-2">🧠</div>
            <div className="font-semibold">ASR Model</div>
            <div className="text-xs text-slate-400 mt-1">CNN + MFCC</div>
          </GlassCard>

          <ArrowRight className="hidden md:block mx-auto text-purple-400" />

          {/* Step 3 */}
          <GlassCard className={`text-center ${isProcessing && prediction ? 'animate-pulse' : ''}`}>
            <Volume2 className="w-8 h-8 mx-auto mb-2 text-purple-400" />
            <div className="font-semibold">TTS Engine</div>
            <div className="text-xs text-slate-400 mt-1">Synthesis</div>
          </GlassCard>
        </motion.div>
      )}

      {/* Results */}
      {prediction && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid md:grid-cols-3 gap-6"
        >
          {/* Original Audio */}
          <GlassCard>
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Mic className="w-5 h-5 text-blue-400" />
              Original Audio
            </h3>
            <audio src={audioURL} controls className="w-full" />
          </GlassCard>

          {/* Predicted Text */}
          <GlassCard>
            <h3 className="font-bold mb-3">Predicted Country</h3>
            <div className="text-center">
              <div className="text-5xl mb-2">
                {getCountryFlag(prediction.prediction)}
              </div>
              <div className="text-2xl font-bold mb-1">
                {prediction.prediction}
              </div>
              <div className="text-lg text-green-400 font-semibold">
                {(prediction.confidence * 100).toFixed(1)}% confident
              </div>
            </div>
          </GlassCard>

          {/* Generated Audio */}
          <GlassCard>
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-purple-400" />
              Generated Speech
            </h3>
            {ttsAudioURL ? (
              <>
                <audio src={ttsAudioURL} controls autoPlay className="w-full" />
                <button
                  onClick={handleDownload}
                  className="mt-3 w-full py-2 rounded-lg glass-button text-sm font-semibold"
                >
                  <Download className="inline mr-1" size={16} />
                  Download
                </button>
              </>
            ) : (
              <div className="text-center text-slate-400 py-4">
                <Loader className="animate-spin mx-auto mb-2" />
                Generating...
              </div>
            )}
          </GlassCard>
        </motion.div>
      )}

      {/* Info */}
      <GlassCard>
        <h3 className="font-semibold mb-3">How It Works</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="glass-card p-4">
            <div className="text-blue-400 font-semibold mb-2">1. Speech Recognition</div>
            <p className="text-slate-400">
              Audio is processed through MFCC feature extraction and CNN classification
            </p>
          </div>
          <div className="glass-card p-4">
            <div className="text-purple-400 font-semibold mb-2">2. Text Output</div>
            <p className="text-slate-400">
              Model predicts the Indonesian country name with confidence score
            </p>
          </div>
          <div className="glass-card p-4">
            <div className="text-green-400 font-semibold mb-2">3. Speech Synthesis</div>
            <p className="text-slate-400">
              TTS engine converts predicted text back into natural speech audio
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
