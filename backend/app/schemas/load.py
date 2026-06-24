from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum

class LoadStatus(str, Enum):
    pending = "pending"
    in_transit = "in-transit"
    completed = "completed"

class LoadRequestCreate(BaseModel):
    pickupLocation: str = Field(..., min_length=3, examples=["Los Angeles, CA"])
    dropLocation: str = Field(..., min_length=3, examples=["Phoenix, AZ"])
    materialType: str = Field(..., min_length=3, examples=["Fresh Produce"])
    trailerType: str = Field(..., min_length=3, examples=["Reefer"])
    weight: int = Field(..., gt=0, examples=[18500])
    budget: int = Field(..., gt=0, examples=[1250])

class LoadRequestUpdate(BaseModel):
    pickupLocation: Optional[str] = Field(None, min_length=3, examples=["Los Angeles, CA"])
    dropLocation: Optional[str] = Field(None, min_length=3, examples=["Phoenix, AZ"])
    materialType: Optional[str] = Field(None, min_length=3, examples=["Fresh Produce"])
    trailerType: Optional[str] = Field(None, min_length=3, examples=["Reefer"])
    weight: Optional[int] = Field(None, gt=0, examples=[18500])
    budget: Optional[int] = Field(None, gt=0, examples=[1250])
    status: Optional[LoadStatus] = Field(None, examples=["in-transit"])
    driverId: Optional[str] = Field(None, examples=["60c72b2f9b1d8e2b8c8b4567"])

class LoadRequestResponse(BaseModel):
    id: str
    customerId: str
    pickupLocation: str
    dropLocation: str
    materialType: str
    trailerType: str
    weight: int
    budget: int
    status: str
    createdAt: datetime
    driverId: Optional[str] = None
    driverName: Optional[str] = None
    customerEmail: Optional[str] = None

    model_config = {
        "from_attributes": True
    }

