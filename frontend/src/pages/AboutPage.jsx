import { motion } from 'framer-motion';
import { Cpu, Database, Layers, ShieldCheck, Mic, Volume2 } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function AboutPage() {
  const features = [
    {
      icon: <Database className="text-blue-400" size={24} />,
      title: "Dataset Mandiri",
      description: "Dilatih menggunakan 1.000 sampel audio (100 per negara) yang direkam secara mandiri dari 4 speaker berbeda untuk memastikan variasi data."
    },
    {
      icon: <Cpu className="text-purple-400" size={24} />,
      title: "MFCC 39 Fitur",
      description: "Menggunakan ekstraksi fitur MFCC dinamis yang mencakup koefisien statis, Delta (kecepatan), dan Delta-Delta (akselerasi) untuk akurasi tinggi."
    },
    {
      icon: <Layers className="text-green-400" size={24} />,
      title: "Arsitektur CNN",
      description: "Model Deep Learning berbasis Convolutional Neural Network (CNN) dengan 3 blok konvolusi untuk mengenali pola frekuensi suara."
    },
    {
      icon: <ShieldCheck className="text-orange-400" size={24} />,
      title: "Evaluasi Ketat",
      description: "Pengujian model menggunakan Confusion Matrix dan metrics (Precision, Recall, F1-Score) untuk memvalidasi performa prediksi."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-12">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <h1 className="text-5xl font-bold gradient-text">Tentang EuroNation AI</h1>
        <p className="text-xl text-slate-400 max-w-3xl mx-auto">
          Sistem kecerdasan buatan dua arah yang menggabungkan pengenalan ucapan (ASR)
          dan sintesis suara (TTS) khusus untuk nama-nama negara Eropa dalam Bahasa Indonesia.
        </p>
      </motion.div>

      {/* Mission Section */}
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
          <h2 className="text-3xl font-bold mb-4">Misi Proyek</h2>
          <p className="text-slate-300 leading-relaxed mb-4">
            EuroNation Speech AI dibangun sebagai proyek riset untuk mendemonstrasikan pipeline lengkap
            pemrosesan sinyal digital dan pembelajaran mendalam (Deep Learning).
          </p>
          <p className="text-slate-300 leading-relaxed">
            Tujuannya adalah membangun sistem yang tidak hanya sekadar memanggil API pihak ketiga,
            melainkan memproses audio mentah (raw audio) menjadi fitur matematis (MFCC) hingga menjadi
            prediksi teks yang akurat secara mandiri.
          </p>
        </motion.div>
        <GlassCard className="flex flex-col items-center justify-center p-8 text-center">
          <div className="flex gap-4 mb-6">
            <div className="p-4 bg-blue-500/20 rounded-2xl"><Mic size={40} className="text-blue-400" /></div>
            <div className="p-4 bg-purple-500/20 rounded-2xl"><Volume2 size={40} className="text-purple-400" /></div>
          </div>
          <div className="text-4xl font-bold mb-2">100%</div>
          <div className="text-slate-400 uppercase tracking-widest text-sm">Custom Pipeline</div>
        </GlassCard>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <GlassCard className="h-full">
              <div className="p-3 bg-slate-800/50 rounded-lg w-fit mb-4">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {f.description}
              </p>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Technical Detail */}
      <GlassCard className="p-8">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <Cpu className="text-blue-400" /> Spesifikasi Teknis
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h4 className="font-bold text-slate-200 mb-2">Pemrosesan Audio</h4>
            <ul className="text-sm text-slate-400 space-y-2">
              <li>• Sample Rate: 16,000 Hz</li>
              <li>• Channel: Mono (1-channel)</li>
              <li>• Format: WAV (PCM_16)</li>
              <li>• Frame Size: 25ms (Win Length)</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-200 mb-2">Ekstraksi Fitur (39 Dimensi)</h4>
            <ul className="text-sm text-slate-400 space-y-2">
              <li>• 12 MFCC + 1 Energy (RMS)</li>
              <li>• 12 Delta MFCC + 1 Delta Energy</li>
              <li>• 12 Delta-Delta MFCC + 1 Delta² Energy</li>
              <li>• Mel-filterbanks: 40 bands</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-200 mb-2">Teknologi Utama</h4>
            <ul className="text-sm text-slate-400 space-y-2">
              <li>• Frontend: React.js & Tailwind</li>
              <li>• Backend: FastAPI (Python)</li>
              <li>• DL Framework: TensorFlow/Keras</li>
              <li>• Signal Processing: Librosa</li>
            </ul>
          </div>
        </div>
      </GlassCard>

      {/* Dataset & Team Footer */}
      <div className="text-center p-8 glass-card border-none bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-3xl">
        <div className="flex justify-center gap-12 mb-4">
          <div>
            <div className="text-2xl font-bold">1,000</div>
            <div className="text-xs text-slate-400 uppercase">File Audio</div>
          </div>
          <div>
            <div className="text-2xl font-bold">10</div>
            <div className="text-xs text-slate-400 uppercase">Negara</div>
          </div>
          <div>
            <div className="text-2xl font-bold">4</div>
            <div className="text-xs text-slate-400 uppercase">Speaker</div>
          </div>
        </div>
        <p className="text-sm text-slate-500 italic">
          Dikembangkan untuk Tugas Besar Mata Kuliah Teknologi Ucapan - Semester 6
        </p>
      </div>
    </div>
  );
}