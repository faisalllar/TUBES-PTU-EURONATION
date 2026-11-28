"""
Visualization Service
Generates audio visualizations: waveform, spectrogram, mel spectrogram, MFCC
"""

import os
import numpy as np
import librosa
import librosa.display
from typing import Dict

class VisualizationService:
    """Audio Visualization Service"""
    
    def _convert_webm_to_wav(self, webm_path: str) -> str:
        """
        Convert WebM audio to WAV format using pydub
        
        Args:
            webm_path: Path to WebM file
            
        Returns:
            Path to converted WAV file
        """
        from pydub import AudioSegment
        
        # Create temporary WAV file
        wav_path = webm_path.replace('.webm', '_converted.wav')
        
        try:
            # Load WebM and export as WAV
            audio = AudioSegment.from_file(webm_path, format="webm")
            audio = audio.set_frame_rate(16000).set_channels(1)  # 16kHz mono
            audio.export(wav_path, format="wav")
            print(f"✓ Converted WebM to WAV: {wav_path}")
            return wav_path
        except Exception as e:
            print(f"❌ Error converting WebM to WAV: {e}")
            # Try alternative: ffmpeg direct
            import subprocess
            try:
                subprocess.run([
                    'ffmpeg', '-i', webm_path,
                    '-ar', '16000',  # 16kHz
                    '-ac', '1',       # mono
                    '-y',             # overwrite
                    wav_path
                ], check=True, capture_output=True)
                print(f"✓ Converted WebM to WAV using ffmpeg: {wav_path}")
                return wav_path
            except Exception as e2:
                print(f"❌ FFmpeg conversion also failed: {e2}")
                raise Exception(f"Cannot convert WebM to WAV. Install ffmpeg: {e}")
    
    def generate_visualizations(self, audio_path: str) -> Dict:
        """
        Generate all visualizations for audio file
        
        Args:
            audio_path: Path to WAV audio file
            
        Returns:
            Dictionary with visualization data
        """
        # Convert WebM to WAV if needed
        converted_wav = None
        if audio_path.endswith('.webm'):
            converted_wav = self._convert_webm_to_wav(audio_path)
            audio_path = converted_wav
        
        try:
            # Load audio
            y, sr = librosa.load(audio_path, sr=16000)
        finally:
            if converted_wav and os.path.exists(converted_wav):
                try:
                    os.remove(converted_wav)
                except OSError:
                    pass
        
        # 1. Waveform
        waveform = self._generate_waveform(y, sr)
        
        # 2. Spectrogram
        spectrogram = self._generate_spectrogram(y, sr)
        
        # 3. Mel Spectrogram
        mel_spectrogram = self._generate_mel_spectrogram(y, sr)
        
        # 4. MFCC
        mfcc = self._generate_mfcc(y, sr)
        
        # 5. MFCC Dynamic Features (39 features)
        mfcc_dynamic = self._generate_mfcc_dynamic(y, sr)
        
        return {
            "waveform": waveform,
            "spectrogram": spectrogram,
            "mel_spectrogram": mel_spectrogram,
            "mfcc": mfcc,
            "mfcc_dynamic": mfcc_dynamic,
            "sample_rate": sr,
            "duration": float(len(y) / sr)
        }
    
    def _generate_waveform(self, y: np.ndarray, sr: int) -> Dict:
        """Generate waveform data"""
        # Downsample for visualization
        hop_length = max(1, len(y) // 1000)
        y_display = y[::hop_length]
        time = np.arange(len(y_display)) * hop_length / sr
        
        return {
            "time": time.tolist(),
            "amplitude": y_display.tolist()
        }
    
    def _generate_spectrogram(self, y: np.ndarray, sr: int) -> Dict:
        """Generate STFT spectrogram"""
        D = np.abs(librosa.stft(y, n_fft=512, hop_length=160))
        D_db = librosa.amplitude_to_db(D, ref=np.max)
        
        # Downsample for transmission
        if D_db.shape[1] > 500:
            step = D_db.shape[1] // 500
            D_db = D_db[:, ::step]
        
        return {
            "data": D_db.tolist(),
            "frequencies": librosa.fft_frequencies(sr=sr, n_fft=512).tolist()[:D_db.shape[0]],
            "shape": list(D_db.shape)
        }
    
    def _generate_mel_spectrogram(self, y: np.ndarray, sr: int) -> Dict:
        """Generate Mel spectrogram"""
        mel_spec = librosa.feature.melspectrogram(
            y=y,
            sr=sr,
            n_fft=512,
            hop_length=160,
            n_mels=40
        )
        mel_spec_db = librosa.power_to_db(mel_spec, ref=np.max)
        
        # Downsample for transmission
        if mel_spec_db.shape[1] > 500:
            step = mel_spec_db.shape[1] // 500
            mel_spec_db = mel_spec_db[:, ::step]
        
        return {
            "data": mel_spec_db.tolist(),
            "shape": list(mel_spec_db.shape)
        }
    
    def _generate_mfcc(self, y: np.ndarray, sr: int) -> Dict:
        """Generate MFCC visualization (13 coefficients)"""
        mfcc = librosa.feature.mfcc(
            y=y,
            sr=sr,
            n_mfcc=13,
            n_fft=512,
            hop_length=160,
            n_mels=40
        )
        
        # Downsample for transmission
        if mfcc.shape[1] > 500:
            step = mfcc.shape[1] // 500
            mfcc = mfcc[:, ::step]
        
        return {
            "data": mfcc.tolist(),
            "shape": list(mfcc.shape),
            "coefficients": 13
        }
    
    def _generate_mfcc_dynamic(self, y: np.ndarray, sr: int) -> Dict:
        """
        Generate MFCC dynamic features (39 features)
        12 MFCC + 12 Delta + 12 Delta-Delta + 1 Energy + 1 Delta Energy + 1 Delta-Delta Energy
        """
        # Extract MFCC (13 coefficients)
        mfcc = librosa.feature.mfcc(
            y=y,
            sr=sr,
            n_mfcc=13,
            n_fft=512,
            hop_length=160,
            n_mels=40
        )
        
        # Remove 0th coefficient
        mfcc = mfcc[1:, :]  # 12 coefficients
        
        # Extract energy
        energy = librosa.feature.rms(y=y, hop_length=160)
        
        # Compute deltas
        mfcc_delta = librosa.feature.delta(mfcc)
        mfcc_delta2 = librosa.feature.delta(mfcc, order=2)
        
        energy_delta = librosa.feature.delta(energy)
        energy_delta2 = librosa.feature.delta(energy, order=2)
        
        # Stack all features
        features = np.vstack([
            mfcc,           # 12
            mfcc_delta,     # 12
            mfcc_delta2,    # 12
            energy,         # 1
            energy_delta,   # 1
            energy_delta2   # 1
        ])  # Total: 39 features
        
        # Downsample for transmission
        if features.shape[1] > 500:
            step = features.shape[1] // 500
            features = features[:, ::step]
        
        # Create feature labels
        feature_labels = (
            [f"MFCC_{i+1}" for i in range(12)] +
            [f"ΔMFCC_{i+1}" for i in range(12)] +
            [f"ΔΔMFCC_{i+1}" for i in range(12)] +
            ["Energy", "ΔEnergy", "ΔΔEnergy"]
        )
        
        return {
            "data": features.tolist(),
            "shape": list(features.shape),
            "feature_labels": feature_labels,
            "total_features": 39
        }
