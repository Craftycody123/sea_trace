from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import DateTime, JSON, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database.database import Base


class AuditDemoEvent(Base):
    """Isolated audit-chain sandbox used only for demonstrations.

    This table is intentionally separate from production audit_events so the
    security demo can simulate tampering without corrupting real audit data.
    """

    __tablename__ = "audit_demo_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    sequence: Mapped[int] = mapped_column(index=True)
    event_type: Mapped[str] = mapped_column(String(80))
    user_id: Mapped[str] = mapped_column(String(120), default="demo-user")
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True
    )
    event_data: Mapped[dict] = mapped_column(JSON, default=dict)
    previous_hash: Mapped[str] = mapped_column(String(64), default="GENESIS")
    current_hash: Mapped[str] = mapped_column(String(64))


class AuditDemoSnapshot(Base):
    """Baseline snapshot allowing the demo sandbox to be restored."""

    __tablename__ = "audit_demo_snapshots"

    id: Mapped[int] = mapped_column(primary_key=True, default=1)
    snapshot: Mapped[list] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
