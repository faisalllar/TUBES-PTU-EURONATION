# EuroNation Speech AI

**Automatic Speech Recognition and Text-to-Speech System for Indonesian Spoken European Country Names**

A university final project demonstrating complete ASR and TTS pipelines built from scratch using MFCC feature extraction and CNN classification.

## 🎓 Team Members

- Adi
- Muhammad Faisal Abdurrahman
- Chandra
- Fauzan

## 📋 Project Overview

EuroNation Speech AI is a web-based application combining:
- **Automatic Speech Recognition (ASR)**: Recognizes spoken European country names in Indonesian
- **Text-to-Speech (TTS)**: Converts Indonesian text to natural speech
- **Signal Processing**: Complete audio processing pipeline with visualization

### Recognition Classes (10 Countries)
1. Jerman (Germany)
2. Perancis (France)
3. Belanda (Netherlands)
4. Yunani (Greece)
5. Italia (Italy)
6. Spanyol (Spain)
7. Swedia (Sweden)
8. Turki (Turkey)
9. Rusia (Russia)
10. Inggris (England)

## 📊 Dataset Statistics

- **Total Countries**: 10
- **Total Speakers**: 4
- **Samples per Speaker per Country**: 25
- **Total Samples per Country**: 100
- **Total Audio Samples**: 1,000
- **Audio Format**: WAV (Mono, 16kHz)

## 🏗️ Architecture

### Frontend
- **React** with Vite
- **TailwindCSS** for styling
- **Framer Motion** for animations
- **Recharts** for data visualization
- Apple Liquid Glass Design Language

### Backend
- **FastAPI** (Python)
- **TensorFlow/Keras** for CNN model
- **Librosa** for audio processing
- **gTTS** for text-to-speech

### Machine Learning Pipeline
1. Audio Preprocessing
2. MFCC Feature Extraction (39 features)
   - 12 MFCC coefficients
   - 12 Delta MFCC
   - 12 Delta-Delta MFCC
   - 1 Energy + 1 Delta Energy + 1 Delta-Delta Energy
3. CNN Classification
4. Model Evaluation

## 🚀 Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
```

### Frontend Setup

```bash
cd frontend
npm install
```

### Dataset Preparation

1. Create the dataset structure:
```
backend/training/dataset/
├── Jerman/
├── Perancis/
├── Belanda/
├── Yunani/
├── Italia/
├── Spanyol/
├── Swedia/
├── Turki/
├── Rusia/
└── Inggris/
```

2. Place 100 WAV files (16kHz, mono) in each country folder
   - File naming: `{speaker}_{number}.wav`
   - Example: `adi_001.wav`, `faisal_025.wav`

## 🎯 Training the Model

### Step 1: Preprocess Audio Data

```bash
cd backend/training
python preprocess.py
```

This will:
- Load all WAV files from dataset folders
- Normalize audio levels
- Verify audio format (16kHz, mono)
- Generate preprocessing report

### Step 2: Extract MFCC Features

```bash
python feature_extraction.py
```

This will:
- Extract 39 MFCC dynamic features per audio sample
- Generate MFCC, Delta, Delta-Delta coefficients
- Save features to `features.npy` and labels to `labels.npy`

### Step 3: Train CNN Model

```bash
python train.py
```

This will:
- Load extracted features
- Split data (80% train, 20% test)
- Train CNN model with the following architecture:
  - Conv2D layers with ReLU activation
  - MaxPooling layers
  - Dropout for regularization
  - Dense layers with softmax output
- Save trained model to `model.keras`
- Save label mapping to `labels.json`

### Step 4: Evaluate Model

```bash
python evaluate.py
```

This generates:
- Accuracy, Precision, Recall, F1-Score
- Confusion Matrix
- Classification Report
- Saves metrics to `evaluation_results.json`

### Step 5: Test Inference

```bash
python inference.py --audio path/to/test.wav
```

## 🖥️ Running the Application

### Start Backend Server

```bash
cd backend
python main.py
```

Backend runs on `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:5173`

## 📡 API Endpoints

### ASR Prediction
```
POST /api/predict
Content-Type: multipart/form-data

Body: audio file (WAV)

Response:
{
  "prediction": "Jerman",
  "confidence": 0.96,
  "top_predictions": [
    {"label": "Jerman", "score": 0.96},
    {"label": "Belanda", "score": 0.02},
    {"label": "Perancis", "score": 0.01}
  ]
}
```

### TTS Generation
```
POST /api/tts
Content-Type: application/json

Body:
{
  "text": "Jerman",
  "speed": "normal",
  "voice": "male"
}

Response: Audio file (MP3)
```

### Audio Visualization
```
POST /api/visualize
Content-Type: multipart/form-data

Body: audio file (WAV)

Response:
{
  "waveform": [...],
  "spectrogram": [...],
  "mel_spectrogram": [...],
  "mfcc": [...]
}
```

## 🎨 Features

### ASR Page
- ✅ Browser microphone recording
- ✅ WAV file upload
- ✅ Real-time waveform visualization
- ✅ Spectrogram display
- ✅ Mel Spectrogram display
- ✅ MFCC heatmap visualization
- ✅ Top-3 predictions with confidence scores
- ✅ Prediction history
- ✅ Country flags

### TTS Page
- ✅ Text input
- ✅ Country selection dropdown
- ✅ Speech speed control (Slow/Normal/Fast)
- ✅ Voice selection (Male/Female)
- ✅ Audio playback
- ✅ Download generated audio

### ASR → TTS Integration
- ✅ Seamless workflow from speech input to speech output
- ✅ Visual pipeline representation

### Analytics Dashboard
- ✅ Model performance metrics
- ✅ Confusion matrix
- ✅ Training curves
- ✅ Feature visualization

## 🧪 Technical Details

### MFCC Feature Extraction
- **Frame Length**: 25ms
- **Frame Shift**: 10ms
- **FFT Size**: 512
- **Mel Filters**: 40
- **MFCC Coefficients**: 13 (excluding 0th coefficient = 12)
- **Total Features**: 39 (MFCC + Delta + Delta-Delta)

### CNN Architecture
```
Input: (Time Steps, 39 Features, 1 Channel)
Conv2D(32 filters, 3x3) + ReLU + MaxPooling
Conv2D(64 filters, 3x3) + ReLU + MaxPooling
Conv2D(128 filters, 3x3) + ReLU + MaxPooling
Flatten
Dense(256) + ReLU + Dropout(0.5)
Dense(128) + ReLU + Dropout(0.3)
Dense(10) + Softmax
```

### Training Parameters
- **Optimizer**: Adam
- **Loss**: Categorical Crossentropy
- **Batch Size**: 32
- **Epochs**: 50
- **Early Stopping**: Patience 10

## 📦 Project Structure

```
euronation-speech-ai/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── utils/           # Utility functions
│   │   └── App.jsx
│   ├── public/
│   └── package.json
├── backend/                  # FastAPI backend
│   ├── training/            # ML training pipeline
│   │   ├── dataset/         # Audio dataset
│   │   ├── preprocess.py
│   │   ├── feature_extraction.py
│   │   ├── train.py
│   │   ├── evaluate.py
│   │   ├── inference.py
│   │   ├── model.keras
│   │   └── labels.json
│   ├── routers/             # API routes
│   ├── services/            # Business logic
│   ├── utils/               # Helper functions
│   ├── main.py
│   └── requirements.txt
└── README.md
```

## 🎓 Academic Context

This project demonstrates:
1. **Signal Processing**: Audio preprocessing, windowing, FFT
2. **Feature Extraction**: MFCC computation from scratch
3. **Deep Learning**: CNN architecture for classification
4. **Model Evaluation**: Comprehensive metrics and visualization
5. **Full-Stack Development**: Modern web application
6. **Research Methodology**: Dataset collection, training, evaluation

## 📝 Notes

- The ASR model is trained from scratch (no pretrained models)
- MFCC extraction uses librosa but implements standard DSP techniques
- TTS uses gTTS for Indonesian language support
- All visualizations are real-time and interactive
- Apple Liquid Glass design for premium UI/UX

## 🔮 Future Enhancements

- Real-time streaming recognition
- Speaker identification
- Noise robustness improvements
- Mobile app version
- Additional European countries
- Multi-language support

## 📄 License

Academic Project - University Final Project in Speech Signal Processing

## 🙏 Acknowledgments

Speech Signal Processing Course - Final Project
