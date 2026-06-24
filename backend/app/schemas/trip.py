from pydantic import BaseModel, Field
from typing import Union
from datetime import datetime

class TripCreate(BaseModel):
    source: str = Field(..., min_length=3, examples=["Los Angeles, CA"])
    destination: str = Field(..., min_length=3, examples=["Phoenix, AZ"])
    departureDate: str = Field(..., min_length=5, examples=["2026-06-25"])
    availableCapacity: int = Field(..., gt=0, examples=[22000])

class TripResponse(BaseModel):
    id: str
    driverId: str
    source: str
    destination: str
    departureDate: str
    availableCapacity: int

    model_config = {
        "from_attributes": True
    }
