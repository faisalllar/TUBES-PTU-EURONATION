# ⚡ INSTALL FFMPEG - CARA MANUAL (NO ADMIN NEEDED!)

## 🎯 Cara Termudah Tanpa Perlu Admin Rights

---

## 📥 STEP 1: Download FFmpeg (2 menit)

1. **Buka link ini di browser:**
   ```
   https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip
   ```
   
   Atau go to: https://www.gyan.dev/ffmpeg/builds/ → download **ffmpeg-release-essentials.zip**

2. **File size:** ~70 MB

3. **Save ke:** Downloads folder

⏱️ **Time: 1-2 menit** (tergantung internet)

---

## 📂 STEP 2: Extract FFmpeg (1 menit)

1. **Buka Downloads folder**

2. **Right-click** `ffmpeg-release-essentials.zip`

3. **"Extract All..."** → Extract to: `C:\ffmpeg`
   
   **ATAU** kalau tidak bisa extract ke C:\, extract ke folder apapun (misal `C:\Users\USER\ffmpeg`)

4. **Struktur folder setelah extract:**
   ```
   C:\ffmpeg\
   └── bin\
       ├── ffmpeg.exe  ← This is what we need!
       ├── ffplay.exe
       └── ffprobe.exe
   ```

---

## 🔧 STEP 3: Add FFmpeg to PATH (3 menit)

### **Cara 1: Via Environment Variables (Recommended)**

1. **Tekan `Win + R`** (tombol Windows + R)

2. **Ketik:** `sysdm.cpl` → **Enter**

3. **Tab "Advanced"** → Klik **"Environment Variables"**

4. **Di bagian "User variables for USER"** (bagian atas):
   - Cari variable bernama **"Path"**
   - Klik **"Path"** → Klik **"Edit"**

5. **Klik "New"** → Tambahkan path FFmpeg:
   ```
   C:\ffmpeg\bin
   ```
   
   **Atau** kalau extract di tempat lain, sesuaikan path-nya.

6. **Klik "OK"** di semua dialog

7. **RESTART terminal/PowerShell** (tutup yang lama, buka yang baru)

---

### **Cara 2: Via PowerShell (Alternative)**

Kalau cara 1 bingung, jalankan command ini di PowerShell:

```powershell
# Add FFmpeg to User PATH (no admin needed)
[Environment]::SetEnvironmentVariable(
    "Path",
    [Environment]::GetEnvironmentVariable("Path", "User") + ";C:\ffmpeg\bin",
    "User"
)
```

Kemudian **restart PowerShell**.

---

## ✅ STEP 4: Verify Installation

**Buka PowerShell BARU** (restart dulu yang lama), kemudian:

```powershell
ffmpeg -version
```

### **Expected Output:**
```
ffmpeg version 6.1.1-essentials_build-www.gyan.dev Copyright (c) 2000-2023 the FFmpeg developers
built with gcc 12.2.0 (Rev10, Built by MSYS2 project)
configuration: --enable-gpl --enable-version3 ...
```

### **Jika muncul error:**
```
ffmpeg : The term 'ffmpeg' is not recognized...
```
→ **PATH belum ter-update**. Pastikan:
1. Extract location benar (`C:\ffmpeg\bin\ffmpeg.exe` exists)
2. PATH sudah ditambahkan
3. **Terminal sudah di-restart** (tutup dan buka lagi)

---

## 🚀 STEP 5: Restart Backend dan Test

### **1. Restart Backend:**

```powershell
# Di terminal backend (yang lagi running main.py)
# Tekan Ctrl+C untuk stop

# Kemudian jalankan lagi:
cd backend
python main.py
```

**Tunggu sampai:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

---

### **2. Test Recording:**

1. **Buka browser:** http://localhost:5173

2. **Klik menu "ASR"**

3. **Klik "Start Recording"**

4. **Ucapkan nama negara:** "Belanda" atau "Inggris"

5. **Klik "Stop Recording"**

6. **Klik "Predict Country"**

---

### **3. Expected Result:**

✅ **SUCCESS:**
- Prediction muncul (misal: "Belanda" - 72% confidence)
- Visualization muncul (waveform + MFCC heatmap)
- No error popup!

❌ **Jika masih error:**
- Check backend log (terminal backend)
- Harus ada tulisan:
  ```
  ✓ Converted WebM to WAV: C:\Users\USER\AppData\Local\Temp\..._converted.wav
  ```
- Kalau tidak ada → FFmpeg belum ter-detect, check PATH lagi

---

## 🔍 TROUBLESHOOTING:

### **Problem 1: "ffmpeg not recognized" after adding to PATH**

**Solution:**
1. **Verify file exists:**
   ```powershell
   Test-Path C:\ffmpeg\bin\ffmpeg.exe
   ```
   Harus return `True`

2. **Check PATH:**
   ```powershell
   $env:Path -split ';' | Select-String ffmpeg
   ```
   Harus muncul `C:\ffmpeg\bin`

3. **Restart PowerShell** (WAJIB!)

4. **Test lagi:** `ffmpeg -version`

---

### **Problem 2: Cannot extract to C:\**

**Solution:**
Extract ke folder lain, misal:
- `C:\Users\USER\ffmpeg`
- `D:\ffmpeg`

Kemudian update PATH sesuai lokasi extract.

---

### **Problem 3: Recording still error after FFmpeg installed**

**Check Backend Log:**

Di terminal backend, cari tulisan:
```
✓ Converted WebM to WAV: ...
```

**Jika ada** → FFmpeg working! Error mungkin dari hal lain.

**Jika tidak ada dan muncul:**
```
❌ Error converting WebM to WAV: ...
```
→ FFmpeg not found. Check:
1. `ffmpeg -version` works?
2. Backend restarted?
3. Terminal restarted?

---

## 📝 QUICK CHECKLIST:

Step by step:
- [ ] Download `ffmpeg-release-essentials.zip` (70MB)
- [ ] Extract to `C:\ffmpeg`
- [ ] Verify `C:\ffmpeg\bin\ffmpeg.exe` exists
- [ ] Add `C:\ffmpeg\bin` to PATH (Environment Variables)
- [ ] Restart PowerShell
- [ ] Test: `ffmpeg -version` (harus muncul versi)
- [ ] Restart backend (`python main.py`)
- [ ] Test recording di http://localhost:5173
- [ ] ✅ No error → SUCCESS!

---

## 🎯 ALTERNATIF: Portable FFmpeg (Paling Simpel!)

Kalau add to PATH susah, bisa langsung copy ffmpeg.exe ke project folder:

```powershell
# Copy ffmpeg.exe to backend folder
Copy-Item C:\ffmpeg\bin\ffmpeg.exe -Destination backend\ffmpeg.exe
```

Kemudian edit `backend/services/asr_service.py` dan `visualization_service.py`:

**Find line:**
```python
subprocess.run([
    'ffmpeg', '-i', webm_path,
```

**Replace dengan:**
```python
import os
ffmpeg_path = os.path.join(os.path.dirname(__file__), '..', 'ffmpeg.exe')
subprocess.run([
    ffmpeg_path, '-i', webm_path,
```

Restart backend dan test!

---

## 💡 TIPS:

**Extract location tidak harus C:\ffmpeg**, bisa dimana saja asal:
1. Path-nya benar di Environment Variables
2. Folder `bin\ffmpeg.exe` ada

**Examples lokasi yang OK:**
- `C:\ffmpeg\bin`
- `C:\Users\USER\ffmpeg\bin`
- `D:\tools\ffmpeg\bin`
- `C:\Program Files\ffmpeg\bin`

Yang penting di PATH add: `[lokasi]\bin`

---

## ⏱️ TOTAL TIME:

- Download: 1-2 menit
- Extract: 30 detik
- Add to PATH: 1 menit
- Test: 1 menit

**Total: 5 menit** 🚀

---

## 📞 BERITAHU SAYA:

Setelah selesai install dan test:

✅ **Jika berhasil:**
- "Recording works! No error!"
- Screenshot hasil prediction untuk PPT!

❌ **Jika masih error:**
- Screenshot error
- Output dari `ffmpeg -version`
- Backend log (copy paste)

---

**Let's do this! Download FFmpeg sekarang! 🚀**
