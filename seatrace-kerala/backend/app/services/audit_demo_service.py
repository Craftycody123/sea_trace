from datetime import datetime, timedelta, timezone

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models.audit_demo import AuditDemoEvent, AuditDemoSnapshot
from app.security.hash_chain import make_hash


DEMO_EVENTS = [
    ("CATCH_REGISTERED", "harbour_operator", {"species": "Yellowfin Tuna", "quantity": 850, "harbour": "Kochi"}),
    ("PROCESSING_COMPLETED", "processor_01", {"input_quantity": 850, "output_quantity": 800, "facility": "Kochi Seafood Processing Plant"}),
    ("STORAGE_ENTERED", "processor_01", {"facility": "Kochi Cold Storage", "temperature": -18, "condition": "Frozen"}),
    ("INSPECTION_APPROVED", "inspector_01", {"status": "APPROVED", "remarks": "Quality requirements satisfied"}),
    ("SHIPMENT_CREATED", "exporter_01", {"destination": "USA", "container_number": "MSCU1234567"}),
]


def _build_event(sequence: int, event_type: str, user_id: str, event_data: dict, timestamp: datetime, previous_hash: str):
    current_hash = make_hash(previous_hash, event_type, None, user_id, timestamp, event_data)
    return AuditDemoEvent(
        sequence=sequence,
        event_type=event_type,
        user_id=user_id,
        timestamp=timestamp,
        event_data=event_data,
        previous_hash=previous_hash,
        current_hash=current_hash,
    )


def _clear(db: Session):
    db.execute(delete(AuditDemoEvent))


def setup_demo(db: Session):
    _clear(db)
    now = datetime.now(timezone.utc)
    previous = "GENESIS"
    events = []
    for index, (event_type, user_id, event_data) in enumerate(DEMO_EVENTS, start=1):
        timestamp = now + timedelta(seconds=index)
        event = _build_event(index, event_type, user_id, event_data, timestamp, previous)
        events.append(event)
        previous = event.current_hash

    db.add_all(events)
    db.flush()
    _save_snapshot(db)
    db.commit()
    return get_state(db)


def _save_snapshot(db: Session):
    events = db.scalars(select(AuditDemoEvent).order_by(AuditDemoEvent.sequence.asc())).all()
    payload = [
        {
            "id": e.id,
            "sequence": e.sequence,
            "event_type": e.event_type,
            "user_id": e.user_id,
            "timestamp": e.timestamp.isoformat(),
            "event_data": e.event_data,
            "previous_hash": e.previous_hash,
            "current_hash": e.current_hash,
        }
        for e in events
    ]
    snapshot = db.get(AuditDemoSnapshot, 1)
    if snapshot is None:
        snapshot = AuditDemoSnapshot(id=1, snapshot=payload)
        db.add(snapshot)
    else:
        snapshot.snapshot = payload
        snapshot.created_at = datetime.now(timezone.utc)
    db.flush()


def restore_demo(db: Session):
    snapshot = db.get(AuditDemoSnapshot, 1)
    if snapshot is None or not snapshot.snapshot:
        return setup_demo(db)

    _clear(db)
    for item in snapshot.snapshot:
        db.add(
            AuditDemoEvent(
                id=item["id"],
                sequence=item["sequence"],
                event_type=item["event_type"],
                user_id=item["user_id"],
                timestamp=datetime.fromisoformat(item["timestamp"]),
                event_data=item["event_data"],
                previous_hash=item["previous_hash"],
                current_hash=item["current_hash"],
            )
        )
    db.commit()
    return get_state(db)


def _events(db: Session):
    return db.scalars(select(AuditDemoEvent).order_by(AuditDemoEvent.sequence.asc(), AuditDemoEvent.id.asc())).all()


def verify_demo(db: Session):
    events = _events(db)
    previous = "GENESIS"
    invalid = []
    for event in events:
        expected = make_hash(
            previous,
            event.event_type,
            None,
            event.user_id,
            event.timestamp,
            event.event_data,
        )
        if event.previous_hash != previous or event.current_hash != expected:
            invalid.append(event.id)
        previous = event.current_hash
    return {
        "valid": not invalid and bool(events),
        "events_checked": len(events),
        "invalid_event_ids": invalid,
    }


def tamper_event(db: Session, sequence: int):
    event = db.scalar(select(AuditDemoEvent).where(AuditDemoEvent.sequence == sequence))
    if event is None:
        raise ValueError(f"Demo event {sequence} does not exist")
    event.event_data = {**(event.event_data or {}), "tampered": True, "tampered_value": "UNAUTHORIZED_CHANGE"}
    db.commit()
    return get_state(db)


def delete_event(db: Session, sequence: int):
    event = db.scalar(select(AuditDemoEvent).where(AuditDemoEvent.sequence == sequence))
    if event is None:
        raise ValueError(f"Demo event {sequence} does not exist")
    db.delete(event)
    db.commit()
    return get_state(db)


def insert_fake_event(db: Session, sequence: int):
    events = _events(db)
    if not events:
        raise ValueError("Demo chain is empty. Set up the demo first.")
    max_sequence = max(e.sequence for e in events)
    insert_at = max(1, min(sequence, max_sequence))
    # Deliberately do not repair hashes. The verifier should catch the broken link.
    db.add(
        AuditDemoEvent(
            sequence=insert_at,
            event_type="FAKE_EVENT_INJECTED",
            user_id="attacker",
            timestamp=datetime.now(timezone.utc),
            event_data={"message": "Unauthorized historical event"},
            previous_hash="FAKE_PREVIOUS_HASH",
            current_hash="FAKE_CURRENT_HASH",
        )
    )
    db.commit()
    return get_state(db)


def change_user(db: Session, sequence: int):
    event = db.scalar(select(AuditDemoEvent).where(AuditDemoEvent.sequence == sequence))
    if event is None:
        raise ValueError(f"Demo event {sequence} does not exist")
    event.user_id = "attacker_user"
    db.commit()
    return get_state(db)


def get_state(db: Session):
    events = _events(db)
    verification = verify_demo(db)
    return {
        "events": [
            {
                "id": e.id,
                "sequence": e.sequence,
                "event_type": e.event_type,
                "user_id": e.user_id,
                "timestamp": e.timestamp,
                "event_data": e.event_data,
                "previous_hash": e.previous_hash,
                "current_hash": e.current_hash,
            }
            for e in events
        ],
        "verification": verification,
    }
