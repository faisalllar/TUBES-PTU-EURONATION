"""
Shared Audio Preprocessing & MFCC Feature Extraction Utilities
Used identically across training, evaluation, inference, and the FastAPI ASR service.
"""

import numpy as np
import librosa
from typing import Tuple

# Feature extraction configuration
SAMPLE_RATE = 16000
N_MFCC = 13
N_FFT = 512
HOP_LENGTH = 160      # 10ms per frame at 16kHz
N_MELS = 40
TARGET_LENGTH = 180   # 1.80 seconds (captures >95% of trimmed utterances completely)
TRIM_TOP_DB = 25
TRIM_PAD_MS = 80      # 80ms context around detected speech onset/offset
MIN_ACTIVE_PEAK = 0.002


def preprocess_audio_array(
    y: np.ndarray,
    sr: int = SAMPLE_RATE,
    trim_silence: bool = True,
    top_db: int = TRIM_TOP_DB,
    pad_ms: int = TRIM_PAD_MS,
) -> Tuple[np.ndarray, bool]:
    """
    Normalize DC offset, trim leading/trailing silence with contextual margin,
    and peak-normalize waveform amplitude.

    Returns:
        (processed_audio, is_speech_present)
    """
    y = np.asarray(y, dtype=np.float32).flatten()
    if len(y) == 0:
        return np.zeros(int(0.5 * sr), dtype=np.float32), False

    # Remove DC offset
    y = y - np.mean(y)

    raw_peak = float(np.max(np.abs(y)))
    if raw_peak < MIN_ACTIVE_PEAK:
        return y, False

    if trim_silence:
        _, idx = librosa.effects.trim(
            y, top_db=top_db, frame_length=N_FFT, hop_length=HOP_LENGTH
        )
        pad_samples = int(sr * pad_ms / 1000)
        start = max(0, int(idx[0]) - pad_samples)
        end = min(len(y), int(idx[1]) + pad_samples)
        y_trimmed = y[start:end]

        # Only accept trim if at least 200ms with active signal remains
        if len(y_trimmed) >= int(0.2 * sr) and float(np.max(np.abs(y_trimmed))) >= MIN_ACTIVE_PEAK:
            y = y_trimmed

    # Ensure minimum length so delta filters (width=9) always have enough frames
    min_samples = int(0.25 * sr)
    if len(y) < min_samples:
        y = np.pad(y, (0, min_samples - len(y)), mode='constant')

    # Peak normalization makes quiet and loud microphones consistent
    peak = float(np.max(np.abs(y)))
    y = y / (peak + 1e-8)

    return y.astype(np.float32), True


def extract_mfcc_from_array(
    y: np.ndarray,
    sr: int = SAMPLE_RATE,
    target_length: int = TARGET_LENGTH,
    preprocess: bool = True,
) -> np.ndarray:
    """
    Extract 39 dynamic MFCC features with per-utterance CMVN normalization.

    Features (39 total):
    - 12 MFCC coefficients (excluding 0th)
    - 12 Delta MFCC
    - 12 Delta-Delta MFCC
    - 1 Energy (RMS) + 1 Delta Energy + 1 Delta-Delta Energy

    Returns:
        np.ndarray of shape (target_length, 39)
    """
    if preprocess:
        y, has_speech = preprocess_audio_array(y, sr=sr)
        if not has_speech:
            return np.zeros((target_length, 39), dtype=np.float32)
    else:
        y = np.asarray(y, dtype=np.float32).flatten()
        if len(y) < int(0.25 * sr):
            y = np.pad(y, (0, int(0.25 * sr) - len(y)), mode='constant')

    # Extract MFCC (13 coefficients including 0th)
    mfcc = librosa.feature.mfcc(
        y=y,
        sr=sr,
        n_mfcc=N_MFCC,
        n_fft=N_FFT,
        hop_length=HOP_LENGTH,
        n_mels=N_MELS,
    )
    mfcc = mfcc[1:, :]  # Drop 0th (energy handled explicitly via RMS)

    # Extract RMS energy
    energy = librosa.feature.rms(y=y, frame_length=N_FFT, hop_length=HOP_LENGTH)

    # Compute 1st and 2nd order derivatives (safe width for short clips)
    delta_width = min(9, mfcc.shape[1])
    if delta_width % 2 == 0:
        delta_width = max(3, delta_width - 1)

    mfcc_delta = librosa.feature.delta(mfcc, width=delta_width)
    mfcc_delta2 = librosa.feature.delta(mfcc, order=2, width=delta_width)
    energy_delta = librosa.feature.delta(energy, width=delta_width)
    energy_delta2 = librosa.feature.delta(energy, order=2, width=delta_width)

    # Concatenate to (39, time_steps) and transpose to (time_steps, 39)
    features = np.vstack([
        mfcc,
        mfcc_delta,
        mfcc_delta2,
        energy,
        energy_delta,
        energy_delta2,
    ]).T

    # Per-utterance CMVN across active frames BEFORE zero-padding
    # Cancels microphone EQ differences & keeps all 39 channels on comparable scale
    mean = np.mean(features, axis=0, keepdims=True)
    std = np.std(features, axis=0, keepdims=True) + 1e-6
    features = (features - mean) / std

    # Pad or truncate to fixed target_length
    if features.shape[0] < target_length:
        pad_width = target_length - features.shape[0]
        features = np.pad(features, ((0, pad_width), (0, 0)), mode='constant')
    else:
        features = features[:target_length, :]

    return features.astype(np.float32)


def extract_mfcc_features(
    audio_path: str,
    target_length: int = TARGET_LENGTH,
) -> np.ndarray:
    """Load audio file at 16kHz mono and extract (target_length, 39) features."""
    y, sr = librosa.load(audio_path, sr=SAMPLE_RATE, mono=True)
    return extract_mfcc_from_array(y, sr=sr, target_length=target_length)
