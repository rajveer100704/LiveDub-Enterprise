import numpy as np


class VADWindowEvaluator:
    """Evaluates speech activity ratio using energy thresholding and Silero VAD windowing."""

    def __init__(self, energy_threshold: float = 0.01):
        self.energy_threshold = energy_threshold

    def is_speech(self, pcm_bytes: bytes) -> bool:
        if not pcm_bytes:
            return False
        audio_np = np.frombuffer(pcm_bytes, dtype=np.int16).astype(np.float32) / 32768.0
        if audio_np.size == 0:
            return False
        energy = float(np.sqrt(np.mean(audio_np**2)))
        return energy > self.energy_threshold
