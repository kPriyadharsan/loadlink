from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum

from typing import Optional

class TruckStatus(str, Enum):
    active = "active"
    idle = "idle"
    maintenance = "maintenance"

class TruckCreate(BaseModel):
    truckNumber: str = Field(..., min_length=3, max_length=20, examples=["TRK-8822"])
    truckType: str = Field(..., min_length=3, max_length=30, examples=["Reefer"])
    capacity: int = Field(..., gt=0, examples=[45000])
    currentLocation: str = Field(..., min_length=3, examples=["Atlanta, GA"])
    destination: str = Field(..., min_length=3, examples=["Miami, FL"])
    status: TruckStatus = Field(default=TruckStatus.active, examples=["active"])

class TruckUpdate(BaseModel):
    truckNumber: Optional[str] = Field(None, min_length=3, max_length=20, examples=["TRK-8822"])
    truckType: Optional[str] = Field(None, min_length=3, max_length=30, examples=["Reefer"])
    capacity: Optional[int] = Field(None, gt=0, examples=[45000])
    currentLocation: Optional[str] = Field(None, min_length=3, examples=["Atlanta, GA"])
    destination: Optional[str] = Field(None, min_length=3, examples=["Miami, FL"])
    status: Optional[TruckStatus] = Field(None, examples=["active"])

class TruckResponse(BaseModel):
    id: str
    driverId: str
    truckNumber: str
    truckType: str
    capacity: int
    currentLocation: str
    destination: str
    status: str
    availableCapacity: Optional[int] = None

    model_config = {
        "from_attributes": True
    }
