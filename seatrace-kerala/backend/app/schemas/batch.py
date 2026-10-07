from datetime import datetime
from pydantic import BaseModel, Field

class CatchCreate(BaseModel):
    vessel_name: str
    vessel_registration: str
    vessel_owner: str | None = None
    species: str
    quantity: float = Field(gt=0)
    harbour: str
    landing_date: datetime
    landing_location: str | None = None
