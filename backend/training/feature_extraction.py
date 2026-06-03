"""
MFCC Feature Extraction Script
Extracts 39 MFCC dynamic features from audio dataset
"""

import os
import numpy as np
import librosa
from pathlib import Path
from tqdm import tqdm
import json

# Dataset configuration
DATASET_DIR = "dataset"
OUTPUT_FEATURES = "features.npy"
OUTPUT_LABELS = "labels.npy"
OUTPUT_LABEL_MAP = "labels.json"

COUNTRIES = [
    "Jerman", "Perancis", "Belanda", "Yunani", "Italia",
    "Spanyol", "Swedia", "Turki", "Rusia", "Inggris"
]

# Feature extraction parameters
SAMPLE_RATE = 16000
N_MFCC = 13
N_FFT = 512
HOP_LENGTH = 160  # 10ms at 16kHz
N_MELS = 40
TARGET_LENGTH = 100  # Target number of time steps

def extract_mfcc_features(audio_path, target_length=TARGET_LENGTH):
    """
    Extract 39 MFCC dynamic features from audio file
    
    Features:
    - 12 MFCC coefficients (excluding 0th)
    - 12 Delta MFCC
    - 12 Delta-Delta MFCC
    - 1 Energy (RMS)
    - 1 Delta Energy
    - 1 Delta-Delta Energy
    
    Total: 39 features
    
    Returns:
        np.ndarray: Shape (target_length, 39)
    """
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
    
    # Remove 0th coefficient (energy is handled separately)
    mfcc = mfcc[1:, :]  # Now 12 coefficients
    
    # Extract energy (RMS)
    energy = librosa.feature.rms(y=y, hop_length=HOP_LENGTH)
    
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

def extract_dataset_features():
    """Extract features from all audio files in dataset"""
    print("=" * 60)
    print("EuroNation Speech AI - MFCC Feature Extraction")
    print("=" * 60)
    
    if not os.path.exists(DATASET_DIR):
        print(f"\n❌ Error: Dataset directory '{DATASET_DIR}' not found!")
        print("Please run preprocess.py first.")
        return
    
    print(f"\n🎵 Feature Configuration:")
    print(f"  Sample Rate: {SAMPLE_RATE} Hz")
    print(f"  MFCC Coefficients: {N_MFCC} (using 12, excluding 0th)")
    print(f"  FFT Size: {N_FFT}")
    print(f"  Hop Length: {HOP_LENGTH} ({HOP_LENGTH/SAMPLE_RATE*1000:.1f}ms)")
    print(f"  Mel Filters: {N_MELS}")
    print(f"  Target Time Steps: {TARGET_LENGTH}")
    print(f"  Total Features: 39 (12 MFCC + 12 Δ + 12 ΔΔ + 1 Energy + 1 ΔE + 1 ΔΔE)")
    
    all_features = []
    all_labels = []
    label_to_idx = {country: idx for idx, country in enumerate(COUNTRIES)}
    
    print(f"\n📂 Extracting features from {len(COUNTRIES)} countries...\n")
    
    # Process each country
    for country_idx, country in enumerate(COUNTRIES):
        country_path = os.path.join(DATASET_DIR, country)
        
        if not os.path.exists(country_path):
            print(f"⚠️  Warning: Directory not found: {country}")
            continue
        
        # Get all WAV files
        wav_files = sorted(list(Path(country_path).glob("*.wav")))
        
        print(f"🔊 Processing {country}: {len(wav_files)} files")
        
        # Extract features from each file
        for wav_file in tqdm(wav_files, desc=f"  Extracting {country}", ncols=80):
            try:
                features = extract_mfcc_features(str(wav_file))
                all_features.append(features)
                all_labels.append(country_idx)
            except Exception as e:
                print(f"    ❌ Error processing {wav_file.name}: {e}")
    
    # Convert to numpy arrays
    X = np.array(all_features)  # Shape: (num_samples, target_length, 39)
    y = np.array(all_labels)    # Shape: (num_samples,)
    
    # Save features and labels
    print(f"\n💾 Saving features...")
    np.save(OUTPUT_FEATURES, X)
    np.save(OUTPUT_LABELS, y)
    
    # Save label mapping
    with open(OUTPUT_LABEL_MAP, 'w') as f:
        json.dump(COUNTRIES, f, indent=2)
    
    # Print summary
    print("\n" + "=" * 60)
    print("FEATURE EXTRACTION SUMMARY")
    print("=" * 60)
    print(f"\n📊 Dataset Shape:")
    print(f"  Features (X): {X.shape}")
    print(f"  Labels (y): {y.shape}")
    print(f"  Feature dimensions: (samples, time_steps, features)")
    print(f"  Total samples: {len(X)}")
    
    print(f"\n🏷️  Label Distribution:")
    for country_idx, country in enumerate(COUNTRIES):
        count = np.sum(y == country_idx)
        print(f"  {country_idx}: {country:12} - {count:3} samples")
    
    print(f"\n📁 Output Files:")
    print(f"  ✓ {OUTPUT_FEATURES} - Feature array")
    print(f"  ✓ {OUTPUT_LABELS} - Label array")
    print(f"  ✓ {OUTPUT_LABEL_MAP} - Label mapping")
    
    print("\n✅ Feature extraction completed!")
    print("   Next step: Run train.py to train the CNN model")
    print("=" * 60)
    
    return X, y, COUNTRIES

if __name__ == "__main__":
    extract_dataset_features()
