# Training Pipeline

Complete training pipeline for EuroNation Speech AI CNN model.

## Prerequisites

1. Python 3.8 or higher
2. Required packages (install from requirements.txt)
3. Prepared dataset in the correct structure

## Dataset Structure

Create the following directory structure and place your audio files:

```
dataset/
├── Jerman/          (100 .wav files)
├── Perancis/        (100 .wav files)
├── Belanda/         (100 .wav files)
├── Yunani/          (100 .wav files)
├── Italia/          (100 .wav files)
├── Spanyol/         (100 .wav files)
├── Swedia/          (100 .wav files)
├── Turki/           (100 .wav files)
├── Rusia/           (100 .wav files)
└── Inggris/         (100 .wav files)
```

Each audio file should be:
- Format: WAV
- Sample Rate: 16kHz
- Channels: Mono (1)
- Naming convention: `{speaker}_{number}.wav` (e.g., `adi_001.wav`)

## Training Steps

### Step 1: Validate Dataset

```bash
python preprocess.py
```

This script will:
- Check if all required directories exist
- Validate audio file format and properties
- Report statistics on sample rate, duration, and file count
- Identify any invalid or missing files

Expected output:
- Total files found: 1000
- Valid files: 1000
- 100 samples per country

### Step 2: Extract MFCC Features

```bash
python feature_extraction.py
```

This script will:
- Load all audio files from the dataset
- Extract 39 MFCC dynamic features per sample
  - 12 MFCC coefficients (excluding 0th)
  - 12 Delta MFCC
  - 12 Delta-Delta MFCC
  - 1 Energy + 1 Delta Energy + 1 Delta-Delta Energy
- Normalize and pad/truncate to fixed length (100 time steps)
- Save features to `features.npy` and labels to `labels.npy`
- Save label mapping to `labels.json`

Output files:
- `features.npy`: Shape (1000, 100, 39)
- `labels.npy`: Shape (1000,)
- `labels.json`: List of country names

### Step 3: Train CNN Model

```bash
python train.py
```

This script will:
- Load extracted features
- Split data into train (80%) and test (20%)
- Create CNN model with:
  - 3 Convolutional blocks (32, 64, 128 filters)
  - BatchNormalization and Dropout layers
  - 2 Dense layers (256, 128 units)
  - Softmax output layer (10 classes)
- Train model with:
  - Adam optimizer
  - Categorical crossentropy loss
  - Early stopping (patience: 10)
  - Learning rate reduction
  - Model checkpointing
- Save trained model and training history

Output files:
- `model.keras`: Trained Keras model
- `best_model.keras`: Best model checkpoint
- `training_history.json`: Training metrics
- `training_curves.png`: Accuracy and loss plots

Training parameters:
- Batch size: 32
- Epochs: 50 (with early stopping)
- Learning rate: 0.001
- Validation split: 20%

### Step 4: Evaluate Model

```bash
python evaluate.py
```

This script will:
- Load trained model and features
- Generate predictions on full dataset
- Calculate comprehensive metrics:
  - Overall accuracy, precision, recall, F1-score
  - Per-class metrics
  - Confusion matrix
- Generate visualizations:
  - Confusion matrix heatmap
  - Per-class metrics bar chart

Output files:
- `evaluation_results.json`: Comprehensive metrics
- `confusion_matrix.png`: Confusion matrix visualization
- `per_class_metrics.png`: Per-class performance chart

### Step 5: Test Inference

```bash
python inference.py --audio path/to/test.wav
```

This script will:
- Load trained model
- Extract MFCC features from test audio
- Generate prediction with confidence scores
- Display top-3 predictions

Example output:
```
🎯 Predicted Country: Jerman
📊 Confidence: 96.5%

📋 Top 3 Predictions:
  1. Jerman       : 96.5%
  2. Belanda      : 2.1%
  3. Perancis     : 0.8%
```

## Expected Results

After successful training, you should achieve:
- **Training Accuracy**: 95-98%
- **Validation Accuracy**: 92-96%
- **Test Accuracy**: 90-95%
- **Per-class F1-Score**: 85-100%

## Troubleshooting

### Issue: "Dataset directory not found"
**Solution**: Create `dataset/` directory and subdirectories for each country

### Issue: "Invalid audio file format"
**Solution**: Convert all audio files to WAV format, 16kHz, mono using:
```bash
ffmpeg -i input.mp3 -ar 16000 -ac 1 output.wav
```

### Issue: "Feature extraction failed"
**Solution**: Check that all WAV files are valid and readable

### Issue: "Low training accuracy"
**Solution**: 
- Ensure dataset quality is good
- Check for class imbalance
- Increase training epochs
- Adjust learning rate

### Issue: "Overfitting (large gap between train and val accuracy)"
**Solution**:
- Increase dropout rates
- Add data augmentation
- Reduce model complexity
- Collect more data

## Model Integration

After training, the following files are needed for deployment:
1. `model.keras` - Trained CNN model
2. `labels.json` - Label mapping

Copy these files to the `backend/training/` directory, and the FastAPI backend will automatically load them for inference.

## Next Steps

1. Deploy the trained model in the web application
2. Test with real-world audio samples
3. Collect user feedback
4. Iterate and improve model performance
