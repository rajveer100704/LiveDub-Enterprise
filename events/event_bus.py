import asyncio
import logging
from collections import defaultdict
from typing import Any, Callable, Dict, List, Type

from .events import BaseEvent

logger = logging.getLogger("livedub.event_bus")


class EventBus:
    """Central Async Publish-Subscribe Event Bus for LiveDub Enterprise.

    Decouples task execution from Metrics, Replay Recording, Tracing, and Session Export.
    Subscribers listen for strongly-typed events and react asynchronously without blocking
    the audio pipeline.
    """

    def __init__(self):
        self._subscribers: Dict[Type[BaseEvent], List[Callable[[Any], Any]]] = defaultdict(list)
        self._event_history: List[BaseEvent] = []

    def subscribe(self, event_type: Type[BaseEvent], handler: Callable[[Any], Any]) -> None:
        """Subscribes an async or sync handler function to an event type."""
        self._subscribers[event_type].append(handler)

    def unsubscribe(self, event_type: Type[BaseEvent], handler: Callable[[Any], Any]) -> None:
        """Removes a handler for an event type."""
        if handler in self._subscribers[event_type]:
            self._subscribers[event_type].remove(handler)

    async def publish(self, event: BaseEvent) -> None:
        """Publishes an event to all registered subscribers asynchronously."""
        self._event_history.append(event)
        event_type = type(event)
        handlers = self._subscribers.get(event_type, [])

        for handler in handlers:
            try:
                if asyncio.iscoroutinefunction(handler):
                    asyncio.create_task(handler(event))
                else:
                    handler(event)
            except Exception as e:
                logger.error(f"Error executing event handler {handler.__name__} for {event_type.__name__}: {e}")

    def get_history(self) -> List[BaseEvent]:
        """Returns the full event audit log for this session."""
        return list(self._event_history)

    def clear_history(self) -> None:
        """Clears recorded event history."""
        self._event_history.clear()
