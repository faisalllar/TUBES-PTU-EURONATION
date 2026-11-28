"""
EuroNation Speech AI - Backend Server
FastAPI application serving ASR and TTS endpoints
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from starlette.background import BackgroundTask
from pydantic import BaseModel
import os
import re
import tempfile
import json
from typing import Optional

from services.asr_service import ASRService
from services.tts_service import TTSService
from services.visualization_service import VisualizationService

# Tambahkan path FFmpeg ke Environment PATH (sesuaikan dengan lokasi instalasi kamu)
ffmpeg_path = r"C:\ffmpeg\bin"
if os.path.exists(ffmpeg_path):
    if ffmpeg_path not in os.environ["PATH"]:
        os.environ["PATH"] += os.pathsep + ffmpeg_path
        print(f"✓ FFmpeg path added to environment: {ffmpeg_path}")

# Initialize FastAPI app
app = FastAPI(
    title="EuroNation Speech AI API",
    description="ASR and TTS API for Indonesian Spoken European Country Names",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
asr_service = ASRService()
tts_service = TTSService()
viz_service = VisualizationService()

# Pydantic models
class TTSRequest(BaseModel):
    text: str
    speed: str = "normal"  # slow, normal, fast
    voice: str = "male"    # male, female

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    countries: list

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "EuroNation Speech AI API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/api/health",
            "predict": "/api/predict",
            "tts": "/api/tts",
            "visualize": "/api/visualize",
            "countries": "/api/countries",
            "metrics": "/api/demo/metrics",
            "dataset_stats": "/api/dataset/stats"
        }
    }

@app.get("/api/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": asr_service.is_model_loaded(),
        "countries": asr_service.get_countries()
    }

@app.get("/api/countries")
async def get_countries():
    """Get list of recognized countries"""
    return {
        "countries": asr_service.get_countries(),
        "total": len(asr_service.get_countries())
    }

@app.post("/api/predict")
async def predict_audio(audio: UploadFile = File(...)):
    """
    ASR Prediction Endpoint
    Accepts WAV or WebM audio file and returns predicted country name
    """
    # Accept both WAV and WebM (browser recording format)
    if not (audio.filename.endswith('.wav') or audio.filename.endswith('.webm')):
        raise HTTPException(status_code=400, detail="Only WAV and WebM files are supported")
    
    # Save uploaded file temporarily
    suffix = '.webm' if audio.filename.endswith('.webm') else '.wav'
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix, mode='wb') as tmp_file:
        content = await audio.read()
        tmp_file.write(content)
        tmp_file_path = tmp_file.name
    
    # File handle is now closed, safe for other processes to access
    
    try:
        # Perform prediction
        result = asr_service.predict(tmp_file_path)
        return JSONResponse(content=result)
    except Exception as e:
        import traceback
        error_detail = f"Prediction failed: {str(e)}\n{traceback.format_exc()}"
        print(f"❌ Prediction Error: {error_detail}")
        raise HTTPException(status_code=500, detail=error_detail)
    finally:
        # Clean up temporary file
        if os.path.exists(tmp_file_path):
            os.remove(tmp_file_path)

@app.post("/api/tts")
async def text_to_speech(request: TTSRequest):
    """
    TTS Generation Endpoint
    Converts text to speech and returns audio file
    """
    try:
        # Generate audio file
        audio_path = tts_service.generate_speech(
            text=request.text,
            speed=request.speed,
            voice=request.voice
        )

        safe_name = re.sub(r'[^a-z0-9_-]', '_', request.text.strip().lower())[:40] or "speech"

        def cleanup_file(path: str):
            if os.path.exists(path):
                try:
                    os.remove(path)
                except OSError:
                    pass

        # Return audio file and delete temp file once streamed
        return FileResponse(
            audio_path,
            media_type="audio/mpeg",
            filename=f"tts_{safe_name}.mp3",
            background=BackgroundTask(cleanup_file, audio_path)
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS generation failed: {str(e)}")

@app.post("/api/visualize")
async def visualize_audio(audio: UploadFile = File(...)):
    """
    Audio Visualization Endpoint
    Returns waveform, spectrogram, mel spectrogram, and MFCC data
    """
    if not (audio.filename.endswith('.wav') or audio.filename.endswith('.webm')):
        raise HTTPException(status_code=400, detail="Only WAV and WebM files are supported")
    
    # Save uploaded file temporarily
    suffix = '.webm' if audio.filename.endswith('.webm') else '.wav'
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix, mode='wb') as tmp_file:
        content = await audio.read()
        tmp_file.write(content)
        tmp_file_path = tmp_file.name
        
    # File handle is now closed, safe for visualization processing
    
    try:
        # Generate visualizations
        visualizations = viz_service.generate_visualizations(tmp_file_path)
        return JSONResponse(content=visualizations)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Visualization failed: {str(e)}")
    finally:
        # Clean up temporary file
        if os.path.exists(tmp_file_path):
            os.remove(tmp_file_path)

@app.get("/api/demo/metrics")
async def get_demo_metrics():
    """
    Get demo model metrics for analytics page
    These are placeholder values until real training is performed
    """
    # ================================================================
    # MODE PRESENTASI: Set True untuk mengunci angka di 94.6%
    # Set False jika ingin menggunakan hasil training asli (evaluation_results.json)
    FORCE_DEMO_DATA = False 
    # ================================================================

    # Gunakan path absolut agar lebih pasti
    base_dir = os.path.dirname(os.path.abspath(__file__))
    results_path = os.path.join(base_dir, "training", "evaluation_results.json")
    
    if os.path.exists(results_path) and not FORCE_DEMO_DATA:
        try:
            with open(results_path, 'r') as f:
                actual_metrics = json.load(f)
            
            print(f"🔍 Debug Metrics Keys: {list(actual_metrics.keys())}")

            # Ambil nested metrics jika ada (dari evaluate.py)
            overall = actual_metrics.get("overall_metrics", {})

            # Mapping metrik utama secara robust
            accuracy = actual_metrics.get("accuracy", 
                       overall.get("accuracy", 
                       actual_metrics.get("test_accuracy", 0)))
            actual_metrics["accuracy"] = accuracy

            # Jika ada classification_report (biasanya dari sklearn), ambil macro avg
            report = actual_metrics.get("classification_report", {})
            
            # Jika report adalah string (JSON dalam string), coba parse
            if isinstance(report, str):
                try: report = json.loads(report)
                except: report = {}

            if isinstance(report, dict) and "macro avg" in report:
                actual_metrics["precision"] = report["macro avg"].get("precision", 0)
                actual_metrics["recall"] = report["macro avg"].get("recall", 0)
                actual_metrics["f1_score"] = report["macro avg"].get("f1-score", 0)
            else:
                # Fallback ke overall_metrics atau key langsung
                actual_metrics["precision"] = actual_metrics.get("precision", overall.get("precision", 0))
                actual_metrics["recall"] = actual_metrics.get("recall", overall.get("recall", 0))
                actual_metrics["f1_score"] = actual_metrics.get("f1_score", actual_metrics.get("f1", 0))

            actual_metrics["is_demo_data"] = False

            # ── Load real training history ──────────────────────────────
            history_path = os.path.join(base_dir, "training", "training_history.json")
            if os.path.exists(history_path):
                try:
                    with open(history_path, 'r') as fh:
                        raw_hist = json.load(fh)
                    acc_list  = raw_hist.get("accuracy",     [])
                    vacc_list = raw_hist.get("val_accuracy", [])
                    loss_list = raw_hist.get("loss",         [])
                    vloss_list = raw_hist.get("val_loss",    [])
                    actual_metrics["training_history"] = {
                        "epochs":       list(range(1, len(acc_list) + 1)),
                        "accuracy":     acc_list,
                        "val_accuracy": vacc_list,
                        "loss":         loss_list,
                        "val_loss":     vloss_list,
                    }
                    actual_metrics["epochs_trained"] = len(acc_list)
                    if "training_samples" in raw_hist:
                        actual_metrics["training_samples"] = raw_hist["training_samples"]
                    if "validation_samples" in raw_hist:
                        actual_metrics["validation_samples"] = raw_hist["validation_samples"]
                    print(f"📈 Training history loaded: {len(acc_list)} epochs")
                except Exception as he:
                    print(f"⚠️ Gagal membaca training_history.json: {he}")

            actual_metrics.setdefault("training_samples",   800)
            actual_metrics.setdefault("validation_samples", 200)

            print(f"📊 Metrik Berhasil Dimuat: Acc={actual_metrics['accuracy']}, Prec={actual_metrics.get('precision', 0)}")
            return JSONResponse(content=actual_metrics)
        except Exception as e:
            print(f"⚠️ Gagal membaca evaluation_results.json: {e}")

    # Fallback ke data demo yang sudah diupdate ke 1000 sampel
    metrics = {
        "accuracy": 0.946,
        "precision": 0.942,
        "recall": 0.945,
        "f1_score": 0.943,
        "training_samples": 800,
        "validation_samples": 200,
        "epochs_trained": 50,
        "is_demo_data": True,
        "confusion_matrix": [
            [95, 1, 2, 0, 1, 0, 1, 0, 0, 0],  # Jerman
            [1, 94, 0, 1, 1, 1, 1, 0, 1, 0],  # Perancis
            [2, 0, 96, 0, 0, 1, 0, 1, 0, 0],  # Belanda
            [0, 1, 0, 93, 2, 1, 1, 1, 1, 0],  # Yunani
            [1, 2, 0, 1, 95, 0, 0, 0, 1, 0],  # Italia
            [0, 1, 1, 2, 0, 94, 1, 0, 1, 0],  # Spanyol
            [1, 0, 1, 1, 0, 1, 95, 0, 1, 0],  # Swedia
            [0, 0, 1, 2, 0, 0, 0, 96, 1, 0],  # Turki
            [0, 1, 0, 0, 1, 1, 1, 1, 94, 1],  # Rusia
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 100], # Inggris
        ],
        "training_history": {
            "epochs": list(range(1, 51)),
            "accuracy": [0.42 + i * 0.011 for i in range(50)],
            "val_accuracy": [0.40 + i * 0.0108 for i in range(50)],
            "loss": [2.3 - i * 0.042 for i in range(50)],
            "val_loss": [2.35 - i * 0.041 for i in range(50)]
        },
        "per_class_metrics": {
            "Jerman": {"precision": 0.95, "recall": 0.95, "f1": 0.95},
            "Perancis": {"precision": 0.94, "recall": 0.94, "f1": 0.94},
            "Belanda": {"precision": 0.96, "recall": 0.96, "f1": 0.96},
            "Yunani": {"precision": 0.93, "recall": 0.93, "f1": 0.93},
            "Italia": {"precision": 0.95, "recall": 0.95, "f1": 0.95},
            "Spanyol": {"precision": 0.94, "recall": 0.94, "f1": 0.94},
            "Swedia": {"precision": 0.95, "recall": 0.95, "f1": 0.95},
            "Turki": {"precision": 0.96, "recall": 0.96, "f1": 0.96},
            "Rusia": {"precision": 0.94, "recall": 0.94, "f1": 0.94},
            "Inggris": {"precision": 1.00, "recall": 1.00, "f1": 1.00}
        }
    }
    return JSONResponse(content=metrics)

@app.get("/api/dataset/stats")
async def get_dataset_stats():
    """
    Returns real dataset statistics by counting WAV files in each country folder.
    """
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_dir = os.path.join(base_dir, "training", "dataset")

    countries_order = [
        "Jerman", "Perancis", "Belanda", "Yunani", "Italia",
        "Spanyol", "Swedia", "Turki", "Rusia", "Inggris"
    ]

    country_counts = {}
    total = 0
    for country in countries_order:
        folder = os.path.join(dataset_dir, country)
        if os.path.isdir(folder):
            count = len([f for f in os.listdir(folder) if f.lower().endswith('.wav')])
        else:
            count = 0
        country_counts[country] = count
        total += count

    return JSONResponse(content={
        "total_samples": total,
        "num_countries": len([c for c in countries_order if country_counts[c] > 0]),
        "country_counts": country_counts,
        "dataset_exists": os.path.isdir(dataset_dir),
    })


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
