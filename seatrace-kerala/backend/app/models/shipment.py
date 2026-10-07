from datetime import datetime, timezone
from sqlalchemy import DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.database import Base

class Shipment(Base):
    __tablename__ = "shipments"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    shipment_number: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    destination: Mapped[str] = mapped_column(String(120))
    buyer: Mapped[str | None] = mapped_column(String(160))
    container_number: Mapped[str | None] = mapped_column(String(120))
    shipment_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    status: Mapped[str] = mapped_column(String(60), default="CREATED")
    carrier_tracking_id: Mapped[str | None] = mapped_column(String(160))
    batch_links = relationship("ShipmentBatch", back_populates="shipment", cascade="all, delete-orphan")

class ShipmentBatch(Base):
    __tablename__ = "shipment_batches"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    shipment_id: Mapped[int] = mapped_column(ForeignKey("shipments.id"))
    batch_id: Mapped[int] = mapped_column(ForeignKey("batches.id"))
    quantity: Mapped[float] = mapped_column(Float)
    shipment = relationship("Shipment", back_populates="batch_links")
    batch = relationship("Batch")
