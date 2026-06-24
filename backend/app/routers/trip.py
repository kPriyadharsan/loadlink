from fastapi import APIRouter, Depends, status
from typing import List
from app.schemas.trip import TripCreate, TripResponse
from app.services.trip import create_trip_service, get_my_trips_service
from app.utils.security import require_driver_role

router = APIRouter(prefix="/trip", tags=["Trip Management"])

@router.post(
    "/create", 
    response_model=TripResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Dispatch new trip route",
    description="Registers a new planned transit trip route with active load capacity. Active JWT driver authorization required."
)
async def create_trip(
    data: TripCreate, 
    current_user: dict = Depends(require_driver_role)
):
    return await create_trip_service(current_user["id"], data)

@router.get(
    "/my-trips", 
    response_model=List[TripResponse], 
    status_code=status.HTTP_200_OK,
    summary="Get active driver trip list",
    description="Lists all logged transit routes registered under the authenticated driver. Active JWT driver authorization required."
)
async def get_my_trips(
    current_user: dict = Depends(require_driver_role)
):
    return await get_my_trips_service(current_user["id"])
