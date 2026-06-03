# EuroNation Speech AI - Project Structure

Complete overview of the project architecture and file organization.

## 📁 Directory Structure

```
euronation-speech-ai/
├── backend/                          # Python FastAPI Backend
│   ├── services/                     # Business logic services
│   │   ├── __init__.py
│   │   ├── asr_service.py           # ASR prediction service
│   │   ├── tts_service.py           # TTS generation service
│   │   └── visualization_service.py  # Audio visualization service
│   ├── routers/                      # API route handlers
│   │   └── __init__.py
│   ├── utils/                        # Helper utilities
│   │   └── __init__.py
│   ├── training/                     # ML training pipeline
│   │   ├── dataset/                  # Audio dataset (1000 samples)
│   │   │   ├── Jerman/              # 100 WAV files
│   │   │   ├── Perancis/            # 100 WAV files
│   │   │   ├── Belanda/             # 100 WAV files
│   │   │   ├── Yunani/              # 100 WAV files
│   │   │   ├── Italia/              # 100 WAV files
│   │   │   ├── Spanyol/             # 100 WAV files
│   │   │   ├── Swedia/              # 100 WAV files
│   │   │   ├── Turki/               # 100 WAV files
│   │   │   ├── Rusia/               # 100 WAV files
│   │   │   └── Inggris/             # 100 WAV files
│   │   ├── preprocess.py            # Dataset validation
│   │   ├── feature_extraction.py    # MFCC extraction (39 features)
│   │   ├── train.py                 # CNN model training
│   │   ├── evaluate.py              # Model evaluation
│   │   ├── inference.py             # Single file inference
│   │   ├── model.keras              # Trained model (generated)
│   │   ├── labels.json              # Label mapping (generated)
│   │   └── README.md                # Training documentation
│   ├── main.py                       # FastAPI application entry
│   └── requirements.txt              # Python dependencies
│
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── components/              # Reusable components
│   │   │   ├── Sidebar.jsx          # Navigation sidebar
│   │   │   ├── GlassCard.jsx        # Glass morphism card
│   │   │   └── visualizations/      # Visualization components
│   │   │       ├── WaveformVisualization.jsx
│   │   │       ├── MFCCVisualization.jsx
│   │   │       └── PredictionChart.jsx
│   │   ├── pages/                   # Page components
│   │   │   ├── HomePage.jsx         # Landing page
│   │   │   ├── ASRPage.jsx          # Speech recognition
│   │   │   ├── TTSPage.jsx          # Text-to-speech
│   │   │   ├── ASRToTTSPage.jsx     # ASR→TTS pipeline
│   │   │   ├── DatasetPage.jsx      # Dataset overview
│   │   │   ├── AnalyticsPage.jsx    # Model analytics
│   │   │   └── AboutPage.jsx        # Project information
│   │   ├── services/                # API integration
│   │   │   └── api.js               # API client
│   │   ├── utils/                   # Utility functions
│   │   │   └── countryFlags.js      # Country flags & colors
│   │   ├── App.jsx                  # Main app component
│   │   ├── main.jsx                 # React entry point
│   │   └── index.css                # Global styles
│   ├── public/                      # Static assets
│   ├── index.html                   # HTML template
│   ├── package.json                 # Node dependencies
│   ├── vite.config.js              # Vite configuration
│   ├── tailwind.config.js          # TailwindCSS config
│   └── postcss.config.js           # PostCSS config
│
├── README.md                        # Main documentation
├── SETUP.md                         # Setup instructions
├── PROJECT_STRUCTURE.md             # This file
└── .gitignore                       # Git ignore rules
```

## 🎯 Key Components

### Backend Services

#### ASRService (`backend/services/asr_service.py`)
- **Purpose**: Handles audio prediction using trained CNN model
- **Key Methods**:
  - `extract_mfcc_features()`: Extracts 39 MFCC dynamic features
  - `predict()`: Returns prediction with confidence scores
  - `get_countries()`: Returns list of recognized countries
- **Features**:
  - Loads trained model automatically
  - Falls back to mock predictions if model not found
  - Supports both file and live audio input

#### TTSService (`backend/services/tts_service.py`)
- **Purpose**: Generates speech from text using gTTS
- **Key Methods**:
  - `generate_speech()`: Creates MP3 audio from text
- **Features**:
  - Indonesian language support
  - Speed control (slow, normal, fast)
  - Voice selection UI (male/female placeholder)

#### VisualizationService (`backend/services/visualization_service.py`)
- **Purpose**: Generates audio visualizations
- **Key Methods**:
  - `generate_visualizations()`: Returns all visualization data
  - `_generate_waveform()`: Time-domain waveform
  - `_generate_spectrogram()`: Frequency spectrogram
  - `_generate_mel_spectrogram()`: Mel-scale spectrogram
  - `_generate_mfcc()`: MFCC coefficients
  - `_generate_mfcc_dynamic()`: 39 MFCC dynamic features
- **Features**:
  - Real-time visualization data
  - Optimized for web transmission
  - Downsampled for performance

### Training Pipeline

#### 1. Preprocessing (`preprocess.py`)
- Validates dataset structure
- Checks audio format (WAV, 16kHz, mono)
- Reports statistics and issues
- No model dependencies

#### 2. Feature Extraction (`feature_extraction.py`)
- Extracts 39 MFCC dynamic features:
  - 12 MFCC coefficients (excluding 0th)
  - 12 Delta MFCC (first derivative)
  - 12 Delta-Delta MFCC (second derivative)
  - 1 Energy (RMS)
  - 1 Delta Energy
  - 1 Delta-Delta Energy
- Saves to NumPy arrays for training

#### 3. Model Training (`train.py`)
- CNN Architecture:
  ```
  Input (100, 39, 1)
  ├─ Conv2D(32) → BatchNorm → MaxPool → Dropout(0.25)
  ├─ Conv2D(64) → BatchNorm → MaxPool → Dropout(0.25)
  ├─ Conv2D(128) → BatchNorm → MaxPool → Dropout(0.25)
  ├─ Flatten
  ├─ Dense(256) → BatchNorm → Dropout(0.5)
  ├─ Dense(128) → BatchNorm → Dropout(0.3)
  └─ Dense(10, softmax)
  ```
- Training parameters:
  - Optimizer: Adam (lr=0.001)
  - Loss: Categorical Crossentropy
  - Batch size: 32
  - Epochs: 50 (with early stopping)
  - Validation split: 20%

#### 4. Model Evaluation (`evaluate.py`)
- Metrics:
  - Accuracy, Precision, Recall, F1-Score
  - Confusion matrix
  - Per-class metrics
- Visualizations:
  - Confusion matrix heatmap
  - Per-class performance charts

#### 5. Inference (`inference.py`)
- Command-line tool for testing
- Loads model and predicts single audio file
- Shows top-3 predictions with confidence

### Frontend Pages

#### HomePage (`frontend/src/pages/HomePage.jsx`)
- Hero section with project title
- Dataset statistics cards
- Feature showcase grid
- Team members display
- Technology stack overview

#### ASRPage (`frontend/src/pages/ASRPage.jsx`)
- Audio input controls:
  - Browser microphone recording
  - WAV file upload
- Real-time audio player
- Prediction results with confidence
- Audio visualizations:
  - Waveform
  - MFCC heatmap
- Prediction history list
- Country flags and colors

#### TTSPage (`frontend/src/pages/TTSPage.jsx`)
- Text input field
- Country selection buttons
- Speech speed control (slow/normal/fast)
- Voice selection (male/female - UI placeholder)
- Audio playback
- Download generated MP3

#### ASRToTTSPage (`frontend/src/pages/ASRToTTSPage.jsx`)
- Complete pipeline demonstration
- Visual workflow representation
- Side-by-side comparison:
  - Original audio
  - Predicted text
  - Generated speech
- Download synthesized audio

#### DatasetPage (`frontend/src/pages/DatasetPage.jsx`)
- Dataset statistics overview
- Audio specifications
- Distribution charts:
  - Country distribution (pie chart)
  - Speaker distribution (bar chart)
- Country cards with flags
- Dataset structure tree
- Collection methodology

#### AnalyticsPage (`frontend/src/pages/AnalyticsPage.jsx`)
- Key metrics display:
  - Accuracy, Precision, Recall, F1-Score
- Training curves:
  - Accuracy curve (train vs validation)
  - Loss curve (train vs validation)
- Confusion matrix visualization
- Per-class performance metrics
- CNN architecture diagram
- MFCC feature breakdown
- Demo data indicator

#### AboutPage (`frontend/src/pages/AboutPage.jsx`)
- Project background
- Problem statement
- Project objectives
- System architecture
- MFCC workflow explanation
- CNN training workflow
- Research methodology
- Team member profiles

## 🎨 Design System

### Apple Liquid Glass Design

#### Color Palette
- **Primary**: Blue (#3b82f6)
- **Secondary**: Cyan (#06b6d4)
- **Accent**: Purple (#8b5cf6)
- **Background**: Dark gradient (slate-950 → indigo-950 → sky-950)

#### Components
- **Glass Cards**: `backdrop-blur-xl`, `bg-white/5`, rounded-3xl
- **Glass Buttons**: Translucent with hover effects
- **Gradient Text**: Blue → Cyan → Indigo gradient
- **Animations**: Framer Motion for smooth transitions

#### Typography
- **Headings**: Bold, large scale
- **Body**: Regular weight, comfortable line height
- **Code**: Monospace font for technical content

## 🔌 API Endpoints

### Health & Info
- `GET /` - API information
- `GET /api/health` - Health check
- `GET /api/countries` - List of recognized countries

### ASR
- `POST /api/predict` - Predict country from audio
  - Input: `multipart/form-data` (WAV file)
  - Output: Prediction with confidence scores
- `POST /api/visualize` - Generate audio visualizations
  - Input: `multipart/form-data` (WAV file)
  - Output: Waveform, spectrogram, MFCC data

### TTS
- `POST /api/tts` - Generate speech from text
  - Input: JSON `{ text, speed, voice }`
  - Output: MP3 audio file

### Analytics
- `GET /api/demo/metrics` - Get model performance metrics
  - Output: Demo metrics (placeholder until real training)

## 📊 Data Flow

### ASR Workflow
```
Audio Input (WAV)
    ↓
MFCC Feature Extraction (39 features)
    ↓
Normalize & Reshape
    ↓
CNN Model Inference
    ↓
Softmax Probabilities (10 classes)
    ↓
Top-3 Predictions with Confidence
```

### TTS Workflow
```
Text Input (Indonesian)
    ↓
gTTS API
    ↓
MP3 Generation
    ↓
Speed Adjustment (if needed)
    ↓
Audio Output
```

### Training Workflow
```
Audio Dataset (1000 WAV files)
    ↓
MFCC Extraction (39 features per sample)
    ↓
Train/Test Split (80/20)
    ↓
CNN Training (50 epochs)
    ↓
Model Evaluation
    ↓
Save Model & Metrics
```

## 🧪 Testing Strategy

### Unit Tests (To Implement)
- `test_asr_service.py` - Test ASR prediction
- `test_tts_service.py` - Test TTS generation
- `test_visualization_service.py` - Test visualizations
- `test_feature_extraction.py` - Test MFCC extraction

### Integration Tests (To Implement)
- `test_api_endpoints.py` - Test all API endpoints
- `test_training_pipeline.py` - Test training workflow

### Frontend Tests (To Implement)
- Component tests with React Testing Library
- E2E tests with Playwright or Cypress

## 🚀 Deployment Architecture

### Development
```
Frontend (localhost:5173) ← Vite Dev Server
    ↓ HTTP
Backend (localhost:8000) ← Uvicorn
    ↓
TensorFlow Model (in-memory)
    ↓
gTTS API
```

### Production
```
Frontend (CDN) ← Vercel/Netlify
    ↓ HTTPS
Backend (Cloud) ← Docker Container
    ↓ Load Balancer
Multiple Workers
    ↓
TensorFlow Model (cached)
    ↓
gTTS API
```

## 📈 Performance Considerations

### Backend
- Model loaded once at startup
- Features cached in memory
- Async request handling with FastAPI
- Optimized MFCC extraction with NumPy

### Frontend
- Code splitting by route
- Lazy loading of visualizations
- Optimized bundle size with Vite
- Image optimization (flags as emojis)

### Model
- Input fixed at 100 time steps
- Batch inference supported
- GPU acceleration available
- Model size: ~5MB (compressed)

## 🔐 Security Best Practices

### Backend
- Input validation on all endpoints
- File size limits for uploads
- CORS configuration for trusted origins
- Rate limiting (to implement)

### Frontend
- XSS prevention (React built-in)
- CSRF protection (stateless API)
- Secure audio recording permissions
- Input sanitization

## 📝 Future Enhancements

### Model Improvements
- [ ] Data augmentation (noise, pitch shift)
- [ ] Speaker-independent training
- [ ] Real-time streaming recognition
- [ ] Confidence calibration

### Features
- [ ] Multi-language support
- [ ] Custom vocabulary
- [ ] User feedback collection
- [ ] Model retraining interface

### Performance
- [ ] WebAssembly for client-side inference
- [ ] Model quantization for faster inference
- [ ] Progressive Web App (PWA)
- [ ] Offline mode support

### UI/UX
- [ ] Dark/light theme toggle
- [ ] Keyboard shortcuts
- [ ] Accessibility improvements
- [ ] Mobile app (React Native)

---

**Project Status**: ✅ Complete and Ready for Presentation

**Last Updated**: 2024
