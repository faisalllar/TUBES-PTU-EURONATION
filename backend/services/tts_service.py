"""
TTS Service
Handles text-to-speech generation using gTTS
"""

import os
import tempfile
from gtts import gTTS
from pydub import AudioSegment
from pydub.playback import play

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
        # gTTS for Indonesian language
        # Note: gTTS doesn't support male/female voices directly
        # This is a UI architecture for future enhancement
        
        # Adjust speed
        slow = (speed == "slow")
        
        # Generate speech
        tts = gTTS(text=text, lang='id', slow=slow)
        
        # Save to temporary file
        output_path = os.path.join(self.temp_dir, f"tts_{text.lower()}.mp3")
        tts.save(output_path)
        
        # If fast speed, increase playback rate
        if speed == "fast":
            audio = AudioSegment.from_mp3(output_path)
            # Increase speed by 1.25x
            audio = audio.speedup(playback_speed=1.25)
            audio.export(output_path, format="mp3")
        
        return output_path
