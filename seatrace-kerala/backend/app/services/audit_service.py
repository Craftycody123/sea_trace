from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.audit import AuditEvent
from app.security.hash_chain import make_hash


def record_event(
    db,
    event_type,
    batch_id=None,
    user_id="system",
    event_data=None,
):
    event_data = event_data or {}

    previous = db.scalar(
        select(AuditEvent)
        .order_by(
            AuditEvent.timestamp.desc(),
            AuditEvent.id.desc(),
        )
    )

    previous_hash = (
        previous.current_hash
        if previous
        else "GENESIS"
    )

    timestamp = datetime.now(timezone.utc)

    current_hash = make_hash(
        previous_hash,
        event_type,
        batch_id,
        user_id,
        timestamp,
        event_data,
    )

    event = AuditEvent(
        batch_id=batch_id,
        event_type=event_type,
        user_id=user_id,
        timestamp=timestamp,
        event_data=event_data,
        previous_hash=previous_hash,
        current_hash=current_hash,
    )

    db.add(event)
    db.flush()

    return event