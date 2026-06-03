"""
CNN Model Training Script
Trains a Convolutional Neural Network for country name classification
"""

import os
import numpy as np
import json
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, models
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau

# Configuration
FEATURES_FILE = "features.npy"
LABELS_FILE = "labels.npy"
LABEL_MAP_FILE = "labels.json"
MODEL_OUTPUT = "model.keras"
HISTORY_OUTPUT = "training_history.json"

# Training parameters
TEST_SIZE = 0.2
RANDOM_STATE = 42
BATCH_SIZE = 32
EPOCHS = 50
LEARNING_RATE = 0.001

def create_cnn_model(input_shape, num_classes):
    """
    Create CNN model for audio classification
    
    Architecture:
    - Conv2D + MaxPooling + Dropout (3 blocks)
    - Flatten
    - Dense + Dropout (2 layers)
    - Output layer with Softmax
    
    Args:
        input_shape: (time_steps, features, channels)
        num_classes: Number of output classes
        
    Returns:
        Compiled Keras model
    """
    model = models.Sequential([
        # First layer instead of Input layer to avoid serialization issues
        layers.Conv2D(32, (3, 3), activation='relu', padding='same', input_shape=input_shape),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Conv Block 2
        layers.Conv2D(64, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Conv Block 3
        layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Flatten
        layers.Flatten(),
        
        # Dense layers
        layers.Dense(256, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.5),
        
        layers.Dense(128, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        
        # Output layer
        layers.Dense(num_classes, activation='softmax')
    ])
    
    return model

def plot_training_history(history, output_file="training_curves.png"):
    """Plot and save training curves"""
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))
    
    # Accuracy plot
    axes[0].plot(history['accuracy'], label='Train Accuracy', linewidth=2)
    axes[0].plot(history['val_accuracy'], label='Validation Accuracy', linewidth=2)
    axes[0].set_xlabel('Epoch', fontsize=12)
    axes[0].set_ylabel('Accuracy', fontsize=12)
    axes[0].set_title('Model Accuracy', fontsize=14, fontweight='bold')
    axes[0].legend(fontsize=10)
    axes[0].grid(True, alpha=0.3)
    
    # Loss plot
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
    print("EuroNation Speech AI - CNN Model Training")
    print("=" * 60)
    
    # Check if feature files exist
    if not os.path.exists(FEATURES_FILE) or not os.path.exists(LABELS_FILE):
        print("\n❌ Error: Feature files not found!")
        print("Please run feature_extraction.py first.")
        return
    
    # Load data
    print("\n📂 Loading data...")
    X = np.load(FEATURES_FILE)  # Shape: (num_samples, time_steps, features)
    y = np.load(LABELS_FILE)    # Shape: (num_samples,)
    
    with open(LABEL_MAP_FILE, 'r') as f:
        label_names = json.load(f)
    
    print(f"  ✓ Features: {X.shape}")
    print(f"  ✓ Labels: {y.shape}")
    print(f"  ✓ Classes: {len(label_names)}")
    
    # Add channel dimension for CNN
    X = np.expand_dims(X, axis=-1)  # Shape: (num_samples, time_steps, features, 1)
    
    # Convert labels to categorical
    num_classes = len(label_names)
    y_categorical = to_categorical(y, num_classes)
    
    # Split data
    print(f"\n✂️  Splitting data (train: {int((1-TEST_SIZE)*100)}%, test: {int(TEST_SIZE*100)}%)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_categorical, 
        test_size=TEST_SIZE, 
        random_state=RANDOM_STATE,
        stratify=y
    )
    
    print(f"  ✓ Training set: {X_train.shape[0]} samples")
    print(f"  ✓ Test set: {X_test.shape[0]} samples")
    
    # Create model
    print(f"\n🏗️  Building CNN model...")
    input_shape = X_train.shape[1:]  # (time_steps, features, channels)
    model = create_cnn_model(input_shape, num_classes)
    
    # Compile model
    optimizer = keras.optimizers.Adam(learning_rate=LEARNING_RATE)
    model.compile(
        optimizer=optimizer,
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    # Print model summary
    print("\n📋 Model Architecture:")
    model.summary()
    
    # Callbacks
    callbacks = [
        EarlyStopping(
            monitor='val_loss',
            patience=20,  # Increased from 10 to 20
            restore_best_weights=True,
            verbose=1
        ),
        ModelCheckpoint(
            'best_model.keras',
            monitor='val_accuracy',
            save_best_only=True,
            verbose=1
        ),
        ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=8,  # Increased from 5 to 8
            min_lr=1e-6,
            verbose=1
        )
    ]
    
    # Train model
    print(f"\n🚀 Training model...")
    print(f"  Batch size: {BATCH_SIZE}")
    print(f"  Max epochs: {EPOCHS}")
    print(f"  Learning rate: {LEARNING_RATE}")
    print()
    
    history = model.fit(
        X_train, y_train,
        batch_size=BATCH_SIZE,
        epochs=EPOCHS,
        validation_data=(X_test, y_test),
        callbacks=callbacks,
        verbose=1
    )
    
    # Evaluate model
    print("\n📊 Evaluating model...")
    test_loss, test_accuracy = model.evaluate(X_test, y_test, verbose=0)
    print(f"  Test Loss: {test_loss:.4f}")
    print(f"  Test Accuracy: {test_accuracy:.4f} ({test_accuracy*100:.2f}%)")
    
    # Save model
    print(f"\n💾 Saving model...")
    model.save(MODEL_OUTPUT)
    print(f"  ✓ Model saved to {MODEL_OUTPUT}")
    
    # Save training history
    history_dict = {
        'accuracy': [float(x) for x in history.history['accuracy']],
        'val_accuracy': [float(x) for x in history.history['val_accuracy']],
        'loss': [float(x) for x in history.history['loss']],
        'val_loss': [float(x) for x in history.history['val_loss']],
        'epochs': len(history.history['accuracy']),
        'final_test_accuracy': float(test_accuracy),
        'final_test_loss': float(test_loss)
    }
    
    with open(HISTORY_OUTPUT, 'w') as f:
        json.dump(history_dict, f, indent=2)
    print(f"  ✓ Training history saved to {HISTORY_OUTPUT}")
    
    # Plot training curves
    plot_training_history(history.history)
    
    # Print summary
    print("\n" + "=" * 60)
    print("TRAINING SUMMARY")
    print("=" * 60)
    print(f"\n✅ Training completed successfully!")
    print(f"\n📈 Final Metrics:")
    print(f"  Training Accuracy: {history.history['accuracy'][-1]:.4f}")
    print(f"  Validation Accuracy: {history.history['val_accuracy'][-1]:.4f}")
    print(f"  Test Accuracy: {test_accuracy:.4f}")
    print(f"\n📁 Output Files:")
    print(f"  ✓ {MODEL_OUTPUT} - Trained model")
    print(f"  ✓ best_model.keras - Best model checkpoint")
    print(f"  ✓ {HISTORY_OUTPUT} - Training history")
    print(f"  ✓ training_curves.png - Training curves plot")
    print(f"\n🎯 Next step: Run evaluate.py for detailed evaluation")
    print("=" * 60)

if __name__ == "__main__":
    train_model()
