# Audit Ringkas Proyek — 29 November 2026

Dokumen ini menyimpan hasil audit awal sebelum cleanup. Tidak ada perubahan kode yang dilakukan sebagai bagian dari audit ini.

## Ringkasan

Kode inti aplikasi digunakan: seluruh halaman React terdaftar pada router, klien API ASR/TTS/dataset/analytics dipakai, dan utilitas MFCC digunakan oleh training, inference, serta backend ASR. Temuan di bawah adalah kandidat pengurangan atau perapian; jangan dihapus tanpa keputusan produk/presentasi.

## Temuan prioritas

### 1. Model checkpoint terbaik belum dipakai runtime — prioritas tinggi

- `backend/training/train.py` menulis `best_model.keras` dengan `ModelCheckpoint(save_best_only=True)`.
- `backend/services/asr_service.py` hanya memuat `model.keras`.
- Kedua file model berbeda, sehingga backend dapat menjalankan model epoch terakhir alih-alih checkpoint dengan validasi terbaik.

Keputusan yang diperlukan: gunakan `best_model.keras` untuk runtime, atau tetapkan `model.keras` sebagai satu-satunya artefak produksi lalu hapus checkpoint setelah proses training selesai.

### 2. Payload visualisasi berlebih untuk UI saat ini — prioritas sedang

Backend menghitung dan mengirim lima visualisasi:

- waveform
- spectrogram
- mel spectrogram
- MFCC
- MFCC dynamic

Halaman ASR hanya merender `waveform` dan `mfcc_dynamic`. Tiga payload lain (`spectrogram`, `mel_spectrogram`, `mfcc`) tidak dikonsumsi frontend saat ini. Bila endpoint ini hanya untuk UI, tiga kalkulasi tersebut dapat dihapus atau dibuat opsional. Pertahankan jika API sengaja disediakan untuk konsumen eksternal/presentasi teknis.

### 3. Opsi suara TTS belum memiliki efek — prioritas sedang

Frontend menyediakan pilihan `male`/`female` dan mengirim parameter `voice`, tetapi service gTTS tidak menggunakannya. Pilih salah satu:

- implementasikan pemilihan suara yang nyata; atau
- hapus pilihan suara dan parameter agar UI tidak menyiratkan fitur yang belum tersedia.

### 4. Cleanup aman berukuran kecil — prioritas rendah

- Dependency `clsx` ada di `frontend/package.json`, tetapi tidak dipakai source frontend.
- `Optional` di `backend/main.py` tidak digunakan.
- `librosa.display` di `backend/services/visualization_service.py` tidak digunakan.
- Default export Axios di `frontend/src/services/api.js` tidak diimpor internal.
- `healthAPI.getCountries()` serta endpoint `/api/countries` tidak dipanggil oleh frontend internal.
- `AnimatePresence` yang membungkus `<Routes>` belum menghasilkan exit animation karena halaman tidak memasang prop `exit`.

Item API mungkin tetap bernilai bila endpoint akan dipakai di luar UI, jadi jangan hapus otomatis.

## Artefak dan dokumentasi

- `backend/training/` adalah pipeline offline, bukan dead code. File dataset, fitur `.npy`, model, dan evaluasi tetap dibutuhkan untuk retraining, evaluasi, atau bukti presentasi.
- Gambar evaluasi (`confusion_matrix.png`, `per_class_metrics.png`, `training_curves.png`) tidak dibaca UI, tetapi berguna sebagai artefak laporan/presentasi.
- Berkas Markdown operasional seperti `FIX_*.md`, `INSTALL_*.md`, `*_READY.md`, dan `ACTION_NOW.md` tidak direferensikan dokumen lain. Kandidatnya adalah dipindahkan ke `docs/archive/`, bukan langsung dihapus.

## Reproduksibilitas Git

`.gitignore` saat ini mengecualikan dataset, model, hasil training, `frontend/dist`, dan `frontend/package-lock.json`. Akibatnya, clone repository saja belum cukup untuk menjalankan ASR dengan model yang sama atau memasang dependency Node secara benar-benar terkunci. Ini tampak disengaja karena ukuran artefak, namun perlu dokumentasi cara memperoleh artefak tersebut atau tempat penyimpanan terpisah.

## Validasi yang sudah dilakukan

- Kompilasi seluruh Python backend berhasil dengan `compileall`.
- Pemetaan impor dan referensi source dilakukan secara statis.
- Perintah lint frontend belum dapat berjalan karena konfigurasi ESLint belum ada, meski script `lint` tercantum pada `frontend/package.json`.

## Tindak lanjut yang disarankan

1. Putuskan model produksi yang harus dipakai.
2. Putuskan apakah endpoint visualisasi perlu menyimpan tiga payload tambahan.
3. Rapikan cleanup aman dan perbaiki konfigurasi lint.
4. Pisahkan dokumentasi aktif dari dokumentasi historis.
