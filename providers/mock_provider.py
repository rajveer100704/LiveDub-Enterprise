import asyncio
from typing import Any, AsyncGenerator, Dict

from .base import BaseProvider


# Realistic per-language translation table (Hindi source)
_TRANSLATIONS: dict = {
    # target_lang -> (source_text, translated_text)
    "en": (
        "नमस्ते, मैं लाइव डब प्लेटफॉर्म का परीक्षण कर रहा हूँ",
        "Hello, I am testing the LiveDub platform.",
    ),
    "ta": (
        "நமஸ்தே, நான் லைவ் டப் பிளாட்ஃபார்மை சோதிக்கிறேன்",
        "வணக்கம், நான் லைவ் டப் தளத்தை சோதிக்கிறேன்.",
    ),
    "te": (
        "నమస్తే, నేను లైవ్ డబ్ ప్లాట్‌ఫారమ్‌ను పరీక్షిస్తున్నాను",
        "హలో, నేను లైవ్ డబ్ ప్లాట్‌ఫారమ్‌ను పరీక్షిస్తున్నాను.",
    ),
    "mr": (
        "नमस्ते, मी लाइव्ह डब प्लॅटफॉर्म तपासत आहे",
        "हॅलो, मी लाइव्ह डब प्लॅटफॉर्म तपासत आहे.",
    ),
    "kn": (
        "ನಮಸ್ಕಾರ, ನಾನು ಲೈವ್ ಡಬ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಅನ್ನು ಪರೀಕ್ಷಿಸುತ್ತಿದ್ದೇನೆ",
        "ಹಲೋ, ನಾನು ಲೈವ್ ಡಬ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಅನ್ನು ಪರೀಕ್ಷಿಸುತ್ತಿದ್ದೇನೆ.",
    ),
}


class MockProvider(BaseProvider):
    """Synthetic provider generating mock low-latency audio/text responses for testing."""

    def __init__(self, provider_name: str = "MockProvider"):
        self.provider_name = provider_name
        self.is_ready = False

    async def initialize(self) -> None:
        await asyncio.sleep(0.05)
        self.is_ready = True

    async def infer(self, input_data: Any) -> Any:
        await asyncio.sleep(0.1)
        if isinstance(input_data, dict):
            target_lang = input_data.get("target_lang", "en")
            source_text, translated_text = _TRANSLATIONS.get(
                target_lang,
                (
                    input_data.get("text", "Hello world"),
                    f"[{target_lang.upper()}] {input_data.get('text', 'Hello world')}",
                ),
            )
            return {
                "source_text": source_text,
                "translated_text": translated_text,
                "confidence": 0.98,
                "latency_ms": 105.0,
                "audio_bytes": b"\x00\x01" * 1600,  # Synthetic 100ms 16kHz PCM
            }
        return {"result": "Mock Output"}

    async def stream(
        self, chunk_generator: AsyncGenerator[bytes, None]
    ) -> AsyncGenerator[bytes, None]:
        async for chunk in chunk_generator:
            await asyncio.sleep(0.05)  # Simulate low-latency chunk processing
            yield b"\x00\x02" * (len(chunk) // 2)

    async def warmup(self) -> None:
        await asyncio.sleep(0.01)

    async def shutdown(self) -> None:
        self.is_ready = False

    async def health(self) -> Dict[str, Any]:
        return {
            "provider": self.provider_name,
            "status": "healthy" if self.is_ready else "initializing",
            "device": "cpu",
            "mock": True,
        }
