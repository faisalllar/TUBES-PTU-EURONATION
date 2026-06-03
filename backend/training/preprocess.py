"""
Audio Preprocessing Script
Validates and preprocesses audio files from the dataset
"""

import os
import librosa
import soundfile as sf
import numpy as np
from pathlib import Path
from tqdm import tqdm

# Dataset configuration
DATASET_DIR = "dataset"
COUNTRIES = [
    "Jerman", "Perancis", "Belanda", "Yunani", "Italia",
    "Spanyol", "Swedia", "Turki", "Rusia", "Inggris"
]
TARGET_SR = 16000
TARGET_CHANNELS = 1

def validate_audio(file_path):
    """Validate audio file format and properties"""
    try:
        y, sr = librosa.load(file_path, sr=None)
        duration = len(y) / sr
        
        return {
            "valid": True,
            "sample_rate": sr,
            "duration": duration,
            "samples": len(y),
            "channels": 1 if y.ndim == 1 else y.shape[0]
        }
    except Exception as e:
        return {
            "valid": False,
            "error": str(e)
        }

def preprocess_dataset():
    """Preprocess all audio files in the dataset"""
    print("=" * 60)
    print("EuroNation Speech AI - Audio Preprocessing")
    print("=" * 60)
    
    if not os.path.exists(DATASET_DIR):
        print(f"\n❌ Error: Dataset directory '{DATASET_DIR}' not found!")
        print("\nPlease create the dataset structure:")
        print(f"{DATASET_DIR}/")
        for country in COUNTRIES:
            print(f"  ├── {country}/")
        print("\nEach folder should contain 100 WAV files (16kHz, mono)")
        return
    
    stats = {
        "total_files": 0,
        "valid_files": 0,
        "invalid_files": 0,
        "by_country": {},
        "sample_rates": {},
        "durations": []
    }
    
    print(f"\n📂 Scanning dataset directory: {DATASET_DIR}")
    print(f"🎯 Expected countries: {len(COUNTRIES)}")
    print(f"🎤 Expected samples per country: 100")
    print(f"📊 Expected total samples: 1000\n")
    
    # Process each country
    for country in COUNTRIES:
        country_path = os.path.join(DATASET_DIR, country)
        
        if not os.path.exists(country_path):
            print(f"⚠️  Warning: Directory not found: {country}")
            stats["by_country"][country] = 0
            continue
        
        # Get all WAV files
        wav_files = list(Path(country_path).glob("*.wav"))
        country_count = len(wav_files)
        stats["by_country"][country] = country_count
        
        print(f"🔍 Processing {country}: {country_count} files")
        
        # Validate each file
        for wav_file in tqdm(wav_files, desc=f"  Validating {country}", ncols=80):
            stats["total_files"] += 1
            
            result = validate_audio(str(wav_file))
            
            if result["valid"]:
                stats["valid_files"] += 1
                stats["durations"].append(result["duration"])
                
                # Track sample rates
                sr = result["sample_rate"]
                if sr not in stats["sample_rates"]:
                    stats["sample_rates"][sr] = 0
                stats["sample_rates"][sr] += 1
            else:
                stats["invalid_files"] += 1
                print(f"    ❌ Invalid: {wav_file.name} - {result['error']}")
    
    # Print summary
    print("\n" + "=" * 60)
    print("PREPROCESSING SUMMARY")
    print("=" * 60)
    print(f"\n📊 Dataset Statistics:")
    print(f"  Total files found: {stats['total_files']}")
    print(f"  Valid files: {stats['valid_files']}")
    print(f"  Invalid files: {stats['invalid_files']}")
    
    print(f"\n🎯 Samples by Country:")
    for country, count in stats["by_country"].items():
        status = "✓" if count == 100 else "⚠️"
        print(f"  {status} {country:12} : {count:3} samples")
    
    print(f"\n🎵 Sample Rates:")
    for sr, count in stats["sample_rates"].items():
        status = "✓" if sr == TARGET_SR else "⚠️"
        print(f"  {status} {sr:6} Hz : {count:3} files")
    
    if stats["durations"]:
        print(f"\n⏱️  Audio Durations:")
        print(f"  Min: {min(stats['durations']):.2f}s")
        print(f"  Max: {max(stats['durations']):.2f}s")
        print(f"  Mean: {np.mean(stats['durations']):.2f}s")
        print(f"  Median: {np.median(stats['durations']):.2f}s")
    
    print("\n" + "=" * 60)
    
    if stats["valid_files"] == 1000:
        print("✅ Dataset is ready for feature extraction!")
    else:
        print("⚠️  Dataset is incomplete. Expected 1000 samples.")
    
    print("=" * 60)
    
    return stats

if __name__ == "__main__":
    preprocess_dataset()
