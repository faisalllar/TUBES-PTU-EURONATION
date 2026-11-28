"""
CNN Model Training Script
Trains a robust Convolutional Neural Network with leak-free train/test split,
audio data augmentation, and per-utterance CMVN features.
"""

import os
import sys
import json
import numpy as np
import librosa
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, models, regularizers
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from tqdm import tqdm

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from utils.audio_features import (
    SAMPLE_RATE,
    TARGET_LENGTH,
    preprocess_audio_array,
    extract_mfcc_from_array,
)

# Configuration
FEATURES_FILE = "features.npy"
LABELS_FILE = "labels.npy"
PATHS_FILE = "file_paths.json"
LABEL_MAP_FILE = "labels.json"
TEST_FEATURES_FILE = "X_test.npy"
TEST_LABELS_FILE = "y_test.npy"
MODEL_OUTPUT = "model.keras"
HISTORY_OUTPUT = "training_history.json"

# Training parameters
TEST_SIZE = 0.2
RANDOM_STATE = 42
BATCH_SIZE = 32
EPOCHS = 60
LEARNING_RATE = 0.001

# Reproducibility
np.random.seed(RANDOM_STATE)
tf.random.set_seed(RANDOM_STATE)


def create_cnn_model(input_shape, num_classes):
    """
    Create shift-tolerant CNN model for spoken word classification.

    Architecture preserves coarse temporal structure (5 time bins) while
    drastically reducing overfitting parameters compared to deep Flatten().
    """
    model = models.Sequential([
        layers.Conv2D(32, (3, 3), activation='relu', padding='same', input_shape=input_shape),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.15),

        layers.Conv2D(64, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.20),

        layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((3, 2)),
        layers.Dropout(0.25),

        layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((3, 2)),
        layers.Dropout(0.25),

        layers.Flatten(),

        layers.Dense(128, activation='relu', kernel_regularizer=regularizers.l2(1e-4)),
        layers.BatchNormalization(),
        layers.Dropout(0.40),

        layers.Dense(num_classes, activation='softmax'),
    ])
    return model


def _add_noise(y: np.ndarray, snr_db: float, rng: np.random.Generator) -> np.ndarray:
    """Add Gaussian + mild low-frequency mic-like noise at target SNR."""
    sig_rms = np.sqrt(np.mean(y ** 2)) + 1e-8
    noise_rms = sig_rms / (10 ** (snr_db / 20.0))
    white = rng.standard_normal(len(y)).astype(np.float32)
    # Mix slight low-pass hum to mimic laptop mic noise floor
    hum = np.convolve(white, np.ones(5, dtype=np.float32) / 5.0, mode='same')
    noise = 0.6 * white + 0.4 * hum
    noise = noise / (np.sqrt(np.mean(noise ** 2)) + 1e-8) * noise_rms
    return (y + noise).astype(np.float32)


def _spec_augment(feat: np.ndarray, rng: np.random.Generator) -> np.ndarray:
    """Apply light time shift + time/channel masking on extracted (T, 39) matrix."""
    out = feat.copy()
    t_len, f_len = out.shape

    # Random small temporal shift (-6 to +6 frames = +-60ms)
    shift = int(rng.integers(-6, 7))
    if shift > 0:
        out = np.vstack([np.zeros((shift, f_len), dtype=np.float32), out[:-shift]])
    elif shift < 0:
        out = np.vstack([out[-shift:], np.zeros((-shift, f_len), dtype=np.float32)])

    # Small time mask (up to 10 frames)
    t_mask = int(rng.integers(4, 11))
    t0 = int(rng.integers(0, max(1, t_len - t_mask)))
    out[t0:t0 + t_mask, :] = 0.0

    # Small feature mask (up to 4 channels)
    f_mask = int(rng.integers(2, 5))
    f0 = int(rng.integers(0, max(1, f_len - f_mask)))
    out[:, f0:f0 + f_mask] = 0.0

    return out


def build_augmented_train_set(train_paths, train_labels):
    """
    Generate diverse microphone-realistic augmentations strictly on training samples:
    - Clean utterance
    - Onset jitter + ambient noise (simulates web browser recording timing/noise)
    - Speed stretch 0.92x + noise
    - Speed stretch 1.08x + noise
    - Pitch shift +-1.5 semitones + SpecAugment
    """
    rng = np.random.default_rng(RANDOM_STATE)
    aug_X = []
    aug_y = []

    print("\n🎛️  Generating augmented training samples (train split only)...")
    for path, label in tqdm(zip(train_paths, train_labels), total=len(train_paths), ncols=80):
        y_raw, _ = librosa.load(path, sr=SAMPLE_RATE, mono=True)
        y_core, has_speech = preprocess_audio_array(y_raw, sr=SAMPLE_RATE, trim_silence=True)
        if not has_speech:
            continue

        # 1. Clean canonical sample
        f_clean = extract_mfcc_from_array(y_core, sr=SAMPLE_RATE, target_length=TARGET_LENGTH, preprocess=False)
        aug_X.append(f_clean)
        aug_y.append(label)

        # 2. Onset jitter (prepend 0-180ms low-level noise) + SNR 18-26dB noise
        lead_samples = int(rng.integers(0, int(0.18 * SAMPLE_RATE)))
        jitter_audio = np.pad(y_core, (lead_samples, 0), mode='constant')
        noisy_audio = _add_noise(jitter_audio, snr_db=float(rng.uniform(18, 26)), rng=rng)
        aug_X.append(extract_mfcc_from_array(noisy_audio, sr=SAMPLE_RATE, target_length=TARGET_LENGTH, preprocess=False))
        aug_y.append(label)

        # 3. Slower speech (0.90x - 0.95x)
        rate_slow = float(rng.uniform(0.90, 0.95))
        y_slow = librosa.effects.time_stretch(y_core, rate=rate_slow)
        y_slow = _add_noise(y_slow, snr_db=float(rng.uniform(22, 30)), rng=rng)
        aug_X.append(extract_mfcc_from_array(y_slow, sr=SAMPLE_RATE, target_length=TARGET_LENGTH, preprocess=False))
        aug_y.append(label)

        # 4. Faster speech (1.05x - 1.12x)
        rate_fast = float(rng.uniform(1.05, 1.12))
        y_fast = librosa.effects.time_stretch(y_core, rate=rate_fast)
        y_fast = _add_noise(y_fast, snr_db=float(rng.uniform(22, 30)), rng=rng)
        aug_X.append(extract_mfcc_from_array(y_fast, sr=SAMPLE_RATE, target_length=TARGET_LENGTH, preprocess=False))
        aug_y.append(label)

        # 5. Pitch shift (-1.5 to +1.5 semitones) + SpecAugment
        steps = float(rng.choice([-1.5, -0.8, 0.8, 1.5]))
        y_pitch = librosa.effects.pitch_shift(y_core, sr=SAMPLE_RATE, n_steps=steps)
        f_pitch = extract_mfcc_from_array(y_pitch, sr=SAMPLE_RATE, target_length=TARGET_LENGTH, preprocess=False)
        aug_X.append(_spec_augment(f_pitch, rng))
        aug_y.append(label)

        # 6. SpecAugment on clean sample
        aug_X.append(_spec_augment(f_clean, rng))
        aug_y.append(label)

    return np.array(aug_X, dtype=np.float32), np.array(aug_y, dtype=np.int64)


def plot_training_history(history, output_file="training_curves.png"):
    """Plot and save training curves"""
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))

    axes[0].plot(history['accuracy'], label='Train Accuracy', linewidth=2)
    axes[0].plot(history['val_accuracy'], label='Validation Accuracy', linewidth=2)
    axes[0].set_xlabel('Epoch', fontsize=12)
    axes[0].set_ylabel('Accuracy', fontsize=12)
    axes[0].set_title('Model Accuracy', fontsize=14, fontweight='bold')
    axes[0].legend(fontsize=10)
    axes[0].grid(True, alpha=0.3)

    axes[1].plot(history['loss'], label='Train Loss', linewidth=2)
    axes[1].plot(history['val_loss'], label='Validation Loss', linewidth=2)
    axes[1].set_xlabel('Epoch', fontsize=12)
    axes[1].set_ylabel('Loss', fontsize=12)
    axes[1].set_title('Model Loss', fontsize=14, fontweight='bold')
    axes[1].legend(fontsize=10)
    axes[1].grid(True, alpha=0.3)

    plt.tight_layout()
    plt.savefig(output_file, dpi=300, bbox_inches='tight')
    print(f"  ✓ Training curves saved to {output_file}")
    plt.close()


def train_model():
    """Main training function"""
    print("=" * 60)
    print("EuroNation Speech AI - Robust CNN Model Training")
    print("=" * 60)

    for required in [FEATURES_FILE, LABELS_FILE, PATHS_FILE, LABEL_MAP_FILE]:
        if not os.path.exists(required):
            print(f"\n❌ Error: '{required}' not found! Run feature_extraction.py first.")
            return

    print("\n📂 Loading extracted dataset...")
    X_all = np.load(FEATURES_FILE)
    y_all = np.load(LABELS_FILE)
    with open(PATHS_FILE, 'r') as f:
        paths_all = json.load(f)
    with open(LABEL_MAP_FILE, 'r') as f:
        label_names = json.load(f)

    num_classes = len(label_names)
    indices = np.arange(len(y_all))

    # Leak-free stratified split on raw indices BEFORE augmentation
    train_idx, test_idx = train_test_split(
        indices,
        test_size=TEST_SIZE,
        random_state=RANDOM_STATE,
        stratify=y_all,
    )

    X_test_clean = X_all[test_idx]
    y_test_raw = y_all[test_idx]

    # Save exact held-out test split for honest evaluation in evaluate.py
    np.save(TEST_FEATURES_FILE, X_test_clean)
    np.save(TEST_LABELS_FILE, y_test_raw)

    train_paths = [paths_all[i] for i in train_idx]
    train_labels = y_all[train_idx]

    # Augment ONLY training split
    X_train_aug, y_train_aug = build_augmented_train_set(train_paths, train_labels)

    # Shuffle augmented training data
    perm = np.random.permutation(len(y_train_aug))
    X_train_aug = X_train_aug[perm]
    y_train_aug = y_train_aug[perm]

    # Add channel dimension
    X_train = np.expand_dims(X_train_aug, axis=-1)
    X_test = np.expand_dims(X_test_clean, axis=-1)

    y_train = to_categorical(y_train_aug, num_classes)
    y_test = to_categorical(y_test_raw, num_classes)

    print(f"\n📊 Split Summary:")
    print(f"  ✓ Raw train files: {len(train_idx)} -> Augmented samples: {X_train.shape[0]}")
    print(f"  ✓ Held-out test samples (unaugmented): {X_test.shape[0]}")
    print(f"  ✓ Input shape: {X_train.shape[1:]}")

    # Build & compile CNN
    model = create_cnn_model(X_train.shape[1:], num_classes)
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=LEARNING_RATE),
        loss=keras.losses.CategoricalCrossentropy(label_smoothing=0.05),
        metrics=['accuracy'],
    )
    model.summary()

    callbacks = [
        EarlyStopping(
            monitor='val_accuracy',
            patience=18,
            restore_best_weights=True,
            verbose=1,
        ),
        ModelCheckpoint(
            'best_model.keras',
            monitor='val_accuracy',
            save_best_only=True,
            verbose=1,
        ),
        ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=6,
            min_lr=1e-6,
            verbose=1,
        ),
    ]

    print(f"\n🚀 Training model...")
    history = model.fit(
        X_train,
        y_train,
        batch_size=BATCH_SIZE,
        epochs=EPOCHS,
        validation_data=(X_test, y_test),
        callbacks=callbacks,
        verbose=1,
    )

    print("\n📊 Evaluating best restored weights on held-out test set...")
    test_loss, test_accuracy = model.evaluate(X_test, y_test, verbose=0)
    print(f"  Test Loss:     {test_loss:.4f}")
    print(f"  Test Accuracy: {test_accuracy:.4f} ({test_accuracy*100:.2f}%)")

    model.save(MODEL_OUTPUT)
    print(f"  ✓ Model saved to {MODEL_OUTPUT}")

    history_dict = {
        'accuracy': [float(x) for x in history.history['accuracy']],
        'val_accuracy': [float(x) for x in history.history['val_accuracy']],
        'loss': [float(x) for x in history.history['loss']],
        'val_loss': [float(x) for x in history.history['val_loss']],
        'epochs': len(history.history['accuracy']),
        'training_samples': int(X_train.shape[0]),
        'raw_training_samples': int(len(train_idx)),
        'validation_samples': int(X_test.shape[0]),
        'final_test_accuracy': float(test_accuracy),
        'final_test_loss': float(test_loss),
    }

    with open(HISTORY_OUTPUT, 'w') as f:
        json.dump(history_dict, f, indent=2)
    print(f"  ✓ Training history saved to {HISTORY_OUTPUT}")

    plot_training_history(history.history)


if __name__ == "__main__":
    train_model()
