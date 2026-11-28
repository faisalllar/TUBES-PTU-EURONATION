"""
ASR Service
Handles audio prediction using trained CNN model and shared MFCC preprocessing.
"""

import os
import json
import subprocess
from typing import Dict, List
import numpy as np
import librosa

from utils.audio_features import (
    SAMPLE_RATE,
    TARGET_LENGTH,
    preprocess_audio_array,
    extract_mfcc_from_array,
)

# Conditionally import TensorFlow
try:
    import tensorflow as tf
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False
    print("Warning: TensorFlow not installed. ASR service will use mock predictions.")


class ASRService:
    """Automatic Speech Recognition Service"""

    def __init__(self):
        self.model = None
        self.labels: List[str] = []
        self.target_length = TARGET_LENGTH
        self.countries = [
            "Jerman", "Perancis", "Belanda", "Yunani", "Italia",
            "Spanyol", "Swedia", "Turki", "Rusia", "Inggris"
        ]

        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        model_path = os.path.join(base_dir, "training", "model.keras")
        labels_path = os.path.join(base_dir, "training", "labels.json")

        print(f"Looking for model at: {model_path}")
        print(f"Looking for labels at: {labels_path}")

        if TENSORFLOW_AVAILABLE and os.path.exists(model_path) and os.path.exists(labels_path):
            try:
                print("Loading model...")
                self.model = tf.keras.models.load_model(model_path, compile=False)
                self.model.compile(
                    optimizer='adam',
                    loss='categorical_crossentropy',
                    metrics=['accuracy']
                )
                with open(labels_path, 'r') as f:
                    self.labels = json.load(f)

                # Adapt target_length to match loaded model's expected input time steps
                if self.model.input_shape and len(self.model.input_shape) >= 2 and self.model.input_shape[1]:
                    self.target_length = int(self.model.input_shape[1])

                print("✓ ASR Model loaded successfully")
                print(f"  Model classes: {self.labels}")
                print(f"  Expected time steps: {self.target_length}")
            except Exception as e:
                print(f"❌ Warning: Could not load model: {e}")
                try:
                    self.model = tf.keras.models.load_model(
                        model_path, compile=False, safe_mode=False
                    )
                    self.model.compile(
                        optimizer='adam',
                        loss='categorical_crossentropy',
                        metrics=['accuracy']
                    )
                    with open(labels_path, 'r') as f:
                        self.labels = json.load(f)
                    if self.model.input_shape and len(self.model.input_shape) >= 2 and self.model.input_shape[1]:
                        self.target_length = int(self.model.input_shape[1])
                    print("✓ ASR Model loaded successfully (alternative method)")
                except Exception as e2:
                    print(f"❌ Alternative method also failed: {e2}")
                    self.model = None
        else:
            print(f"❌ Model not found at: {model_path}")
            print("   Using mock predictions. Train model first using training/train.py")

    def _convert_webm_to_wav(self, webm_path: str) -> str:
        """Convert WebM audio to 16kHz mono WAV format."""
        from pydub import AudioSegment

        wav_path = webm_path.replace('.webm', '_converted.wav')

        try:
            audio = AudioSegment.from_file(webm_path, format="webm")
            audio = audio.set_frame_rate(SAMPLE_RATE).set_channels(1)
            audio.export(wav_path, format="wav")
            print(f"✓ Converted WebM to WAV: {wav_path}")
            return wav_path
        except Exception as e:
            print(f"❌ Error converting WebM to WAV via pydub: {e}")
            try:
                subprocess.run([
                    'ffmpeg', '-i', webm_path,
                    '-ar', str(SAMPLE_RATE),
                    '-ac', '1',
                    '-y',
                    wav_path
                ], check=True, capture_output=True)
                print(f"✓ Converted WebM to WAV using ffmpeg: {wav_path}")
                return wav_path
            except Exception as e2:
                print(f"❌ FFmpeg conversion also failed: {e2}")
                raise Exception(f"Cannot convert WebM to WAV. Install ffmpeg: {e}")

    def is_model_loaded(self) -> bool:
        """Check if model is loaded"""
        return self.model is not None

    def get_countries(self) -> List[str]:
        """Get list of recognized countries"""
        return self.countries if not self.labels else self.labels

    def extract_mfcc_features(self, audio_path: str, target_length: int = None) -> tuple:
        """
        Load audio, trim leading/trailing silence, normalize, and extract
        39 CMVN-normalized MFCC dynamic features.

        Returns:
            (features_array, speech_detected_bool)
        """
        if target_length is None:
            target_length = self.target_length

        converted_wav = None
        if audio_path.endswith('.webm'):
            converted_wav = self._convert_webm_to_wav(audio_path)
            audio_path = converted_wav

        try:
            y, sr = librosa.load(audio_path, sr=SAMPLE_RATE, mono=True)
        finally:
            if converted_wav and os.path.exists(converted_wav):
                try:
                    os.remove(converted_wav)
                except OSError:
                    pass

        y_proc, has_speech = preprocess_audio_array(y, sr=sr, trim_silence=True)
        if not has_speech:
            return np.zeros((target_length, 39), dtype=np.float32), False

        features = extract_mfcc_from_array(
            y_proc, sr=sr, target_length=target_length, preprocess=False
        )
        return features, True

    def predict(self, audio_path: str) -> Dict:
        """
        Predict country name from audio file.
        """
        features, speech_detected = self.extract_mfcc_features(audio_path)

        features_batch = np.expand_dims(features, axis=0)
        features_batch = np.expand_dims(features_batch, axis=-1)

        if self.model is not None:
            if not speech_detected:
                classes = self.get_countries()
                return {
                    "prediction": "Tidak Terdeteksi",
                    "confidence": 0.0,
                    "top_predictions": [
                        {"label": c, "score": 0.0} for c in classes[:3]
                    ],
                    "features_extracted": False,
                    "speech_detected": False,
                    "feature_dimension": list(features_batch.shape),
                }

            predictions = self.model.predict(features_batch, verbose=0)
            predicted_idx = int(np.argmax(predictions[0]))
            confidence = float(predictions[0][predicted_idx])

            top_3_indices = np.argsort(predictions[0])[-3:][::-1]
            classes = self.get_countries()
            top_predictions = [
                {"label": classes[int(idx)], "score": float(predictions[0][int(idx)])}
                for idx in top_3_indices
            ]
            predicted_label = classes[predicted_idx]
        else:
            predicted_idx = int(np.random.randint(0, len(self.countries)))
            confidence = float(np.random.uniform(0.85, 0.98))
            predicted_label = self.countries[predicted_idx]

            remaining_scores = 1.0 - confidence
            score_2 = float(np.random.uniform(0.01, remaining_scores - 0.01))
            score_3 = float(remaining_scores - score_2)

            other_indices = [i for i in range(len(self.countries)) if i != predicted_idx]
            np.random.shuffle(other_indices)

            top_predictions = [
                {"label": predicted_label, "score": confidence},
                {"label": self.countries[other_indices[0]], "score": score_2},
                {"label": self.countries[other_indices[1]], "score": score_3}
            ]

        return {
            "prediction": predicted_label,
            "confidence": float(confidence),
            "top_predictions": top_predictions,
            "features_extracted": True,
            "speech_detected": speech_detected,
            "feature_dimension": list(features_batch.shape),
        }
