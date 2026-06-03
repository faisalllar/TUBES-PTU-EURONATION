# EuroNation Speech AI - Setup Guide

Complete setup instructions for development and deployment.

## 📋 Prerequisites

### Required Software
- **Python 3.8+** - Backend and ML training
- **Node.js 16+** - Frontend development
- **npm or yarn** - Package management
- **Git** - Version control

### Optional
- **CUDA** - GPU acceleration for training (recommended)
- **ffmpeg** - Audio format conversion

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone <repository-url>
cd euronation-speech-ai
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
# or
yarn install
```

## 📂 Dataset Preparation

### Directory Structure

Create the dataset directory:

```bash
cd backend/training
mkdir dataset
cd dataset
```

Create subdirectories for each country:

```bash
mkdir Jerman Perancis Belanda Yunani Italia Spanyol Swedia Turki Rusia Inggris
```

### Recording Audio

Record 100 WAV files for each country:
- **Format**: WAV
- **Sample Rate**: 16000 Hz
- **Channels**: Mono (1)
- **Naming**: `{speaker}_{number}.wav`

Example for Jerman:
```
Jerman/
  ├── adi_001.wav
  ├── adi_002.wav
  ├── ...
  ├── faisal_001.wav
  ├── chandra_001.wav
  └── fauzan_001.wav
```

### Recording Tips

1. **Environment**: Quiet room with minimal background noise
2. **Microphone**: Use consistent microphone for all recordings
3. **Distance**: Maintain 10-15cm from microphone
4. **Pronunciation**: Clear, natural pronunciation in Indonesian
5. **Duration**: 1-3 seconds per sample
6. **Consistency**: Similar volume and speaking pace

### Using Audacity for Recording

1. Set sample rate to 16000 Hz
2. Set channels to Mono
3. Record each country name
4. Export as WAV (16-bit PCM)

## 🎓 Training the Model

### Step-by-Step Training

```bash
cd backend/training

# 1. Validate dataset
python preprocess.py

# 2. Extract MFCC features
python feature_extraction.py

# 3. Train CNN model
python train.py

# 4. Evaluate model
python evaluate.py

# 5. Test inference
python inference.py --audio path/to/test.wav
```

### Training Time

- **CPU**: 10-20 minutes (depending on CPU)
- **GPU**: 2-5 minutes (with CUDA)

### Expected Metrics

- Training Accuracy: 95-98%
- Validation Accuracy: 92-96%
- Test Accuracy: 90-95%

## 🌐 Running the Application

### Start Backend Server

```bash
cd backend

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Run server
python main.py
```

Backend will be available at: `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

### Start Frontend Development Server

```bash
cd frontend

# Run development server
npm run dev
# or
yarn dev
```

Frontend will be available at: `http://localhost:5173`

### Access Application

Open your browser and navigate to:
```
http://localhost:5173
```

## 🔧 Configuration

### Backend Configuration

Edit `backend/main.py` to change:
- Server host and port
- CORS origins
- API endpoints

### Frontend Configuration

Create `frontend/.env` file:

```env
VITE_API_URL=http://localhost:8000
```

## 📦 Production Build

### Build Frontend

```bash
cd frontend
npm run build
# or
yarn build
```

Output will be in `frontend/dist/`

### Deploy Frontend

Serve the `dist` folder using:
- **Vercel**: `vercel deploy`
- **Netlify**: `netlify deploy`
- **Nginx**: Point to `dist` directory

### Deploy Backend

1. **Using Docker**:

```dockerfile
# Create Dockerfile in backend/
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
docker build -t euronation-backend .
docker run -p 8000:8000 euronation-backend
```

2. **Using Gunicorn**:

```bash
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

3. **Cloud Platforms**:
- **Heroku**: `git push heroku main`
- **Railway**: Connect GitHub repository
- **AWS EC2**: Deploy manually or use Elastic Beanstalk

## 🐛 Troubleshooting

### Issue: ModuleNotFoundError

```bash
# Ensure virtual environment is activated
pip install -r requirements.txt
```

### Issue: TensorFlow not installed

```bash
# For CPU:
pip install tensorflow

# For GPU (requires CUDA):
pip install tensorflow-gpu
```

### Issue: Microphone not working

- Check browser permissions
- Use HTTPS or localhost
- Test microphone in browser settings

### Issue: CORS errors

- Check CORS configuration in `backend/main.py`
- Ensure frontend URL is in `allow_origins`

### Issue: Model not found

- Train the model first using `train.py`
- Ensure `model.keras` and `labels.json` exist in `backend/training/`

### Issue: Low accuracy

- Check dataset quality
- Ensure balanced samples (100 per class)
- Increase training epochs
- Collect more diverse samples

## 📊 Performance Optimization

### Backend

1. **Use GPU for inference**:
```python
# Ensure TensorFlow uses GPU
import tensorflow as tf
print(tf.config.list_physical_devices('GPU'))
```

2. **Cache model in memory**: Already implemented in `ASRService`

3. **Use gunicorn with multiple workers** for production

### Frontend

1. **Code splitting**: Already configured in Vite
2. **Lazy loading**: Use React.lazy for route components
3. **Image optimization**: Compress images and use WebP
4. **CDN**: Serve static assets from CDN

## 🔒 Security

### Production Checklist

- [ ] Use environment variables for sensitive data
- [ ] Enable HTTPS
- [ ] Implement rate limiting
- [ ] Add input validation
- [ ] Sanitize file uploads
- [ ] Use secure headers
- [ ] Keep dependencies updated
- [ ] Implement authentication (if needed)

### CORS Configuration

For production, update `allow_origins` in `backend/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 📱 Browser Compatibility

### Supported Browsers

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### Required Features

- Web Audio API (for recording)
- MediaRecorder API (for audio capture)
- Fetch API (for HTTP requests)
- ES6+ JavaScript

## 📈 Monitoring

### Backend Health Check

```bash
curl http://localhost:8000/api/health
```

### Frontend Build Size

```bash
cd frontend
npm run build
du -sh dist/
```

### Model Performance

Check `backend/training/evaluation_results.json` for:
- Accuracy
- Precision
- Recall
- F1-score
- Confusion matrix

## 🆘 Support

### Documentation

- Backend API: `http://localhost:8000/docs`
- Training README: `backend/training/README.md`
- Main README: `README.md`

### Common Commands

```bash
# Backend
cd backend
python main.py                          # Start server
python training/train.py                # Train model
python training/evaluate.py             # Evaluate model

# Frontend
cd frontend
npm run dev                             # Development
npm run build                           # Production build
npm run preview                         # Preview build

# Both
git pull                                # Update code
pip install -r backend/requirements.txt # Update backend deps
npm install                             # Update frontend deps
```

## ✅ Verification

After setup, verify everything works:

1. ✅ Backend server starts without errors
2. ✅ Frontend loads at localhost:5173
3. ✅ Health check returns successful response
4. ✅ Can navigate between pages
5. ✅ ASR page shows input controls
6. ✅ TTS page generates speech
7. ✅ Dataset page shows statistics
8. ✅ Analytics page loads metrics

## 🎓 Academic Presentation

For university presentation:

1. **Demo Preparation**:
   - Train model beforehand
   - Prepare sample audio files
   - Test all features
   - Have backup screenshots

2. **Presentation Flow**:
   - Show homepage and overview
   - Demonstrate ASR with live recording
   - Show TTS generation
   - Display analytics and metrics
   - Explain architecture and methodology

3. **Talking Points**:
   - Dataset collection process
   - MFCC feature extraction
   - CNN architecture design
   - Model performance
   - Future improvements

---

**Good luck with your final project! 🎉**
