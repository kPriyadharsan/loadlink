from fastapi import APIRouter, Depends, status
from app.schemas.truck import TruckCreate, TruckUpdate, TruckResponse
from app.services.truck import create_truck_service, get_my_truck_service, update_my_truck_service
from app.utils.security import require_driver_role

router = APIRouter(prefix="/truck", tags=["Truck Management"])

@router.post(
    "/create", 
    response_model=TruckResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Register driver vehicle",
    description="Registers a new cargo truck linked to the authenticated driver. Active JWT authorization required."
)
async def create_truck(
    data: TruckCreate, 
    current_user: dict = Depends(require_driver_role)
):
    return await create_truck_service(current_user["id"], data)

@router.get(
    "/my-truck", 
    response_model=TruckResponse, 
    status_code=status.HTTP_200_OK,
    summary="Get active driver vehicle",
    description="Fetches details of the vehicle registered under the authenticated driver. Active JWT authorization required."
)
async def get_my_truck(
    current_user: dict = Depends(require_driver_role)
):
    return await get_my_truck_service(current_user["id"])

@router.put(
    "/update", 
    response_model=TruckResponse, 
    status_code=status.HTTP_200_OK,
    summary="Update driver vehicle details",
    description="Modifies the configuration, status, or locations of the driver's registered truck. Active JWT authorization required."
)
async def update_truck(
    data: TruckUpdate, 
    current_user: dict = Depends(require_driver_role)
):
    return await update_my_truck_service(current_user["id"], data)
