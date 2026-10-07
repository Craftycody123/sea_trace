from datetime import datetime, timezone
from sqlalchemy import DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.database import Base

class StorageRecord(Base):
    __tablename__ = "storage_records"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    batch_id: Mapped[int] = mapped_column(ForeignKey("batches.id"), index=True)
    facility: Mapped[str] = mapped_column(String(160))
    entry_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    exit_time: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    temperature: Mapped[float | None] = mapped_column(Float)
    condition: Mapped[str | None] = mapped_column(String(120))
    status: Mapped[str] = mapped_column(String(50), default="IN_STORAGE")
    batch = relationship("Batch", back_populates="storage_records")
