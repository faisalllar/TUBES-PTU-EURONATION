"""
MFCC Feature Extraction Script
Extracts 39 CMVN-normalized MFCC dynamic features from trimmed audio dataset
"""

import os
import sys
import json
import numpy as np
from pathlib import Path
from tqdm import tqdm

# Allow running from backend/training/ or backend/
BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from utils.audio_features import (
    SAMPLE_RATE,
    N_MFCC,
    N_FFT,
    HOP_LENGTH,
    N_MELS,
    TARGET_LENGTH,
    extract_mfcc_features,
)

# Dataset configuration
DATASET_DIR = "dataset"
OUTPUT_FEATURES = "features.npy"
OUTPUT_LABELS = "labels.npy"
OUTPUT_PATHS = "file_paths.json"
OUTPUT_LABEL_MAP = "labels.json"

COUNTRIES = [
    "Jerman", "Perancis", "Belanda", "Yunani", "Italia",
    "Spanyol", "Swedia", "Turki", "Rusia", "Inggris"
]


def extract_dataset_features():
    """Extract features from all audio files in dataset"""
    print("=" * 60)
    print("EuroNation Speech AI - MFCC Feature Extraction (Trim + CMVN)")
    print("=" * 60)

    if not os.path.exists(DATASET_DIR):
        print(f"\n❌ Error: Dataset directory '{DATASET_DIR}' not found!")
        print("Please run preprocess.py first.")
        return

    print(f"\n🎵 Feature Configuration:")
    print(f"  Sample Rate: {SAMPLE_RATE} Hz")
    print(f"  MFCC Coefficients: {N_MFCC} (using 12, excluding 0th)")
    print(f"  FFT Size: {N_FFT}, Hop Length: {HOP_LENGTH} ({HOP_LENGTH/SAMPLE_RATE*1000:.1f}ms)")
    print(f"  Mel Filters: {N_MELS}")
    print(f"  Target Time Steps: {TARGET_LENGTH} ({TARGET_LENGTH * HOP_LENGTH / SAMPLE_RATE:.2f}s)")
    print(f"  Normalization: Silence trim (top_db=25) + Peak Norm + Utterance CMVN")
    print(f"  Total Features: 39 (12 MFCC + 12 Δ + 12 ΔΔ + 1 Energy + 1 ΔE + 1 ΔΔE)")

    all_features = []
    all_labels = []
    all_paths = []

    print(f"\n📂 Extracting features from {len(COUNTRIES)} countries...\n")

    for country_idx, country in enumerate(COUNTRIES):
        country_path = os.path.join(DATASET_DIR, country)

        if not os.path.exists(country_path):
            print(f"⚠️  Warning: Directory not found: {country}")
            continue

        wav_files = sorted(list(Path(country_path).glob("*.wav")))
        print(f"🔊 Processing {country}: {len(wav_files)} files")

        for wav_file in tqdm(wav_files, desc=f"  Extracting {country}", ncols=80):
            try:
                features = extract_mfcc_features(str(wav_file), target_length=TARGET_LENGTH)
                all_features.append(features)
                all_labels.append(country_idx)
                all_paths.append(str(wav_file))
            except Exception as e:
                print(f"    ❌ Error processing {wav_file.name}: {e}")

    X = np.array(all_features, dtype=np.float32)
    y = np.array(all_labels, dtype=np.int64)

    print(f"\n💾 Saving features...")
    np.save(OUTPUT_FEATURES, X)
    np.save(OUTPUT_LABELS, y)

    with open(OUTPUT_PATHS, 'w') as f:
        json.dump(all_paths, f, indent=2)

    with open(OUTPUT_LABEL_MAP, 'w') as f:
        json.dump(COUNTRIES, f, indent=2)

    print("\n" + "=" * 60)
    print("FEATURE EXTRACTION SUMMARY")
    print("=" * 60)
    print(f"  Features (X): {X.shape}")
    print(f"  Labels (y):   {y.shape}")
    print(f"  Total samples: {len(X)}")
    print("=" * 60)

    return X, y, COUNTRIES


if __name__ == "__main__":
    extract_dataset_features()
