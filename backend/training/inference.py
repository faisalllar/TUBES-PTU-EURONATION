"""
Inference Script
Test trained model on individual audio files
"""

import os
import sys
import json
import argparse
import numpy as np
import tensorflow as tf

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from utils.audio_features import TARGET_LENGTH, extract_mfcc_features

# Configuration
MODEL_FILE = "model.keras"
LABEL_MAP_FILE = "labels.json"


def predict_audio(audio_path):
    """Predict country name from audio file"""
    if not os.path.exists(MODEL_FILE):
        print(f"❌ Error: Model file '{MODEL_FILE}' not found!")
        return

    if not os.path.exists(LABEL_MAP_FILE):
        print(f"❌ Error: Label file '{LABEL_MAP_FILE}' not found!")
        return

    if not os.path.exists(audio_path):
        print(f"❌ Error: Audio file '{audio_path}' not found!")
        return

    model = tf.keras.models.load_model(MODEL_FILE, compile=False)
    with open(LABEL_MAP_FILE, 'r') as f:
        labels = json.load(f)

    features = extract_mfcc_features(audio_path, target_length=TARGET_LENGTH)
    features = np.expand_dims(features, axis=0)
    features = np.expand_dims(features, axis=-1)

    predictions = model.predict(features, verbose=0)
    predicted_idx = int(np.argmax(predictions[0]))
    confidence = float(predictions[0][predicted_idx])
    predicted_label = labels[predicted_idx]
    top_3_indices = np.argsort(predictions[0])[-3:][::-1]

    print(f"\n🎯 Predicted Country: {predicted_label} ({confidence:.2%})")
    for i, idx in enumerate(top_3_indices, 1):
        print(f"  {i}. {labels[idx]:<12} : {predictions[0][idx]:.2%}")

    return {
        "prediction": predicted_label,
        "confidence": confidence,
        "top_3": [
            {"label": labels[idx], "score": float(predictions[0][idx])}
            for idx in top_3_indices
        ],
    }


def main():
    parser = argparse.ArgumentParser(description='Predict country name from audio file')
    parser.add_argument('--audio', type=str, required=True, help='Path to audio file (WAV format)')
    args = parser.parse_args()
    predict_audio(args.audio)


if __name__ == "__main__":
    main()
