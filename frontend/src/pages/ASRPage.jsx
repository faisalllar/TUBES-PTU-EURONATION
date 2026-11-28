import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Mic, Upload, Play, StopCircle, Loader } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { asrAPI } from '../services/api'
import { useToast } from '../contexts/ToastContext'
import { getCountryFlag } from '../utils/countryFlags'
import WaveformVisualization from '../components/visualizations/WaveformVisualization'
import MFCCVisualization from '../components/visualizations/MFCCVisualization'
import PredictionChart from '../components/visualizations/PredictionChart'

const MAX_RECORD_SECONDS = 5

export default function ASRPage() {
  const toast = useToast()

  const [isRecording, setIsRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [audioFile, setAudioFile] = useState(null)
  const [audioURL, setAudioURL] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [prediction, setPrediction] = useState(null)
  const [visualization, setVisualization] = useState(null)
  const [history, setHistory] = useState([])

  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const fileInputRef = useRef(null)
  const timerRef = useRef(null)

  const setAudioPreviewUrl = useCallback((nextUrl) => {
    setAudioURL(prev => {
      if (prev) URL.revokeObjectURL(prev)
      return nextUrl
    })
  }, [])

  useEffect(() => {
    return () => {
      if (audioURL) URL.revokeObjectURL(audioURL)
    }
  }, [audioURL])

  const stopRecording = useCallback(() => {
    clearInterval(timerRef.current)
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setIsRecording(false)
  }, [])

  // Clean 1s interval timer + auto-stop when MAX_RECORD_SECONDS is reached
  useEffect(() => {
    if (!isRecording) return
    setRecordSeconds(0)
    timerRef.current = setInterval(() => {
      setRecordSeconds(prev => prev + 1)
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [isRecording])

  useEffect(() => {
    if (isRecording && recordSeconds >= MAX_RECORD_SECONDS) {
      stopRecording()
    }
  }, [isRecording, recordSeconds, stopRecording])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const file = new File([blob], 'recording.webm', { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setAudioFile(file)
        setAudioPreviewUrl(url)
        setPrediction(null)
        setVisualization(null)
        stream.getTracks().forEach(track => track.stop())
        toast('Recording complete! Click "Predict Country" to analyze.', 'success')
      }

      mediaRecorder.start()
      setIsRecording(true)
      toast(`Recording started — auto-stops after ${MAX_RECORD_SECONDS}s`, 'info')
    } catch {
      toast('Microphone access denied. Please allow microphone permission in your browser.', 'error')
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setAudioFile(file)
      setAudioPreviewUrl(URL.createObjectURL(file))
      setPrediction(null)
      setVisualization(null)
      toast(`File loaded: ${file.name}`, 'info')
    }
  }

  const handlePredict = async () => {
    if (!audioFile) return

    setIsProcessing(true)
    try {
      const [predResult, vizResult] = await Promise.all([
        asrAPI.predict(audioFile),
        asrAPI.visualize(audioFile),
      ])
      setPrediction(predResult)
      setVisualization(vizResult)

      if (predResult.speech_detected === false) {
        toast('Suara terlalu pelan atau hening. Coba ucapkan lebih jelas dekat mikrofon.', 'warning')
      } else {
        setHistory(prev => [
          {
            prediction: predResult.prediction,
            confidence: predResult.confidence,
            timestamp: new Date().toLocaleTimeString()
          },
          ...prev
        ].slice(0, 10))
        toast(`Predicted: ${predResult.prediction} (${(predResult.confidence * 100).toFixed(1)}% confidence)`, 'success')
      }
    } catch (error) {
      toast(error.message || 'Prediction failed. Check if backend is running.', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold gradient-text mb-2">Automatic Speech Recognition</h1>
        <p className="text-slate-400">Record or upload audio to recognize European country names in Indonesian</p>
      </motion.div>

      {/* Audio Input Controls */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Audio Input</h2>
        <div className="grid md:grid-cols-2 gap-4">

          {/* Record Audio */}
          <div className="glass-card p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Mic className="w-5 h-5 text-blue-400" />
              Record Audio
              <span className="ml-auto text-xs text-slate-500">max {MAX_RECORD_SECONDS}s</span>
            </h3>
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`w-full py-4 rounded-xl font-semibold transition-all ${isRecording
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'glass-button'
                }`}
            >
              {isRecording ? (
                <><StopCircle className="inline mr-2" size={20} />Stop Recording</>
              ) : (
                <><Mic className="inline mr-2" size={20} />Start Recording</>
              )}
            </button>

            {isRecording && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 text-red-400">
                    <span className="animate-pulse">●</span> Recording...
                  </span>
                  <span className="text-slate-400 font-mono">
                    {recordSeconds}s / {MAX_RECORD_SECONDS}s
                  </span>
                </div>
                <div className="w-full bg-slate-700/50 rounded-full h-1.5">
                  <div
                    className="h-1.5 rounded-full bg-gradient-to-r from-red-500 to-orange-400 transition-all duration-1000"
                    style={{ width: `${(recordSeconds / MAX_RECORD_SECONDS) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Upload Audio */}
          <div className="glass-card p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-purple-400" />
              Upload Audio
            </h3>
            <input
              ref={fileInputRef}
              type="file"
              accept=".wav,.webm,audio/wav,audio/webm"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-4 rounded-xl glass-button font-semibold"
            >
              <Upload className="inline mr-2" size={20} />
              Choose WAV / WebM File
            </button>
            {audioFile && (
              <p className="mt-2 text-sm text-slate-400 text-center truncate">
                {audioFile.name}
              </p>
            )}
          </div>
        </div>

        {/* Audio Player */}
        {audioURL && (
          <div className="mt-6 glass-card p-4">
            <div className="flex items-center gap-4">
              <Play className="w-5 h-5 text-green-400" />
              <audio src={audioURL} controls className="flex-1" />
            </div>
          </div>
        )}

        {/* Predict Button */}
        {audioFile && (
          <button
            onClick={handlePredict}
            disabled={isProcessing || isRecording}
            className="mt-4 w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 font-semibold transition-all disabled:opacity-50"
          >
            {isProcessing ? (
              <><Loader className="inline mr-2 animate-spin" size={20} />Analyzing Speech &amp; Generating Visualizations...</>
            ) : (
              'Predict Country'
            )}
          </button>
        )}
      </GlassCard>

      {/* Loading Skeleton */}
      {isProcessing && (
        <div className="grid md:grid-cols-2 gap-6 animate-pulse">
          <GlassCard className="h-64 flex flex-col justify-center items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/10" />
            <div className="w-40 h-6 rounded bg-white/10" />
            <div className="w-24 h-4 rounded bg-white/10" />
          </GlassCard>
          <GlassCard className="h-64 flex flex-col justify-center gap-4">
            <div className="w-full h-10 rounded-xl bg-white/10" />
            <div className="w-full h-10 rounded-xl bg-white/10" />
            <div className="w-full h-10 rounded-xl bg-white/10" />
          </GlassCard>
        </div>
      )}

      {/* Prediction Results */}
      {!isProcessing && prediction && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <GlassCard>
            <h2 className="text-xl font-bold mb-4">Prediction Results</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-card p-6 text-center">
                <div className="text-6xl mb-4">{getCountryFlag(prediction.prediction)}</div>
                <h3 className="text-3xl font-bold mb-2">{prediction.prediction}</h3>
                <div className="text-4xl font-bold text-green-400">
                  {(prediction.confidence * 100).toFixed(1)}%
                </div>
                <p className="text-slate-400 text-sm mt-2">Confidence</p>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold mb-3">Top 3 Predictions</h3>
                {prediction.top_predictions.map((pred, index) => (
                  <div key={index} className="glass-card p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex items-center gap-2">
                        <span className="text-2xl">{getCountryFlag(pred.label)}</span>
                        <span className="font-semibold">{pred.label}</span>
                      </span>
                      <span className="font-bold text-blue-400">
                        {(pred.score * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-700/50 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"
                        style={{ width: `${pred.score * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {prediction.top_predictions && (
              <div className="mt-6">
                <PredictionChart data={prediction.top_predictions} />
              </div>
            )}
          </GlassCard>
        </motion.div>
      )}

      {/* Visualizations */}
      {!isProcessing && visualization && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid md:grid-cols-2 gap-6"
        >
          <GlassCard>
            <h3 className="text-lg font-bold mb-4">Waveform</h3>
            <WaveformVisualization data={visualization.waveform} />
          </GlassCard>
          <GlassCard>
            <h3 className="text-lg font-bold mb-4">MFCC Features (39 dimensions)</h3>
            <MFCCVisualization data={visualization.mfcc_dynamic} />
          </GlassCard>
        </motion.div>
      )}

      {/* Prediction History */}
      {history.length > 0 && (
        <GlassCard>
          <h2 className="text-xl font-bold mb-4">Prediction History</h2>
          <div className="space-y-2">
            {history.map((item, index) => (
              <div key={index} className="glass-card p-4 flex items-center justify-between">
                <span className="flex items-center gap-3">
                  <span className="text-2xl">{getCountryFlag(item.prediction)}</span>
                  <span className="font-semibold">{item.prediction}</span>
                </span>
                <span className="flex items-center gap-4">
                  <span className="text-blue-400 font-semibold">
                    {(item.confidence * 100).toFixed(1)}%
                  </span>
                  <span className="text-sm text-slate-400">{item.timestamp}</span>
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  )
}
