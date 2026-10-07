from datetime import datetime
from pydantic import BaseModel, Field

class ProcessingCreate(BaseModel):
    batch_id: int
    facility: str
    process_type: str
    input_quantity: float = Field(gt=0)
    output_quantity: float = Field(gt=0)
    process_date: datetime | None = None
    notes: str | None = None
