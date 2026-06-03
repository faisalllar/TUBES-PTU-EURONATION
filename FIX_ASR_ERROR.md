# 🔧 Fix ASR Error - Panduan Lengkap

## ✅ Yang Sudah Diperbaiki:

1. **Path Model**: Sekarang menggunakan absolute path
2. **Error Logging**: Backend akan tampilkan error detail
3. **Debug Info**: Backend akan print info saat load model

---

## 🚀 CARA RESTART BACKEND (PENTING!)

### **Langkah 1: Stop Backend**

Di terminal backend, tekan **`Ctrl + C`**

### **Langkah 2: Restart Backend dengan Debug**

```bash
cd backend
venv\Scripts\activate
python main.py
```

### **Langkah 3: Perhatikan Log Startup**

**Kalau berhasil, akan muncul:**
```
Looking for model at: C:\Users\...\backend\training\model.keras
Looking for labels at: C:\Users\...\backend\training\labels.json
Loading model...
✓ ASR Model loaded successfully
  Model classes: ['Jerman', 'Perancis', 'Belanda', ...]
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Kalau gagal, akan muncul:**
```
❌ Model not found at: ...
   TensorFlow available: True/False
   Model exists: True/False
   Labels exists: True/False
```

---

## 🧪 CARA TEST ASR

### **Test 1: Upload File WAV dari Dataset**

1. **Buka browser**: http://localhost:5173
2. **Klik menu "ASR"**
3. **Klik "Choose WAV File"**
4. **Pilih file** dari `backend\training\dataset\Jerman\` (contoh)
5. **Klik "Predict Country"**
6. **Lihat hasil**

**Expected Result:**
- Prediksi: Jerman (atau negara sesuai file)
- Confidence: 70-99%
- Top-3 predictions konsisten

### **Test 2: Record Audio**

**Masalah Recording:**
Recording membutuhkan:
- ✅ Browser support (Chrome/Edge recommended)
- ✅ Microphone permission
- ✅ HTTPS atau localhost

**Cara Fix Recording:**

1. **Buka Chrome Developer Tools** (F12)
2. **Klik tab "Console"**
3. **Coba record** lagi
4. **Lihat error message** di console

**Common Issues:**
- "NotAllowedError" → Izinkan microphone
- "NotSupportedError" → Pakai Chrome/Edge
- "Prediction failed" → Lihat backend log

---

## 🔍 TROUBLESHOOTING

### Problem 1: "Prediction failed" - Check Backend Log

**Di terminal backend**, lihat error detail:

```
❌ Prediction Error: ...
```

**Common Errors:**

#### Error: "No module named 'tensorflow'"
**Solusi:**
```bash
pip install tensorflow
```

#### Error: "Cannot load model"
**Solusi:**
```bash
# Cek file model
cd backend\training
dir model.keras

# Kalau tidak ada, training ulang
python train.py
```

#### Error: "Audio file cannot be loaded"
**Solusi:**
- Pastikan file WAV, 16kHz, mono
- Coba file lain dari dataset

### Problem 2: Prediksi Masih Random

**Cek di backend log:**
```
✓ ASR Model loaded successfully
```

**Kalau tidak muncul:**

1. **Cek path file:**
   ```bash
   cd backend
   python -c "import os; print(os.path.abspath('training/model.keras'))"
   ```

2. **Cek TensorFlow:**
   ```bash
   python -c "import tensorflow as tf; print(tf.__version__)"
   ```

3. **Test manual:**
   ```bash
   cd backend\training
   python inference.py --audio dataset\Jerman\[nama_file].wav
   ```

### Problem 3: Recording Error

**Browser Compatibility:**
- ✅ Chrome 90+
- ✅ Edge 90+
- ⚠️ Firefox (kadang bermasalah)
- ❌ IE (tidak support)

**Solusi:**
1. Pakai **Chrome**
2. Allow microphone permission
3. Refresh page (Ctrl + Shift + R)
4. Coba upload file dulu (lebih reliable)

---

## 🎯 TEST COMMAND (Manual)

Kalau web masih error, test model langsung:

```bash
cd backend\training

# Test 1: Check model exists
dir model.keras

# Test 2: Check labels
type labels.json

# Test 3: Test inference manual
python inference.py --audio dataset\Jerman\[nama_file].wav

# Test 4: Check TensorFlow
python -c "import tensorflow as tf; print('TF Version:', tf.__version__)"
```

---

## 📝 CHECKLIST DEBUGGING

Lakukan satu per satu:

- [ ] Stop backend (Ctrl+C)
- [ ] Restart backend dengan `python main.py`
- [ ] Lihat log: "✓ ASR Model loaded successfully"
- [ ] Refresh browser (Ctrl+Shift+R)
- [ ] Test upload file WAV
- [ ] Lihat hasil prediksi
- [ ] Check backend terminal untuk error

---

## 🎤 ALTERNATIF: Pakai Upload File Dulu

Untuk presentasi, **lebih aman pakai upload file** daripada recording:

**Keuntungan:**
- ✅ Lebih stabil
- ✅ Bisa pilih file berkualitas baik
- ✅ Tidak ada masalah permission
- ✅ Hasil konsisten

**Cara:**
1. Siapkan 5-10 file WAV test
2. Upload satu per satu
3. Tunjukkan hasil prediksi
4. Bandingkan dengan file lain

---

## 🎓 UNTUK PRESENTASI

**Kalau recording masih error:**

> "Untuk demo, saya akan menggunakan file audio yang sudah kami rekam sebelumnya karena lebih reliable untuk presentasi."

**Demo flow:**
1. Tampilkan file di folder dataset
2. Upload ke web
3. Tunjukkan prediksi
4. Tunjukkan visualisasi MFCC
5. Upload file negara lain, bandingkan hasil

**Ini tetap impressive!** 🎯

---

## 📞 NEXT STEPS

1. **Restart backend** sekarang
2. **Lihat log** apakah model loaded
3. **Test upload file** dari dataset
4. **Screenshot** hasil yang berhasil
5. **Siapkan 5 file** untuk demo presentasi

---

**Kamu pasti bisa! Good luck! 🚀**
