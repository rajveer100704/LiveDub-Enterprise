import time


class ParticipantMetadata:
    """Tracks connected room participants, roles, and connection health."""

    def __init__(self, participant_id: str, identity: str):
        self.participant_id = participant_id
        self.identity = identity
        self.is_publisher = True
        self.joined_at = time.time()
