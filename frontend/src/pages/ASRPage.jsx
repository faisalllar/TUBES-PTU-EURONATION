import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Mic, Upload, Play, StopCircle, Loader } from 'lucide-react'
import GlassCard from '../components/GlassCard'
import { asrAPI } from '../services/api'
import { getCountryFlag, getCountryColor } from '../utils/countryFlags'
import WaveformVisualization from '../components/visualizations/WaveformVisualization'
import MFCCVisualization from '../components/visualizations/MFCCVisualization'
import PredictionChart from '../components/visualizations/PredictionChart'

export default function ASRPage() {
  const [isRecording, setIsRecording] = useState(false)
  const [audioFile, setAudioFile] = useState(null)
  const [audioURL, setAudioURL] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [prediction, setPrediction] = useState(null)
  const [visualization, setVisualization] = useState(null)
  const [history, setHistory] = useState([])
  
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const fileInputRef = useRef(null)

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = () => {
        // Use webm format which is what browser actually records
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const file = new File([blob], 'recording.webm', { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        
        setAudioFile(file)
        setAudioURL(url)
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      alert('Microphone access denied. Please allow microphone permission.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setAudioFile(file)
      setAudioURL(URL.createObjectURL(file))
      setPrediction(null)
      setVisualization(null)
    }
  }

  const handlePredict = async () => {
    if (!audioFile) return

    setIsProcessing(true)
    try {
      // Get prediction
      const predResult = await asrAPI.predict(audioFile)
      setPrediction(predResult)

      // Get visualization
      const vizResult = await asrAPI.visualize(audioFile)
      setVisualization(vizResult)

      // Add to history
      setHistory(prev => [
        {
          prediction: predResult.prediction,
          confidence: predResult.confidence,
          timestamp: new Date().toLocaleTimeString()
        },
        ...prev
      ].slice(0, 10))
    } catch (error) {
      alert('Prediction failed: ' + (error.response?.data?.detail || error.message))
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">
          Automatic Speech Recognition
        </h1>
        <p className="text-slate-400">
          Record or upload audio to recognize European country names in Indonesian
        </p>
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
            </h3>
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`w-full py-4 rounded-xl font-semibold transition-all ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'glass-button'
              }`}
            >
              {isRecording ? (
                <>
                  <StopCircle className="inline mr-2" size={20} />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="inline mr-2" size={20} />
                  Start Recording
                </>
              )}
            </button>
            {isRecording && (
              <div className="mt-4 text-center">
                <div className="inline-block animate-pulse text-red-500">
                  ● Recording...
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
              accept=".wav,audio/wav"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-4 rounded-xl glass-button font-semibold"
            >
              <Upload className="inline mr-2" size={20} />
              Choose WAV File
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
            disabled={isProcessing}
            className="mt-4 w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 font-semibold transition-all disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader className="inline mr-2 animate-spin" size={20} />
                Processing...
              </>
            ) : (
              'Predict Country'
            )}
          </button>
        )}
      </GlassCard>

      {/* Prediction Results */}
      {prediction && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <GlassCard>
            <h2 className="text-xl font-bold mb-4">Prediction Results</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Main Prediction */}
              <div className="glass-card p-6 text-center">
                <div className="text-6xl mb-4">
                  {getCountryFlag(prediction.prediction)}
                </div>
                <h3 className="text-3xl font-bold mb-2">
                  {prediction.prediction}
                </h3>
                <div className="text-4xl font-bold text-green-400">
                  {(prediction.confidence * 100).toFixed(1)}%
                </div>
                <p className="text-slate-400 text-sm mt-2">Confidence</p>
              </div>

              {/* Top 3 Predictions */}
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

            {/* Prediction Chart */}
            {prediction.top_predictions && (
              <div className="mt-6">
                <PredictionChart data={prediction.top_predictions} />
              </div>
            )}
          </GlassCard>
        </motion.div>
      )}

      {/* Visualizations */}
      {visualization && (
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
