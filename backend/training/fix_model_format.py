"""
Fix Model Format - Convert old model to new Keras format
"""

import tensorflow as tf
import os

print("=" * 60)
print("Fix Model Format")
print("=" * 60)

# Load old model
old_model_path = "model.keras"

if not os.path.exists(old_model_path):
    print(f"❌ Error: {old_model_path} not found!")
    exit(1)

print(f"\n📂 Loading model from: {old_model_path}")

try:
    # Try loading with compile=False
    model = tf.keras.models.load_model(old_model_path, compile=False)
    print("✓ Model loaded successfully")
    
    # Get model summary
    print("\n📋 Model Architecture:")
    model.summary()
    
    # Rebuild model with new Keras format
    print("\n🔨 Rebuilding model...")
    
    # Create new model with same architecture
    from tensorflow.keras import layers, models
    
    new_model = models.Sequential([
        # Input layer
        layers.Input(shape=(100, 39, 1)),
        
        # Conv Block 1
        layers.Conv2D(32, (3, 3), activation='relu', padding='same'),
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
        layers.Dense(10, activation='softmax')
    ])
    
    # Copy weights from old model
    print("📦 Copying weights...")
    new_model.set_weights(model.get_weights())
    
    # Compile new model
    new_model.compile(
        optimizer='adam',
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    # Save new model
    output_path = "model_fixed.keras"
    print(f"\n💾 Saving fixed model to: {output_path}")
    new_model.save(output_path)
    
    print("\n✅ Model successfully fixed!")
    print(f"   Old model: {old_model_path}")
    print(f"   New model: {output_path}")
    print("\n📝 Next steps:")
    print("   1. Backup old model: rename model.keras to model_old.keras")
    print("   2. Rename model_fixed.keras to model.keras")
    print("   3. Restart backend server")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
    
    print("\n🔄 Alternative: Retrain model")
    print("   Run: python train.py")

print("\n" + "=" * 60)
