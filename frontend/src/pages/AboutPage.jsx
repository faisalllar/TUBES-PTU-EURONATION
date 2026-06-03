import { motion } from 'framer-motion'
import { BookOpen, Target, Lightbulb, Workflow, Database, Brain, Volume2 } from 'lucide-react'
import GlassCard from '../components/GlassCard'

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">
          About Project
        </h1>
        <p className="text-slate-400">
          Comprehensive overview of the EuroNation Speech AI system
        </p>
      </motion.div>

      {/* Background */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <BookOpen className="w-6 h-6 text-blue-400" />
          <h2 className="text-xl font-bold">Background</h2>
        </div>
        <div className="space-y-3 text-slate-300">
          <p>
            EuroNation Speech AI is a comprehensive speech processing system developed as a 
            university final project in Speech Signal Processing. The project demonstrates 
            the complete pipeline of building an Automatic Speech Recognition (ASR) system 
            from scratch, without relying on pre-trained models or commercial APIs.
          </p>
          <p>
            The system focuses on recognizing European country names spoken in Indonesian 
            language, providing an educational platform to understand and implement core 
            concepts in speech signal processing, feature extraction, and deep learning.
          </p>
        </div>
      </GlassCard>

      {/* Problem Statement */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <Target className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-bold">Problem Statement</h2>
        </div>
        <div className="space-y-3 text-slate-300">
          <p>
            How can we build a complete Automatic Speech Recognition system from scratch 
            that accurately classifies spoken European country names in Indonesian language?
          </p>
          <p className="font-semibold text-blue-400">Research Questions:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>What audio features best represent spoken country names?</li>
            <li>How effective are MFCC features for this classification task?</li>
            <li>What CNN architecture provides optimal performance?</li>
            <li>Can the system achieve high accuracy with a limited dataset?</li>
          </ul>
        </div>
      </GlassCard>

      {/* Objectives */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <Lightbulb className="w-6 h-6 text-green-400" />
          <h2 className="text-xl font-bold">Project Objectives</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass-card p-4">
            <div className="font-semibold text-blue-400 mb-2">1. Dataset Creation</div>
            <p className="text-sm text-slate-400">
              Collect and curate a high-quality audio dataset of 1,000 samples across 
              10 European country names
            </p>
          </div>
          <div className="glass-card p-4">
            <div className="font-semibold text-purple-400 mb-2">2. Feature Extraction</div>
            <p className="text-sm text-slate-400">
              Implement MFCC-based feature extraction pipeline with 39 dynamic features
            </p>
          </div>
          <div className="glass-card p-4">
            <div className="font-semibold text-green-400 mb-2">3. Model Development</div>
            <p className="text-sm text-slate-400">
              Design and train a CNN classifier achieving &gt;90% accuracy
            </p>
          </div>
          <div className="glass-card p-4">
            <div className="font-semibold text-orange-400 mb-2">4. System Integration</div>
            <p className="text-sm text-slate-400">
              Build a complete web application with ASR and TTS capabilities
            </p>
          </div>
        </div>
      </GlassCard>

      {/* System Architecture */}
      <GlassCard>
        <div className="flex items-center gap-3 mb-4">
          <Workflow className="w-6 h-6 text-orange-400" />
          <h2 className="text-xl font-bold">System Architecture</h2>
        </div>
        
        <div className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="glass-card p-4 border-l-4 border-blue-500">
              <Database className="w-6 h-6 text-blue-400 mb-2" />
              <div className="font-semibold mb-1">Data Layer</div>
              <ul className="text-sm text-slate-400 space-y-1">
                <li>• Audio dataset</li>
                <li>• Preprocessing</li>
                <li>• Augmentation</li>
              </ul>
            </div>
            <div className="glass-card p-4 border-l-4 border-purple-500">
              <Brain className="w-6 h-6 text-purple-400 mb-2" />
              <div className="font-semibold mb-1">Model Layer</div>
              <ul className="text-sm text-slate-400 space-y-1">
                <li>• MFCC extraction</li>
                <li>• CNN classifier</li>
                <li>• Inference engine</li>
              </ul>
            </div>
            <div className="glass-card p-4 border-l-4 border-green-500">
              <Volume2 className="w-6 h-6 text-green-400 mb-2" />
              <div className="font-semibold mb-1">Application Layer</div>
              <ul className="text-sm text-slate-400 space-y-1">
                <li>• Web interface</li>
                <li>• Real-time ASR</li>
                <li>• TTS synthesis</li>
              </ul>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* MFCC Workflow */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">MFCC Feature Extraction Workflow</h2>
        <div className="space-y-3">
          <div className="glass-card p-4 flex items-start gap-3">
            <div className="bg-blue-500/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              1
            </div>
            <div>
              <div className="font-semibold mb-1">Pre-emphasis</div>
              <p className="text-sm text-slate-400">Amplify high frequencies for better feature extraction</p>
            </div>
          </div>
          <div className="glass-card p-4 flex items-start gap-3">
            <div className="bg-blue-500/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              2
            </div>
            <div>
              <div className="font-semibold mb-1">Framing & Windowing</div>
              <p className="text-sm text-slate-400">Split audio into 25ms frames with 10ms overlap using Hamming window</p>
            </div>
          </div>
          <div className="glass-card p-4 flex items-start gap-3">
            <div className="bg-blue-500/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              3
            </div>
            <div>
              <div className="font-semibold mb-1">FFT</div>
              <p className="text-sm text-slate-400">Apply 512-point Fast Fourier Transform to convert to frequency domain</p>
            </div>
          </div>
          <div className="glass-card p-4 flex items-start gap-3">
            <div className="bg-blue-500/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              4
            </div>
            <div>
              <div className="font-semibold mb-1">Mel Filter Bank</div>
              <p className="text-sm text-slate-400">Apply 40 mel-scale filters to capture perceptually relevant features</p>
            </div>
          </div>
          <div className="glass-card p-4 flex items-start gap-3">
            <div className="bg-blue-500/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              5
            </div>
            <div>
              <div className="font-semibold mb-1">DCT</div>
              <p className="text-sm text-slate-400">Discrete Cosine Transform to get 13 MFCC coefficients</p>
            </div>
          </div>
          <div className="glass-card p-4 flex items-start gap-3">
            <div className="bg-blue-500/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              6
            </div>
            <div>
              <div className="font-semibold mb-1">Delta Features</div>
              <p className="text-sm text-slate-400">Compute Delta and Delta-Delta coefficients for temporal dynamics</p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* CNN Workflow */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">CNN Training Workflow</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass-card p-4">
            <div className="font-semibold text-blue-400 mb-2">Data Preparation</div>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• Load 1,000 audio samples</li>
              <li>• Extract 39 MFCC features</li>
              <li>• Normalize features</li>
              <li>• Split 80/20 train/test</li>
            </ul>
          </div>
          <div className="glass-card p-4">
            <div className="font-semibold text-purple-400 mb-2">Model Architecture</div>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• 3 Convolutional blocks</li>
              <li>• BatchNorm + Dropout</li>
              <li>• 2 Dense layers</li>
              <li>• Softmax output (10 classes)</li>
            </ul>
          </div>
          <div className="glass-card p-4">
            <div className="font-semibold text-green-400 mb-2">Training Process</div>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• Adam optimizer</li>
              <li>• Categorical crossentropy</li>
              <li>• Batch size: 32</li>
              <li>• Early stopping</li>
            </ul>
          </div>
          <div className="glass-card p-4">
            <div className="font-semibold text-orange-400 mb-2">Evaluation</div>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• Accuracy, Precision, Recall</li>
              <li>• Confusion matrix</li>
              <li>• Per-class metrics</li>
              <li>• Training curves</li>
            </ul>
          </div>
        </div>
      </GlassCard>

      {/* Research Methodology */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Research Methodology</h2>
        <div className="space-y-4 text-slate-300">
          <div>
            <h3 className="font-semibold text-blue-400 mb-2">1. Data Collection</h3>
            <p className="text-sm">
              Four team members recorded 25 samples each for 10 country names, 
              ensuring balanced representation across speakers and classes.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-purple-400 mb-2">2. Feature Engineering</h3>
            <p className="text-sm">
              Implemented MFCC extraction with Delta and Delta-Delta coefficients, 
              capturing both static and dynamic speech characteristics.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-green-400 mb-2">3. Model Development</h3>
            <p className="text-sm">
              Designed CNN architecture specifically for temporal audio data, 
              with regularization techniques to prevent overfitting.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-orange-400 mb-2">4. Evaluation & Deployment</h3>
            <p className="text-sm">
              Comprehensive evaluation using multiple metrics, followed by 
              deployment in a user-friendly web application.
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Team */}
      <GlassCard>
        <h2 className="text-xl font-bold mb-4">Team Members</h2>
        <div className="grid md:grid-cols-4 gap-4">
          {['Adi', 'Muhammad Faisal Abdurrahman', 'Chandra', 'Fauzan'].map((member, idx) => (
            <div key={member} className="glass-card p-4 text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 mx-auto mb-3 flex items-center justify-center text-2xl font-bold">
                {member.charAt(0)}
              </div>
              <p className="font-medium">{member}</p>
              <p className="text-xs text-slate-400 mt-1">Researcher</p>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center text-slate-400 text-sm">
          <p>Speech Signal Processing - Final Project</p>
          <p className="mt-1">University Course - 2024</p>
        </div>
      </GlassCard>
    </div>
  )
}
