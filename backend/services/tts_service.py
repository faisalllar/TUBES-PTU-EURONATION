"""
TTS Service
Handles text-to-speech generation using gTTS
"""

import os
import re
import tempfile
import uuid
from gtts import gTTS
from pydub import AudioSegment


class TTSService:
    """Text-to-Speech Service"""

    def __init__(self):
        self.temp_dir = tempfile.gettempdir()

    def generate_speech(self, text: str, speed: str = "normal", voice: str = "male") -> str:
        """
        Generate speech from text

        Args:
            text: Text to convert to speech
            speed: Speech speed (slow, normal, fast)
            voice: Voice type (male, female) - currently UI placeholder

        Returns:
            Path to generated audio file
        """
        if not text or not text.strip():
            raise ValueError("Text cannot be empty")

        # Adjust speed
        slow = (speed == "slow")

        # Generate speech via gTTS (Indonesian)
        tts = gTTS(text=text.strip(), lang='id', slow=slow)

        # Safe, unique temp filename to prevent path/char errors on Windows
        safe_slug = re.sub(r'[^a-z0-9_-]', '_', text.strip().lower())[:32] or "speech"
        output_path = os.path.join(self.temp_dir, f"tts_{safe_slug}_{uuid.uuid4().hex[:8]}.mp3")
        tts.save(output_path)

        # If fast speed, increase playback rate (requires FFmpeg)
        if speed == "fast":
            try:
                audio = AudioSegment.from_mp3(output_path)
                audio = audio.speedup(playback_speed=1.25)
                audio.export(output_path, format="mp3")
            except Exception as e:
                print(f"⚠️ Fast speed adjustment skipped (FFmpeg unavailable or failed): {e}")

        return output_path
