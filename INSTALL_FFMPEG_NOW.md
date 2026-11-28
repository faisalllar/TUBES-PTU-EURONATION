# ⚡ INSTALL FFMPEG - QUICK GUIDE

## 🎯 Error yang kamu alami sudah di-FIX!

Saya sudah update code di:
- ✅ `backend/services/asr_service.py`
- ✅ `backend/services/visualization_service.py`

**Tapi butuh install FFmpeg dulu!**

---

## 🚀 CARA INSTALL FFMPEG (PILIH SALAH SATU):

### **OPTION 1: Chocolatey (RECOMMENDED - Paling Mudah)**

1. **Buka PowerShell as Administrator**
   - Tekan `Win + X`
   - Pilih **"Windows PowerShell (Admin)"** atau **"Terminal (Admin)"**

2. **Install Chocolatey** (kalau belum punya):
   ```powershell
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   ```

3. **Install FFmpeg**:
   ```powershell
   choco install ffmpeg
   ```
   
4. **Verify**:
   ```powershell
   ffmpeg -version
   ```
   Harus muncul versi FFmpeg (misal: `ffmpeg version 6.0`)

5. **Restart terminal** (tutup dan buka lagi)

⏱️ **Total time: 5 menit**

---

### **OPTION 2: Manual Download**

1. **Download FFmpeg**:
   - Go to: https://www.gyan.dev/ffmpeg/builds/
   - Download: **ffmpeg-release-essentials.zip** (paling kecil, ~70MB)

2. **Extract**:
   - Extract zip file ke `C:\ffmpeg`
   - Struktur: `C:\ffmpeg\bin\ffmpeg.exe`

3. **Add to PATH**:
   - Tekan `Win + R` → ketik `sysdm.cpl` → Enter
   - Tab **"Advanced"** → **"Environment Variables"**
   - Di **"System variables"**, pilih **"Path"** → **"Edit"**
   - Klik **"New"** → tambahkan: `C:\ffmpeg\bin`
   - **OK** semua dialog

4. **Verify**:
   - Buka **Command Prompt baru**
   - Ketik: `ffmpeg -version`
   - Harus muncul versi FFmpeg

5. **Restart terminal**

⏱️ **Total time: 10 menit**

---

### **OPTION 3: Scoop Package Manager (Alternative)**

```powershell
# Install Scoop
iwr -useb get.scoop.sh | iex

# Install FFmpeg
scoop install ffmpeg

# Verify
ffmpeg -version
```

⏱️ **Total time: 5 menit**

---

## ✅ SETELAH INSTALL FFMPEG:

### **1. Restart Backend:**
```bash
# Stop backend (Ctrl+C di terminal backend)
cd backend
python main.py
```

### **2. Test Recording:**
1. Buka http://localhost:5173
2. Klik menu **ASR**
3. Klik **"Start Recording"**
4. Ucapkan: **"Belanda"**
5. Klik **"Stop Recording"**
6. Klik **"Predict Country"**

### **3. Expected Result:**
✅ **No error!**
✅ Prediction muncul
✅ Visualizations muncul

---

## 🔍 VERIFY FFMPEG INSTALLED:

Buka Command Prompt dan ketik:
```bash
ffmpeg -version
```

**Harus muncul:**
```
ffmpeg version 6.x.x-essentials_build
built with gcc 12.2.0 (Rev10, Built by MSYS2 project)
configuration: ...
```

**Kalau muncul:**
```
'ffmpeg' is not recognized as an internal or external command
```
→ FFmpeg belum ter-install atau belum di PATH.

---

## ⚠️ TROUBLESHOOTING:

### **Problem: "ffmpeg not recognized" after install**

**Solution:**
1. **Restart terminal** (WAJIB!)
2. Check PATH:
   ```powershell
   $env:Path -split ';' | Select-String ffmpeg
   ```
   Harus muncul path ke ffmpeg

3. Kalau tidak muncul → install ulang atau add to PATH manual

---

### **Problem: Chocolatey installation failed**

**Solution:**
- Pakai **OPTION 2** (Manual Download)
- Atau pakai **OPTION 3** (Scoop)

---

### **Problem: Backend still error after FFmpeg installed**

**Check:**
1. FFmpeg installed? → `ffmpeg -version`
2. Backend restarted? → Stop (Ctrl+C) dan run lagi
3. Terminal restarted? → Tutup terminal lama, buka baru

---

## 📝 QUICK CHECKLIST:

- [ ] FFmpeg downloaded/installed
- [ ] FFmpeg in PATH (verify dengan `ffmpeg -version`)
- [ ] Terminal restarted
- [ ] Backend restarted (`python main.py`)
- [ ] Test recording di http://localhost:5173

---

## 🎯 TIMELINE:

**SEKARANG (5-10 menit):**
1. Install FFmpeg (pilih option 1, 2, atau 3)
2. Restart terminal
3. Verify: `ffmpeg -version`

**KEMUDIAN (2 menit):**
1. Restart backend
2. Test recording
3. Beritahu saya hasilnya!

---

## 💡 WHY FFMPEG?

FFmpeg adalah **universal audio/video converter**:
- Browser record → WebM format
- Librosa need → WAV format
- FFmpeg convert → WebM → WAV

**Alternative tanpa FFmpeg:**
- Ubah browser recording ke WAV (tapi tidak semua browser support)
- Pakai pydub + libav (lebih kompleks)
- **Recommendation: Install FFmpeg** (easiest & most reliable)

---

## 🆘 KALAU MASIH BINGUNG:

**Install pakai Chocolatey (PALING MUDAH):**

```powershell
# 1. Buka PowerShell as Admin
# 2. Copy paste command ini (satu per satu):

# Install Chocolatey
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install FFmpeg
choco install ffmpeg -y

# Verify
ffmpeg -version
```

**Kalau muncul versi FFmpeg → DONE! ✅**

---

## 📞 BERITAHU SAYA:

Setelah install FFmpeg dan restart backend:
1. ✅ **Recording works (no error)** → Screenshot result, ambil foto untuk PPT!
2. ❌ **Still error** → Screenshot error, copy paste log, beritahu saya

---

**Let's fix this! Install FFmpeg sekarang! 🚀**
