from datetime import datetime, timezone
from sqlalchemy import DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.database import Base

def utcnow():
    return datetime.now(timezone.utc)

class Batch(Base):
    __tablename__ = "batches"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    batch_number: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    vessel_id: Mapped[int] = mapped_column(ForeignKey("vessels.id"), nullable=False)
    species: Mapped[str] = mapped_column(String(120), nullable=False)
    quantity: Mapped[float] = mapped_column(Float, nullable=False)
    harbour: Mapped[str] = mapped_column(String(120), nullable=False)
    landing_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    landing_location: Mapped[str | None] = mapped_column(String(200))
    status: Mapped[str] = mapped_column(String(50), default="REGISTERED", index=True)
    qr_token: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    vessel = relationship("Vessel", back_populates="batches")
    processing_records = relationship("ProcessingRecord", back_populates="batch", cascade="all, delete-orphan")
    storage_records = relationship("StorageRecord", back_populates="batch", cascade="all, delete-orphan")
