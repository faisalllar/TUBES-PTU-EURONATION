# 🚀 Quick Start Guide

Get EuroNation Speech AI running in 5 minutes!

## Prerequisites
- Python 3.8+
- Node.js 16+
- Git

## Step 1: Install Dependencies (2 minutes)

### Backend
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

### Frontend
```bash
cd frontend
npm install
```

## Step 2: Run Without Training (1 minute)

The application works without a trained model using demo data!

### Start Backend
```bash
cd backend
python main.py
```
✅ Backend running at http://localhost:8000

### Start Frontend (new terminal)
```bash
cd frontend
npm run dev
```
✅ Frontend running at http://localhost:5173

## Step 3: Explore the App (2 minutes)

Open http://localhost:5173 in your browser and explore:

1. **Home** - Project overview
2. **TTS** - Try text-to-speech (works immediately!)
3. **Dataset** - View dataset structure
4. **Analytics** - See demo metrics
5. **About** - Read project details

## 🎤 To Use ASR (Optional)

### Option A: Use Demo Predictions
The ASR page works with demo predictions even without training!

### Option B: Train Your Own Model

1. **Prepare Dataset** (30 minutes)
   ```bash
   cd backend/training
   mkdir -p dataset/{Jerman,Perancis,Belanda,Yunani,Italia,Spanyol,Swedia,Turki,Rusia,Inggris}
   ```
   Record 100 WAV files per country (16kHz, mono)

2. **Train Model** (10-20 minutes)
   ```bash
   python preprocess.py          # Validate dataset
   python feature_extraction.py  # Extract MFCC features
   python train.py              # Train CNN model
   python evaluate.py           # Evaluate performance
   ```

3. **Restart Backend**
   ```bash
   cd backend
   python main.py
   ```
   Now ASR uses your trained model!

## 📱 Test the Features

### Text-to-Speech (TTS)
1. Go to TTS page
2. Select a country (e.g., "Jerman")
3. Click "Generate Speech"
4. Listen and download!

### Speech Recognition (ASR)
1. Go to ASR page
2. Record or upload a WAV file
3. Click "Predict Country"
4. See predictions with visualizations!

### ASR → TTS Pipeline
1. Go to ASR → TTS page
2. Upload audio
3. Click "Start Pipeline"
4. Watch the full workflow!

## 🎯 For University Presentation

### Before Presentation
1. ✅ Run both servers
2. ✅ Test all features
3. ✅ Prepare sample audio files
4. ✅ Have backup screenshots

### Demo Flow
1. Show **Home** - Explain project goals
2. Show **Dataset** - Explain data collection
3. Demo **TTS** - Generate speech live
4. Demo **ASR** - Recognize speech live
5. Show **Analytics** - Explain model performance
6. Show **About** - Summarize methodology

### Talking Points
- ✅ Built from scratch (no pre-trained models)
- ✅ 39 MFCC dynamic features
- ✅ CNN architecture with 3 conv blocks
- ✅ 1,000 samples across 10 countries
- ✅ Modern web interface with Apple design
- ✅ Complete end-to-end pipeline

## 🆘 Troubleshooting

### Backend won't start
```bash
# Check Python version
python --version  # Should be 3.8+

# Reinstall dependencies
pip install -r requirements.txt
```

### Frontend won't start
```bash
# Check Node version
node --version  # Should be 16+

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### "TensorFlow not found"
```bash
# Backend works without TensorFlow (uses mock predictions)
# To install:
pip install tensorflow
```

### CORS errors
- Make sure backend is running on port 8000
- Frontend proxy is configured in vite.config.js

## 📊 What Works Without Training?

✅ **Fully Functional:**
- Text-to-Speech (TTS)
- All visualizations
- Dataset statistics
- Analytics (demo data)
- About page

⚠️ **Demo Mode:**
- ASR (uses mock predictions)

🎓 **Need Training:**
- Real ASR predictions
- Actual model metrics

## ✨ Tips for Best Results

### Recording Audio
- Use quiet environment
- Speak clearly in Indonesian
- Keep 10-15cm from microphone
- Maintain consistent volume

### Training Model
- Ensure 100 samples per country
- Use same microphone for all recordings
- Check audio quality before training
- GPU recommended but not required

### Presentation
- Practice demo beforehand
- Have backup recordings ready
- Prepare to explain MFCC and CNN
- Show code if asked

## 🎉 You're Ready!

The application is now running and ready for exploration or presentation!

### Next Steps:
1. 📖 Read [SETUP.md](SETUP.md) for detailed setup
2. 🏗️ Read [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for architecture
3. 📝 Read [README.md](README.md) for complete documentation
4. 🎓 Read [backend/training/README.md](backend/training/README.md) for training details

**Need help?** Check the troubleshooting sections in SETUP.md

**Good luck with your presentation! 🚀**
