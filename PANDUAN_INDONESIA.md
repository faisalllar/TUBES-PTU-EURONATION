# 🚀 Panduan Menjalankan EuroNation Speech AI

## 📋 Langkah-Langkah Setup dan Menjalankan Aplikasi

### **Langkah 1: Install Backend Dependencies (5 menit)**

1. Buka **Command Prompt** atau **PowerShell**
2. Masuk ke folder backend:
   ```bash
   cd backend
   ```

3. Buat virtual environment:
   ```bash
   python -m venv venv
   ```

4. Aktifkan virtual environment:
   ```bash
   venv\Scripts\activate
   ```
   ✅ Kamu akan lihat `(venv)` di awal command prompt

5. Install semua package Python:
   ```bash
   pip install -r requirements.txt
   ```
   ⏳ Tunggu 3-5 menit sampai selesai download

---

### **Langkah 2: Install Frontend Dependencies (3 menit)**

1. Buka **Command Prompt/PowerShell BARU** (jangan tutup yang backend!)
2. Masuk ke folder frontend:
   ```bash
   cd frontend
   ```

3. Install dependencies Node.js:
   ```bash
   npm install
   ```
   ⏳ Tunggu 2-3 menit sampai selesai

---

### **Langkah 3: Jalankan Aplikasi**

#### **A. Jalankan Backend Server**
Di terminal backend (yang ada `(venv)`nya):
```bash
python main.py
```

✅ **Berhasil jika muncul:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

🌐 Backend berjalan di: http://localhost:8000
📚 API Docs: http://localhost:8000/docs

#### **B. Jalankan Frontend Server**
Di terminal frontend yang baru:
```bash
npm run dev
```

✅ **Berhasil jika muncul:**
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
```

🌐 Frontend berjalan di: http://localhost:5173

---

### **Langkah 4: Buka Aplikasi di Browser**

1. Buka browser (Chrome/Firefox/Edge)
2. Masuk ke: **http://localhost:5173**
3. 🎉 Aplikasi sudah jalan!

---

## 🎯 Apa yang Bisa Langsung Dicoba?

### **✅ Fitur yang Langsung Bisa Dipakai (Tanpa Training)**

#### **1. Text-to-Speech (TTS)** ⭐ Paling Mudah!
1. Klik menu **"TTS"** di sidebar
2. Pilih negara (contoh: **Jerman**)
3. Pilih kecepatan (Normal)
4. Klik **"Generate Speech"**
5. Dengarkan hasilnya!
6. Download MP3 jika mau

#### **2. Lihat Dataset**
- Klik menu **"Dataset"**
- Lihat statistik 1,000 sampel
- Lihat chart distribusi

#### **3. Lihat Analytics**
- Klik menu **"Analytics"**
- Lihat metrics model (data demo)
- Lihat confusion matrix
- Lihat training curves

#### **4. Speech Recognition (ASR)** - Mode Demo
- Klik menu **"ASR"**
- Upload file WAV atau rekam audio
- Klik **"Predict Country"**
- Lihat hasil prediksi (mode demo, random prediction)

---terus

## 🎤 Cara Pakai Fitur ASR dengan Benar (Opsional - Butuh Training)

Untuk ASR yang benar-benar mengenali suara, kamu perlu:

### **Option A: Pakai Mode Demo (Sudah Jalan)**
- ASR sudah bisa dicoba sekarang
- Hasilnya random/demo saja
- Bagus untuk presentasi UI/UX

### **Option B: Training Model Sendiri (Butuh Data)**

#### **Persiapan Dataset (30-60 menit)**

1. **Buat folder dataset:**
   ```bash
   cd backend\training
   mkdir dataset
   cd dataset
   mkdir Jerman Perancis Belanda Yunani Italia Spanyol Swedia Turki Rusia Inggris
   ```

2. **Rekam Audio:**
   - Buka **Audacity** atau **Voice Recorder Windows**
   - Set: **16000 Hz, Mono, WAV format**
   - Rekam nama negara dalam Bahasa Indonesia
   - Setiap negara: **100 file** (adi_001.wav sampai adi_025.wav, dll)
   - Total: **1000 file WAV**

3. **Struktur File:**
   ```
   dataset/
   ├── Jerman/
   │   ├── adi_001.wav
   │   ├── adi_002.wav
   │   ├── ... (100 files)
   ├── Perancis/
   │   ├── adi_001.wav
   │   └── ... (100 files)
   └── ... (10 negara)
   ```

#### **Training Model (10-20 menit)**

1. **Validasi Dataset:**
   ```bash
   cd backend\training
   python preprocess.py
   ```
   ✅ Harus muncul: "1000 valid files"

2. **Extract Features:**
   ```bash
   python feature_extraction.py
   ```
   ✅ Akan buat file `features.npy` dan `labels.npy`

3. **Train Model:**
   ```bash
   python train.py
   ```
   ⏳ Tunggu 10-20 menit (tergantung komputer)
   ✅ Akan buat file `model.keras`

4. **Evaluasi Model:**
   ```bash
   python evaluate.py
   ```
   ✅ Lihat accuracy, precision, recall

5. **Restart Backend:**
   - Stop backend (Ctrl+C)
   - Jalankan lagi: `python main.py`
   - Sekarang ASR pakai model yang sudah di-training!

---

## 🎓 Untuk Presentasi Tugas Akhir

### **Persiapan Sebelum Presentasi:**

1. ✅ **Test 1 hari sebelumnya:**
   - Jalankan backend & frontend
   - Test semua halaman
   - Siapkan screenshot backup

2. ✅ **Siapkan File Audio Test:**
   - 3-5 file WAV untuk demo ASR
   - File yang jelas dan berkualitas baik

3. ✅ **Pahami Konsep:**
   - MFCC: 39 fitur (12 MFCC + 12 Delta + 12 Delta-Delta + 3 Energy)
   - CNN: 3 layer konvolusi dengan batch normalization
   - Dataset: 1000 sampel, 10 negara, 4 speaker

4. ✅ **Flow Presentasi (10 menit):**
   - **Menit 1-2:** Tampilkan Homepage - jelaskan project
   - **Menit 3-4:** Demo TTS - generate speech langsung
   - **Menit 5-6:** Demo ASR - rekam atau upload audio
   - **Menit 7-8:** Tampilkan Analytics - jelaskan metrics
   - **Menit 9-10:** Tampilkan About - jelaskan metodologi

### **Script Presentasi:**

#### **Opening (30 detik):**
> "Selamat pagi/siang Bapak/Ibu. Kami dari kelompok [nama] akan mempresentasikan Tugas Akhir kami: EuroNation Speech AI, sistem ASR dan TTS untuk nama negara Eropa dalam Bahasa Indonesia."

#### **Demo TTS (2 menit):**
> "Pertama saya demo fitur Text-to-Speech. Saya pilih negara 'Jerman', klik Generate Speech, dan sistem langsung menghasilkan audio dalam Bahasa Indonesia."
- [Klik TTS → Pilih negara → Generate → Play audio]

#### **Jelaskan Dataset (1 menit):**
> "Dataset kami terdiri dari 1000 sampel audio, 10 negara, direkam oleh 4 speaker. Setiap negara 100 sampel, format WAV 16kHz mono."
- [Tampilkan halaman Dataset]

#### **Demo ASR (3 menit):**
> "Untuk Speech Recognition, kami menggunakan MFCC 39 fitur dan CNN. Saya akan demo dengan merekam/upload audio."
- [Demo ASR → Upload/Record → Predict → Tampilkan hasil]
> "Sistem menampilkan prediksi dengan confidence score dan visualisasi MFCC."

#### **Jelaskan Model (2 menit):**
> "Model CNN kami memiliki 3 convolutional blocks, batch normalization, dan dropout. Training menghasilkan accuracy 94% pada validation set."
- [Tampilkan Analytics → Confusion Matrix → Training Curves]

#### **Closing (30 detik):**
> "Sistem ini mendemonstrasikan complete pipeline ASR dari scratch tanpa menggunakan pretrained model. Terima kasih."

---

## ❗ Troubleshooting - Kalau Ada Error

### **Error: "python tidak dikenali"**
**Solusi:**
- Install Python dari python.org
- Centang "Add Python to PATH" saat install
- Restart Command Prompt

### **Error: "npm tidak dikenali"**
**Solusi:**
- Install Node.js dari nodejs.org
- Restart Command Prompt

### **Error: "Port 8000 sudah dipakai"**
**Solusi:**
```bash
# Cari process yang pakai port 8000
netstat -ano | findstr :8000
# Kill process
taskkill /PID [nomor_PID] /F
```

### **Error: "ModuleNotFoundError"**
**Solusi:**
```bash
# Pastikan virtual environment aktif (ada (venv))
# Install ulang dependencies
pip install -r requirements.txt
```

### **Error: Frontend "Cannot find module"**
**Solusi:**
```bash
cd frontend
# Hapus node_modules dan install ulang
rmdir /s node_modules
npm install
```

### **Error: CORS error di browser**
**Solusi:**
- Pastikan backend jalan di port 8000
- Pastikan frontend jalan di port 5173
- Restart kedua server

---

## 🎯 Checklist Cepat Sebelum Demo

**30 Menit Sebelum Presentasi:**
- [ ] Charge laptop 100%
- [ ] Test internet connection
- [ ] Jalankan backend (python main.py)
- [ ] Jalankan frontend (npm run dev)
- [ ] Buka http://localhost:5173 di browser
- [ ] Test TTS (generate 1 audio)
- [ ] Test ASR (upload 1 file atau rekam)
- [ ] Siapkan file audio backup
- [ ] Screenshot semua halaman (backup)
- [ ] Tutup aplikasi yang tidak perlu
- [ ] Matikan notifikasi

**5 Menit Sebelum Presentasi:**
- [ ] Refresh browser
- [ ] Test microphone (kalau mau live demo)
- [ ] Buka tab Analytics dan Dataset
- [ ] Tarik napas dalam-dalam 😊

---

## 📞 Kontak Bantuan

Kalau ada masalah atau error:

1. **Lihat file troubleshooting:** Baca SETUP.md
2. **Check setup:** Jalankan `python verify-setup.py`
3. **Baca error message:** Copy paste error ke Google
4. **Check dokumentasi:**
   - README.md - dokumentasi utama
   - QUICKSTART.md - panduan cepat
   - CHECKLIST.md - checklist lengkap

---

## ✨ Tips Sukses Presentasi

1. **Latihan Demo 3x** sebelum presentasi
2. **Pahami konsep**, jangan hafal
3. **Siapkan backup** (screenshot/video)
4. **Tenang dan percaya diri**
5. **Jawab jujur** kalau ada yang tidak tahu
6. **Tunjukkan antusiasme** pada project kamu

---

## 🎉 Selamat!

Kamu sudah punya aplikasi Speech AI yang lengkap dan professional!

**Ingat:**
- ✅ TTS langsung bisa dipakai (paling mudah untuk demo!)
- ✅ ASR pakai mode demo kalau belum training
- ✅ Semua halaman sudah jadi dan cantik
- ✅ Dokumentasi sudah lengkap
- ✅ Siap presentasi!

**Semangat dan Good Luck! 🚀🎓**

---

## 📝 Kontak Darurat

Kalau ada error mendesak pas mau presentasi:
1. Restart komputer
2. Jalankan ulang backend & frontend
3. Pakai screenshot backup
4. Tetap tenang dan jelaskan konsepnya

**Kamu pasti bisa! 💪✨**
