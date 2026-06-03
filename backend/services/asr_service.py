"""
ASR Service
Handles audio prediction using trained CNN model
"""

import os
import os.path
import numpy as np
import json
import librosa
from typing import Dict, List, Optional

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
        self.labels = []
        self.countries = [
            "Jerman", "Perancis", "Belanda", "Yunani", "Italia",
            "Spanyol", "Swedia", "Turki", "Rusia", "Inggris"
        ]
        
        # Try to load trained model with absolute path
        import os.path
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        model_path = os.path.join(base_dir, "training", "model.keras")
        labels_path = os.path.join(base_dir, "training", "labels.json")
        
        print(f"Looking for model at: {model_path}")
        print(f"Looking for labels at: {labels_path}")
        
        if TENSORFLOW_AVAILABLE and os.path.exists(model_path) and os.path.exists(labels_path):
            try:
                print("Loading model...")
                # Try loading with compile=False to avoid compatibility issues
                self.model = tf.keras.models.load_model(model_path, compile=False)
                
                # Manually compile if needed
                self.model.compile(
                    optimizer='adam',
                    loss='categorical_crossentropy',
                    metrics=['accuracy']
                )
                
                with open(labels_path, 'r') as f:
                    self.labels = json.load(f)
                print("✓ ASR Model loaded successfully")
                print(f"  Model classes: {self.labels}")
            except Exception as e:
                print(f"❌ Warning: Could not load model: {e}")
                print(f"   Trying alternative loading method...")
                
                # Try loading with safe_mode
                try:
                    import h5py
                    self.model = tf.keras.models.load_model(
                        model_path, 
                        compile=False,
                        safe_mode=False
                    )
                    self.model.compile(
                        optimizer='adam',
                        loss='categorical_crossentropy',
                        metrics=['accuracy']
                    )
                    with open(labels_path, 'r') as f:
                        self.labels = json.load(f)
                    print("✓ ASR Model loaded successfully (alternative method)")
                    print(f"  Model classes: {self.labels}")
                except Exception as e2:
                    print(f"❌ Alternative method also failed: {e2}")
                    import traceback
                    traceback.print_exc()
                    self.model = None
        else:
            print(f"❌ Model not found at: {model_path}")
            print(f"   TensorFlow available: {TENSORFLOW_AVAILABLE}")
            print(f"   Model exists: {os.path.exists(model_path)}")
            print(f"   Labels exists: {os.path.exists(labels_path)}")
            print("   Using mock predictions. Train model first using training/train.py")
    
    def is_model_loaded(self) -> bool:
        """Check if model is loaded"""
        return self.model is not None
    
    def get_countries(self) -> List[str]:
        """Get list of recognized countries"""
        return self.countries if not self.labels else self.labels
    
    def extract_mfcc_features(self, audio_path: str, target_length: int = 100) -> np.ndarray:
        """
        Extract 39 MFCC dynamic features from audio file
        
        Features:
        - 12 MFCC coefficients (excluding 0th)
        - 12 Delta MFCC
        - 12 Delta-Delta MFCC
        - 1 Energy + 1 Delta Energy + 1 Delta-Delta Energy
        
        Total: 39 features
        """
        # Load audio file
        y, sr = librosa.load(audio_path, sr=16000)
        
        # Extract MFCC (13 coefficients including 0th)
        mfcc = librosa.feature.mfcc(
            y=y,
            sr=sr,
            n_mfcc=13,
            n_fft=512,
            hop_length=160,  # 10ms at 16kHz
            n_mels=40
        )
        
        # Remove 0th coefficient (energy is handled separately)
        mfcc = mfcc[1:, :]  # Now 12 coefficients
        
        # Extract energy (RMS)
        energy = librosa.feature.rms(y=y, hop_length=160)
        
        # Compute deltas
        mfcc_delta = librosa.feature.delta(mfcc)
        mfcc_delta2 = librosa.feature.delta(mfcc, order=2)
        
        energy_delta = librosa.feature.delta(energy)
        energy_delta2 = librosa.feature.delta(energy, order=2)
        
        # Concatenate all features: (39, time_steps)
        features = np.vstack([
            mfcc,           # 12 features
            mfcc_delta,     # 12 features
            mfcc_delta2,    # 12 features
            energy,         # 1 feature
            energy_delta,   # 1 feature
            energy_delta2   # 1 feature
        ])  # Total: 39 features
        
        # Transpose to (time_steps, 39)
        features = features.T
        
        # Pad or truncate to target length
        if features.shape[0] < target_length:
            # Pad with zeros
            pad_width = target_length - features.shape[0]
            features = np.pad(features, ((0, pad_width), (0, 0)), mode='constant')
        else:
            # Truncate
            features = features[:target_length, :]
        
        return features
    
    def predict(self, audio_path: str) -> Dict:
        """
        Predict country name from audio file
        
        Args:
            audio_path: Path to WAV audio file
            
        Returns:
            Dictionary with prediction results
        """
        # Extract features
        features = self.extract_mfcc_features(audio_path)
        
        # Add batch and channel dimensions: (1, time_steps, 39, 1)
        features = np.expand_dims(features, axis=0)  # Add batch dimension
        features = np.expand_dims(features, axis=-1)  # Add channel dimension
        
        if self.model is not None:
            # Real prediction
            predictions = self.model.predict(features, verbose=0)
            predicted_idx = np.argmax(predictions[0])
            confidence = float(predictions[0][predicted_idx])
            
            # Get top 3 predictions
            top_3_indices = np.argsort(predictions[0])[-3:][::-1]
            top_predictions = [
                {
                    "label": self.labels[idx] if self.labels else self.countries[idx],
                    "score": float(predictions[0][idx])
                }
                for idx in top_3_indices
            ]
            
            predicted_label = self.labels[predicted_idx] if self.labels else self.countries[predicted_idx]
        else:
            # Mock prediction for demo
            predicted_idx = np.random.randint(0, len(self.countries))
            confidence = np.random.uniform(0.85, 0.98)
            predicted_label = self.countries[predicted_idx]
            
            # Generate mock top 3 predictions
            remaining_scores = 1.0 - confidence
            score_2 = np.random.uniform(0.01, remaining_scores - 0.01)
            score_3 = remaining_scores - score_2
            
            other_indices = [i for i in range(len(self.countries)) if i != predicted_idx]
            np.random.shuffle(other_indices)
            
            top_predictions = [
                {"label": predicted_label, "score": float(confidence)},
                {"label": self.countries[other_indices[0]], "score": float(score_2)},
                {"label": self.countries[other_indices[1]], "score": float(score_3)}
            ]
        
        return {
            "prediction": predicted_label,
            "confidence": float(confidence),
            "top_predictions": top_predictions,
            "features_extracted": True,
            "feature_dimension": features.shape
        }
