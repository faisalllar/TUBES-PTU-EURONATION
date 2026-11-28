# 🎙️ FIX: WebM Recording Error - SOLVED!

## ❌ Error yang Muncul:
```
soundfile.LibsndfileError: Error opening 'C:\\Users\\USER\\AppData\\Local\\Temp\\tmpm8c9h641.webm': Format not recognised.
```

## 🔍 Root Cause:
- Browser merekam audio dalam format **WebM** (default format)
- **Librosa** tidak bisa load file WebM secara langsung
- Perlu convert WebM → WAV sebelum processing

---

## ✅ SOLUTION IMPLEMENTED:

Saya sudah **fix 2 files** di backend:

### 1️⃣ `backend/services/asr_service.py`
- ✅ Added `_convert_webm_to_wav()` method
- ✅ Auto-convert WebM to WAV sebelum extract MFCC features

### 2️⃣ `backend/services/visualization_service.py`
- ✅ Added `_convert_webm_to_wav()` method
- ✅ Auto-convert WebM to WAV sebelum generate visualizations

**Conversion method:**
1. Try using **pydub** (Python library)
2. If pydub fails → fallback to **ffmpeg** (system command)

---

## 🚀 CARA APPLY FIX:

### **STEP 1: Install FFmpeg (REQUIRED)**

FFmpeg diperlukan untuk convert WebM → WAV.

#### **Windows (Pakai Chocolatey):**
```powershell
# Install Chocolatey dulu (kalau belum punya)
# Run PowerShell as Administrator, kemudian:
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install FFmpeg
choco install ffmpeg
```

#### **Windows (Manual Download):**
1. Download FFmpeg: https://www.gyan.dev/ffmpeg/builds/
2. Extract ke `C:\ffmpeg`
3. Add to PATH:
   - Open "Environment Variables"
   - Edit "Path" variable
   - Add `C:\ffmpeg\bin`
4. Restart terminal

#### **Verify FFmpeg Installed:**
```bash
ffmpeg -version
```
Harus muncul versi FFmpeg.

---

### **STEP 2: Restart Backend**

```bash
# Stop backend (Ctrl+C)
cd backend
python main.py
```

Tunggu sampai backend running di http://localhost:8000

---

### **STEP 3: Test Recording**

1. Buka http://localhost:5173
2. Klik menu **ASR**
3. Klik **"Start Recording"**
4. Ucapkan nama negara (misal: **"Belanda"**)
5. Klik **"Stop Recording"**
6. Klik **"Predict Country"**

### ✅ **Expected Result:**
- ✅ Recording berhasil
- ✅ Prediction muncul (misal: "Belanda" dengan confidence 70%)
- ✅ Visualizations muncul (waveform + MFCC heatmap)
- ✅ **NO ERROR!**

---

## 🔧 TECHNICAL DETAILS:

### **Conversion Process:**

**Method 1: Pydub (Primary)**
```python
from pydub import AudioSegment

audio = AudioSegment.from_file(webm_path, format="webm")
audio = audio.set_frame_rate(16000).set_channels(1)  # 16kHz mono
audio.export(wav_path, format="wav")
```

**Method 2: FFmpeg (Fallback)**
```bash
ffmpeg -i input.webm -ar 16000 -ac 1 output.wav
```

### **Where Conversion Happens:**

1. **Browser records** → saves as `.webm`
2. **Frontend uploads** webm file to backend
3. **Backend receives** webm in `/api/predict` or `/api/visualize`
4. **Service checks** if file ends with `.webm`
5. **Auto-converts** WebM → WAV (16kHz mono)
6. **Librosa loads** the converted WAV file
7. **Proceeds** with feature extraction / visualization

---

## ⚠️ TROUBLESHOOTING:

### **Problem 1: "FFmpeg not found"**

**Symptom:**
```
❌ Error converting WebM to WAV
❌ FFmpeg conversion also failed
```

**Solution:**
1. Install FFmpeg (see STEP 1 above)
2. Restart terminal (so PATH updated)
3. Verify: `ffmpeg -version`
4. Restart backend

---

### **Problem 2: "Pydub can't find FFmpeg"**

**Symptom:**
```
pydub.exceptions.CouldntDecodeError: Decoding failed. ffmpeg returned error code: 1
```

**Solution:**
Set FFmpeg path explicitly in backend:

Edit `backend/main.py` (top of file):
```python
import os
# Set FFmpeg path (adjust path to your installation)
os.environ["PATH"] += os.pathsep + r"C:\ffmpeg\bin"
```

Then restart backend.

---

### **Problem 3: Recording still fails after fix**

**Check:**
1. ✅ Backend restarted?
2. ✅ FFmpeg installed and in PATH?
3. ✅ Browser console errors (F12)?

**Debug:**
```bash
# Check backend logs
# Should see:
✓ Converted WebM to WAV: /path/to/file_converted.wav
```

If you see:
```
❌ Error converting WebM to WAV: ...
```
Then FFmpeg not properly installed.

---

### **Problem 4: "Permission denied" when converting**

**Solution:**
Run backend with admin privileges (right-click → Run as Administrator).

Or change temp directory:
```python
# In backend/main.py
import tempfile
tempfile.tempdir = "C:/temp"  # writable directory
```

---

## 📊 BEFORE vs AFTER:

### **BEFORE (Error):**
```
Browser → Record → Save as WebM
          ↓
Backend → Receive WebM
          ↓
Librosa → load(webm_file)
          ↓
        ❌ ERROR: Format not recognised
```

### **AFTER (Fixed):**
```
Browser → Record → Save as WebM
          ↓
Backend → Receive WebM → Convert to WAV (16kHz mono)
          ↓
Librosa → load(wav_file)
          ↓
        ✅ SUCCESS: Extract MFCC features
```

---

## ✅ CHECKLIST:

**Apply Fix:**
- [x] Code updated in `asr_service.py` ✅
- [x] Code updated in `visualization_service.py` ✅
- [ ] FFmpeg installed
- [ ] Backend restarted
- [ ] Recording tested

**After Testing:**
- [ ] Recording works (no error)
- [ ] Prediction shows result
- [ ] Visualizations show (waveform, MFCC)
- [ ] Can record multiple times

---

## 🎯 NEXT STEPS:

1. **Install FFmpeg** (STEP 1)
2. **Restart backend** (STEP 2)
3. **Test recording** (STEP 3)
4. **Beritahu saya hasilnya!**

---

## 📝 ALTERNATIVE: Use WAV Format (If FFmpeg Installation Fails)

Kalau install FFmpeg susah, bisa ubah frontend untuk record langsung ke WAV:

**Edit `frontend/src/pages/ASRPage.jsx`:**
```javascript
// Change line ~38-39
const blob = new Blob(chunksRef.current, { type: 'audio/wav' })
const file = new File([blob], 'recording.wav', { type: 'audio/wav' })
```

**Trade-off:**
- ✅ No FFmpeg needed
- ❌ Recording size lebih besar (WAV uncompressed)
- ❌ Mungkin tidak support di semua browser

**Recommendation:** Install FFmpeg lebih baik (universal solution).

---

## 🆘 NEED HELP?

Kalau masih error setelah install FFmpeg dan restart backend:

1. Screenshot error message
2. Copy paste backend log
3. Beritahu saya
4. Saya akan debug lebih lanjut

---

**Fix sudah ready! Tinggal install FFmpeg dan restart backend! 🚀**
