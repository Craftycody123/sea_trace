from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.audit import AuditEvent
from app.security.hash_chain import verify_chain


router = APIRouter()


@router.get("")
def events(
    batch_id: int | None = None,
    db: Session = Depends(get_db),
):
    q = (
        select(AuditEvent)
        .order_by(
            AuditEvent.timestamp.asc(),
            AuditEvent.id.asc(),
        )
    )

    if batch_id is not None:
        q = q.where(
            AuditEvent.batch_id == batch_id
        )

    return db.scalars(q).all()


@router.get("/verify")
def verify(
    db: Session = Depends(get_db),
):
    result = verify_chain(db)

    return {
        **result,
        "message": (
            "Audit chain verified successfully."
            if result["valid"]
            else "Audit chain integrity failure detected."
        ),
    }