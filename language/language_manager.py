import json
import os
import time
from typing import Any, Dict, List, Literal, Optional, Tuple

from .language_pair import LanguagePair


class LanguageManager:
    """Core Service owning all language, session mode, voice profile, and provider state.

    All layers (Gateway, Supervisor, Router, Evaluation) ask this service — no component
    stores language or session routing preferences independently.
    """

    def __init__(
        self,
        config_path: Optional[str] = None,
        source_mode: Literal["auto", "manual"] = "auto",
        source_lang: str = "hi",
        target_langs: Optional[List[str]] = None,
        voice_profile: str = "natural_female",
        session_mode: str = "conversation",
    ):
        self.config_path = config_path or os.path.join(
            os.path.dirname(os.path.dirname(__file__)), "config", "supported_languages.json"
        )
        self._load_config()

        self.source_mode = source_mode
        self.source_lang = source_lang
        self.detected_lang: Optional[str] = "hi" if source_mode == "auto" else None
        self.target_langs = target_langs or ["en"]
        self.voice_profile = voice_profile
        self.session_mode = session_mode
        self.current_provider_preference = "seamless"
        self.fallback_chain = ["seamless", "cosyvoice", "mock"]
        self.conversation_language_timeline: List[Dict[str, Any]] = []

        # Record initial timeline entry
        self._record_timeline_event("session_initialized", "Initial configuration set")

    def _load_config(self) -> None:
        """Loads supported languages and session modes from supported_languages.json."""
        if os.path.exists(self.config_path):
            with open(self.config_path, "r", encoding="utf-8") as f:
                self.config = json.load(f)
        else:
            self.config = {
                "languages": [],
                "session_modes": {},
                "voice_profiles": [],
                "feature_flags": {},
            }
        
        self.language_map = {lang["code"]: lang for lang in self.config.get("languages", [])}

    def _record_timeline_event(self, event_type: str, reason: str) -> None:
        """Appends an event to the Conversation Language Timeline."""
        effective_source = self.detected_lang if (self.source_mode == "auto" and self.detected_lang) else self.source_lang
        event = {
            "timestamp": time.time(),
            "event_type": event_type,
            "source_mode": self.source_mode,
            "effective_source": effective_source,
            "target_langs": list(self.target_langs),
            "voice_profile": self.voice_profile,
            "session_mode": self.session_mode,
            "reason": reason,
        }
        self.conversation_language_timeline.append(event)

    def current_pair(self, target_override: Optional[str] = None) -> LanguagePair:
        """Returns the primary active LanguagePair."""
        eff_src = self.detected_lang if (self.source_mode == "auto" and self.detected_lang) else self.source_lang
        tgt = target_override or (self.target_langs[0] if self.target_langs else "en")

        src_info = self.language_map.get(eff_src, {"name": eff_src.upper(), "bcp47": eff_src, "script": "Unknown"})
        tgt_info = self.language_map.get(tgt, {"name": tgt.upper(), "bcp47": tgt, "script": "Unknown"})

        return LanguagePair(
            source=src_info.get("bcp47", eff_src),
            target=tgt_info.get("bcp47", tgt),
            direction=f"{eff_src}->{tgt}",
            locale=src_info.get("bcp47", eff_src).replace("-", "_"),
            script=f"{src_info.get('script', 'Unknown')}->{tgt_info.get('script', 'Unknown')}",
            source_name=src_info.get("name", eff_src.upper()),
            target_name=tgt_info.get("name", tgt.upper()),
        )

    def validate_pair(self, src: str, tgt: str) -> Dict[str, Any]:
        """Validates if source and target pair is valid (not same language unless accessibility mode)."""
        src_base = src.split("-")[0].lower()
        tgt_base = tgt.split("-")[0].lower()

        if src_base == tgt_base and self.session_mode != "accessibility":
            return {
                "valid": False,
                "warning": f"Source '{src}' and Target '{tgt}' are identical. Translation skipped unless in Accessibility mode.",
                "code": "IDENTITY_PAIR",
            }
        return {"valid": True, "warning": None, "code": "OK"}

    def update(
        self,
        source: Optional[str] = None,
        source_mode: Optional[Literal["auto", "manual"]] = None,
        targets: Optional[List[str]] = None,
        voice: Optional[str] = None,
        reason: str = "user_request",
    ) -> None:
        """Executes a mid-session language / voice / routing update."""
        if source_mode is not None:
            self.source_mode = source_mode
        if source is not None:
            self.source_lang = source
            if self.source_mode == "manual":
                self.detected_lang = source
        if targets is not None and len(targets) > 0:
            self.target_langs = targets
        if voice is not None:
            self.voice_profile = voice

        self._record_timeline_event("language_updated", reason)

    def set_detected(self, detected_code: str) -> None:
        """Updates detected language when ASR auto-detect triggers."""
        if self.detected_lang != detected_code:
            self.detected_lang = detected_code
            self._record_timeline_event("language_auto_detected", f"ASR detected {detected_code}")

    def set_session_mode(self, mode: str) -> Dict[str, Any]:
        """Updates session mode and returns pipeline runtime strategy."""
        modes = self.config.get("session_modes", {})
        if mode in modes:
            self.session_mode = mode
            self._record_timeline_event("session_mode_changed", f"Switched to mode {mode}")
            return modes[mode]
        return modes.get("conversation", {})

    def get_pipeline_strategy(self) -> Dict[str, Any]:
        """Returns the runtime strategy configuration for the active session mode."""
        modes = self.config.get("session_modes", {})
        return modes.get(self.session_mode, modes.get("conversation", {}))

    def to_dict(self) -> Dict[str, Any]:
        """Returns serializable dictionary of current language state."""
        pair = self.current_pair()
        return {
            "source_mode": self.source_mode,
            "source_lang": self.source_lang,
            "detected_lang": self.detected_lang,
            "target_langs": self.target_langs,
            "primary_target": self.target_langs[0] if self.target_langs else "en",
            "voice_profile": self.voice_profile,
            "session_mode": self.session_mode,
            "current_pair": {
                "source": pair.source,
                "target": pair.target,
                "direction": pair.direction,
                "source_name": pair.source_name,
                "target_name": pair.target_name,
                "is_identity": pair.is_identity(),
            },
            "pipeline_strategy": self.get_pipeline_strategy(),
            "timeline_length": len(self.conversation_language_timeline),
        }
