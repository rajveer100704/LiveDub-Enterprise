import numpy as np
from scipy import signal


class AudioResampler:
    """Converts audio sample rates (e.g. 48kHz stereo to 16kHz mono)."""

    @staticmethod
    def resample_pcm16(
        audio_bytes: bytes,
        orig_sr: int = 48000,
        target_sr: int = 16000,
        channels: int = 1,
    ) -> bytes:
        if not audio_bytes:
            return b""

        # Convert int16 bytes to numpy float array
        audio_np = np.frombuffer(audio_bytes, dtype=np.int16)
        if audio_np.size == 0:
            return b""

        # Calculate resampled number of samples
        num_target_samples = int(len(audio_np) * target_sr / orig_sr)
        if num_target_samples == 0:
            return b""

        resampled_np = signal.resample(audio_np, num_target_samples)
        resampled_int16 = np.clip(resampled_np, -32768, 32767).astype(np.int16)
        return resampled_int16.tobytes()
