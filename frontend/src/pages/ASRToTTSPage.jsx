import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Mic, Upload, ArrowRight, Play, Download, Loader, StopCircle, Volume2 } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { asrAPI, ttsAPI } from '../services/api'
import { useToast } from '../contexts/ToastContext'
import { getCountryFlag } from '../utils/countryFlags'

const MAX_RECORD_SECONDS = 5

export default function ASRToTTSPage() {
  const toast = useToast()

  const [isRecording, setIsRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [audioFile, setAudioFile] = useState(null)
  const [audioURL, setAudioURL] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [prediction, setPrediction] = useState(null)
  const [ttsAudioURL, setTtsAudioURL] = useState(null)
  const [ttsBlob, setTtsBlob] = useState(null)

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

  const setTtsPreviewUrl = useCallback((nextUrl) => {
    setTtsAudioURL(prev => {
      if (prev) URL.revokeObjectURL(prev)
      return nextUrl
    })
  }, [])

  useEffect(() => {
    return () => {
      if (audioURL) URL.revokeObjectURL(audioURL)
      if (ttsAudioURL) URL.revokeObjectURL(ttsAudioURL)
    }
  }, [audioURL, ttsAudioURL])

  const stopRecording = useCallback(() => {
    clearInterval(timerRef.current)
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setIsRecording(false)
  }, [])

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
        setAudioFile(file)
        setAudioPreviewUrl(URL.createObjectURL(blob))
        setPrediction(null)
        setTtsPreviewUrl(null)
        setTtsBlob(null)
        stream.getTracks().forEach(track => track.stop())
        toast('Recording ready! Click "Start ASR → TTS Pipeline" to run.', 'success')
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
      setTtsPreviewUrl(null)
      setTtsBlob(null)
      toast(`File loaded: ${file.name}`, 'info')
    }
  }

  const handleProcess = async () => {
    if (!audioFile) return

    setIsProcessing(true)
    try {
      // Step 1: ASR
      toast('Step 1/2: Running ASR recognition...', 'info')
      const predResult = await asrAPI.predict(audioFile)
      setPrediction(predResult)

      if (predResult.speech_detected === false) {
        toast('Suara tidak terdeteksi (terlalu pelan/hening). Coba rekam ulang.', 'warning')
        return
      }

      // Step 2: TTS
      toast(`Step 2/2: Synthesizing speech for "${predResult.prediction}"...`, 'info')
      await new Promise(resolve => setTimeout(resolve, 400))
      const blob = await ttsAPI.generate(predResult.prediction, 'normal', 'male')
      setTtsBlob(blob)
      setTtsPreviewUrl(URL.createObjectURL(blob))

      toast(`Pipeline complete! Recognized: ${predResult.prediction} (${(predResult.confidence * 100).toFixed(1)}%)`, 'success')
    } catch (error) {
      toast(error.message || 'Pipeline failed. Check if backend is running.', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!ttsBlob || !prediction) return
    const url = URL.createObjectURL(ttsBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${prediction.prediction.toLowerCase()}_synthesized.mp3`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast('MP3 downloaded!', 'success')
  }

  const handleReset = () => {
    setAudioFile(null)
    setAudioPreviewUrl(null)
    setPrediction(null)
    setTtsPreviewUrl(null)
    setTtsBlob(null)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold gradient-text mb-2">ASR to TTS Pipeline</h1>
        <p className="text-slate-400">Complete workflow: Speech Input → Recognition → Text → Speech Output</p>
      </motion.div>

      {/* Step 1: Input */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Step 1: Input Audio</h2>

        <div className="grid md:grid-cols-2 gap-4 mb-4">
          {/* Live Record */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold flex items-center gap-2 text-sm">
                <Mic className="w-4 h-4 text-blue-400" /> Record Microphone
              </span>
              <span className="text-xs text-slate-500">max {MAX_RECORD_SECONDS}s</span>
            </div>
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`w-full py-3 rounded-xl font-semibold transition-all ${isRecording ? 'bg-red-500 hover:bg-red-600 text-white' : 'glass-button'
                }`}
            >
              {isRecording ? (
                <><StopCircle className="inline mr-2" size={18} />Stop Recording</>
              ) : (
                <><Mic className="inline mr-2" size={18} />Start Recording</>
              )}
            </button>
            {isRecording && (
              <div className="mt-3 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-red-400 animate-pulse">● Recording...</span>
                  <span className="text-slate-400 font-mono">{recordSeconds}s / {MAX_RECORD_SECONDS}s</span>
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

          {/* Upload File */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold flex items-center gap-2 text-sm">
                <Upload className="w-4 h-4 text-purple-400" /> Upload Audio File
              </span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".wav,.webm,audio/wav,audio/webm"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 rounded-xl glass-button font-semibold"
            >
              <Upload className="inline mr-2" size={18} />Choose WAV / WebM
            </button>
          </div>
        </div>

        {audioURL && (
          <div className="glass-card p-4">
            <div className="flex items-center gap-4">
              <Play className="w-5 h-5 text-green-400" />
              <audio src={audioURL} controls className="flex-1" />
            </div>
            {audioFile && (
              <p className="mt-2 text-sm text-slate-400 truncate">{audioFile.name}</p>
            )}
          </div>
        )}

        {audioFile && !prediction && (
          <button
            onClick={handleProcess}
            disabled={isProcessing || isRecording}
            className="mt-4 w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 font-semibold transition-all disabled:opacity-50"
          >
            {isProcessing ? (
              <><Loader className="inline mr-2 animate-spin" size={20} />Processing Pipeline...</>
            ) : (
              <><ArrowRight className="inline mr-2" size={20} />Start ASR → TTS Pipeline</>
            )}
          </button>
        )}

        {prediction && (
          <button
            onClick={handleReset}
            className="mt-4 w-full py-3 rounded-xl glass-button font-semibold text-sm"
          >
            ↺ Reset — Try Another File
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
          <GlassCard className="text-center">
            <Mic className="w-8 h-8 mx-auto mb-2 text-blue-400" />
            <div className="font-semibold">Input Audio</div>
            <div className="text-xs text-slate-400 mt-1">Original</div>
            <div className="mt-2 w-2 h-2 rounded-full bg-green-400 mx-auto" />
          </GlassCard>

          <ArrowRight className="hidden md:block mx-auto text-blue-400" />

          <GlassCard className={`text-center ${isProcessing && !prediction ? 'animate-pulse' : ''}`}>
            <div className="text-3xl mb-2">🧠</div>
            <div className="font-semibold">ASR Model</div>
            <div className="text-xs text-slate-400 mt-1">CNN + MFCC</div>
            {prediction && <div className="mt-2 w-2 h-2 rounded-full bg-green-400 mx-auto" />}
          </GlassCard>

          <ArrowRight className="hidden md:block mx-auto text-purple-400" />

          <GlassCard className={`text-center ${isProcessing && prediction ? 'animate-pulse' : ''}`}>
            <Volume2 className="w-8 h-8 mx-auto mb-2 text-purple-400" />
            <div className="font-semibold">TTS Engine</div>
            <div className="text-xs text-slate-400 mt-1">gTTS Synthesis</div>
            {ttsAudioURL && <div className="mt-2 w-2 h-2 rounded-full bg-green-400 mx-auto" />}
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
          <GlassCard>
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Mic className="w-5 h-5 text-blue-400" /> Original Audio
            </h3>
            <audio src={audioURL} controls className="w-full" />
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold mb-3">Predicted Country</h3>
            <div className="text-center">
              <div className="text-5xl mb-2">{getCountryFlag(prediction.prediction)}</div>
              <div className="text-2xl font-bold mb-1">{prediction.prediction}</div>
              <div className="text-lg text-green-400 font-semibold">
                {(prediction.confidence * 100).toFixed(1)}% confident
              </div>
              <div className="mt-4 space-y-1 text-left">
                {prediction.top_predictions?.slice(0, 3).map((p, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{getCountryFlag(p.label)}</span>
                    <span className="flex-1">{p.label}</span>
                    <span className="font-mono">{(p.score * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-purple-400" /> Generated Speech
            </h3>
            {ttsAudioURL ? (
              <>
                <audio src={ttsAudioURL} controls autoPlay className="w-full" />
                <button
                  onClick={handleDownload}
                  className="mt-3 w-full py-2 rounded-lg glass-button text-sm font-semibold"
                >
                  <Download className="inline mr-1" size={16} />Download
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
            <p className="text-slate-400">Audio is processed through MFCC feature extraction and CNN classification</p>
          </div>
          <div className="glass-card p-4">
            <div className="text-purple-400 font-semibold mb-2">2. Text Output</div>
            <p className="text-slate-400">Model predicts the Indonesian country name with confidence score</p>
          </div>
          <div className="glass-card p-4">
            <div className="text-green-400 font-semibold mb-2">3. Speech Synthesis</div>
            <p className="text-slate-400">TTS engine converts predicted text back into natural speech audio</p>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
