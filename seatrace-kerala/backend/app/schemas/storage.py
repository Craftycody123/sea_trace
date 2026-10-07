from datetime import datetime
from pydantic import BaseModel

class StorageCreate(BaseModel):
    batch_id: int
    facility: str
    entry_time: datetime | None = None
    exit_time: datetime | None = None
    temperature: float | None = None
    condition: str | None = None
    status: str = "IN_STORAGE"
