from datetime import datetime
from pydantic import BaseModel, Field

class ShipmentBatchInput(BaseModel):
    batch_id: int
    quantity: float = Field(gt=0)

class ShipmentCreate(BaseModel):
    destination: str
    buyer: str | None = None
    container_number: str | None = None
    shipment_date: datetime | None = None
    carrier_tracking_id: str | None = None
    batches: list[ShipmentBatchInput] = Field(min_length=1)
