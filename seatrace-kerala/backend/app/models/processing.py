from datetime import datetime, timezone
from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.database import Base

class ProcessingRecord(Base):
    __tablename__ = "processing_records"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    batch_id: Mapped[int] = mapped_column(ForeignKey("batches.id"), index=True)
    facility: Mapped[str] = mapped_column(String(160))
    process_type: Mapped[str] = mapped_column(String(120))
    input_quantity: Mapped[float] = mapped_column(Float)
    output_quantity: Mapped[float] = mapped_column(Float)
    process_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    notes: Mapped[str | None] = mapped_column(Text)
    batch = relationship("Batch", back_populates="processing_records")
