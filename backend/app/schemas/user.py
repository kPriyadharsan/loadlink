from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    customer = "customer"
    driver = "driver"

class UserRegister(BaseModel):
    name: str = Field(..., min_length=3, max_length=50, examples=["Sarah Jenkins"])
    email: EmailStr = Field(..., examples=["customer@loadlink.com"])
    phone: str = Field(..., pattern=r"^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$", examples=["555-0199"])
    password: str = Field(..., min_length=6, examples=["password123"])
    role: UserRole = Field(default=UserRole.customer, examples=["customer"])

class UserLogin(BaseModel):
    email: EmailStr = Field(..., examples=["customer@loadlink.com"])
    password: str = Field(..., examples=["password123"])

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    phone: str
    role: str
    company: Optional[str] = None
    address: Optional[str] = None
    dotNumber: Optional[str] = None
    licenseClass: Optional[str] = None
    experience: Optional[str] = None
    rating: Optional[float] = None
    created_at: Optional[datetime] = None

    model_config = {
        "from_attributes": True
    }

class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=3, max_length=50, examples=["Sarah Jenkins"])
    phone: Optional[str] = Field(None, pattern=r"^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$", examples=["555-0199"])
    company: Optional[str] = Field(None, examples=["Jenkins Shipping Co"])
    address: Optional[str] = Field(None, examples=["1200 Logistics Blvd, Suite A, Atlanta, GA"])
    dotNumber: Optional[str] = Field(None, examples=["DOT-776211"])
    licenseClass: Optional[str] = Field(None, examples=["Class A CDL"])
    experience: Optional[str] = Field(None, examples=["6 Years"])
    rating: Optional[float] = Field(None, examples=[4.9])


