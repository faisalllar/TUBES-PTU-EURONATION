"""
EuroNation Speech AI - Backend Server
FastAPI application serving ASR and TTS endpoints
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
import os
import tempfile
import json
from typing import Optional

from services.asr_service import ASRService
from services.tts_service import TTSService
from services.visualization_service import VisualizationService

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
            "countries": "/api/countries"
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
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp_file:
        content = await audio.read()
        tmp_file.write(content)
        tmp_file_path = tmp_file.name
    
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
        
        # Return audio file
        return FileResponse(
            audio_path,
            media_type="audio/mpeg",
            filename=f"tts_{request.text.lower()}.mp3"
        )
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
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp_file:
        content = await audio.read()
        tmp_file.write(content)
        tmp_file_path = tmp_file.name
    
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
    metrics = {
        "accuracy": 0.94,
        "precision": 0.93,
        "recall": 0.94,
        "f1_score": 0.93,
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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
