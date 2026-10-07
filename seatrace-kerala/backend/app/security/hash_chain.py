import hashlib, json
from datetime import datetime
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.audit import AuditEvent

def make_hash(previous_hash, event_type, batch_id, user_id, timestamp, event_data):
    payload = {
        "previous_hash": previous_hash,
        "event_type": event_type,
        "batch_id": batch_id,
        "user_id": user_id,
        "timestamp": timestamp.isoformat(),
        "event_data": event_data,
    }
    raw = json.dumps(payload, sort_keys=True, separators=(",", ":"), default=str)
    return hashlib.sha256(raw.encode()).hexdigest()

def verify_chain(db: Session):
    events = db.scalars(select(AuditEvent).order_by(AuditEvent.timestamp.asc(), AuditEvent.id.asc())).all()
    previous = "GENESIS"
    invalid = []
    for event in events:
        expected = make_hash(previous, event.event_type, event.batch_id, event.user_id, event.timestamp, event.event_data)
        if event.previous_hash != previous or event.current_hash != expected:
            invalid.append(event.id)
        previous = event.current_hash
    return {"valid": not invalid, "events_checked": len(events), "invalid_event_ids": invalid}
