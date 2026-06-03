"""
Inference Script
Test trained model on individual audio files
"""

import os
import sys
import numpy as np
import json
import librosa
import argparse
import tensorflow as tf

# Configuration
MODEL_FILE = "model.keras"
LABEL_MAP_FILE = "labels.json"

# Feature extraction parameters
SAMPLE_RATE = 16000
N_MFCC = 13
N_FFT = 512
HOP_LENGTH = 160
N_MELS = 40
TARGET_LENGTH = 100

def extract_mfcc_features(audio_path, target_length=TARGET_LENGTH):
    """Extract 39 MFCC dynamic features from audio file"""
    # Load audio
    y, sr = librosa.load(audio_path, sr=SAMPLE_RATE)
    
    # Extract MFCC (13 coefficients including 0th)
    mfcc = librosa.feature.mfcc(
        y=y,
        sr=sr,
        n_mfcc=N_MFCC,
        n_fft=N_FFT,
        hop_length=HOP_LENGTH,
        n_mels=N_MELS
    )
    
    # Remove 0th coefficient
    mfcc = mfcc[1:, :]  # 12 coefficients
    
    # Extract energy
    energy = librosa.feature.rms(y=y, hop_length=HOP_LENGTH)
    
    # Compute deltas
    mfcc_delta = librosa.feature.delta(mfcc)
    mfcc_delta2 = librosa.feature.delta(mfcc, order=2)
    
    energy_delta = librosa.feature.delta(energy)
    energy_delta2 = librosa.feature.delta(energy, order=2)
    
    # Concatenate all features
    features = np.vstack([
        mfcc,
        mfcc_delta,
        mfcc_delta2,
        energy,
        energy_delta,
        energy_delta2
    ])
    
    # Transpose
    features = features.T
    
    # Pad or truncate
    if features.shape[0] < target_length:
        pad_width = target_length - features.shape[0]
        features = np.pad(features, ((0, pad_width), (0, 0)), mode='constant')
    else:
        features = features[:target_length, :]
    
    return features

def predict_audio(audio_path):
    """Predict country name from audio file"""
    
    # Check if files exist
    if not os.path.exists(MODEL_FILE):
        print(f"❌ Error: Model file '{MODEL_FILE}' not found!")
        print("Please train the model first using train.py")
        return
    
    if not os.path.exists(LABEL_MAP_FILE):
        print(f"❌ Error: Label file '{LABEL_MAP_FILE}' not found!")
        return
    
    if not os.path.exists(audio_path):
        print(f"❌ Error: Audio file '{audio_path}' not found!")
        return
    
    # Load model and labels
    print("📂 Loading model...")
    model = tf.keras.models.load_model(MODEL_FILE)
    
    with open(LABEL_MAP_FILE, 'r') as f:
        labels = json.load(f)
    
    print(f"✓ Model loaded: {len(labels)} classes")
    
    # Extract features
    print(f"\n🎵 Processing audio: {audio_path}")
    features = extract_mfcc_features(audio_path)
    print(f"✓ Features extracted: {features.shape}")
    
    # Add batch and channel dimensions
    features = np.expand_dims(features, axis=0)
    features = np.expand_dims(features, axis=-1)
    
    # Predict
    print("\n🔮 Making prediction...")
    predictions = model.predict(features, verbose=0)
    
    # Get results
    predicted_idx = np.argmax(predictions[0])
    confidence = predictions[0][predicted_idx]
    predicted_label = labels[predicted_idx]
    
    # Get top 3 predictions
    top_3_indices = np.argsort(predictions[0])[-3:][::-1]
    
    # Print results
    print("\n" + "=" * 50)
    print("PREDICTION RESULTS")
    print("=" * 50)
    print(f"\n🎯 Predicted Country: {predicted_label}")
    print(f"📊 Confidence: {confidence:.2%}")
    print(f"\n📋 Top 3 Predictions:")
    for i, idx in enumerate(top_3_indices, 1):
        print(f"  {i}. {labels[idx]:<12} : {predictions[0][idx]:.2%}")
    print("=" * 50)
    
    return {
        "prediction": predicted_label,
        "confidence": float(confidence),
        "top_3": [
            {"label": labels[idx], "score": float(predictions[0][idx])}
            for idx in top_3_indices
        ]
    }

def main():
    parser = argparse.ArgumentParser(
        description='Predict country name from audio file'
    )
    parser.add_argument(
        '--audio',
        type=str,
        required=True,
        help='Path to audio file (WAV format)'
    )
    
    args = parser.parse_args()
    predict_audio(args.audio)

if __name__ == "__main__":
    main()
