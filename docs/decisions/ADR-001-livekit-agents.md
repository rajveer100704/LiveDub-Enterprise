# ADR-001: Selection of LiveKit Agent Server for Voice AI Orchestration

## Status
**Accepted**

## Context
When building real-time speech translation and voice cloning platforms, system architects face a choice between building custom WebSocket/WebRTC media servers (e.g. using raw PyAV + FastAPI WebSockets) or adopting a dedicated Voice Agent Framework like LiveKit Agents.

## Decision
We choose **LiveKit Agent Server** as the primary orchestration foundation for LiveDub Enterprise.

## Rationale
1. **Production Lifecycle Management**: LiveKit handles WebRTC session negotiation, connection reconnects, ICE candidate exchanges, and room participant events natively.
2. **Workflow Task Composition**: LiveKit Agent framework encourages assigning execution steps to lightweight **Tasks** within a single agent session, preventing resource sprawl.
3. **Multi-User Audio Routing**: Built-in WebRTC track publishing simplifies the 1-to-N multilingual fan-out requirement.
4. **Native Telemetry**: Integrates with OpenTelemetry for end-to-end audio chunk tracing.

## Consequences
- Requires running a LiveKit Server instance (available via Docker Compose in `deployment/docker-compose.yml`).
- Decouples API control plane (`gateway/`) from voice agent execution plane (`agents/`).
