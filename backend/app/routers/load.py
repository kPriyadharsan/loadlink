from fastapi import APIRouter, Depends, status
from typing import List
from app.schemas.load import LoadRequestCreate, LoadRequestUpdate, LoadRequestResponse
from app.services.load import (
    create_load_service,
    get_all_loads_service,
    get_my_loads_service,
    update_load_service,
    delete_load_service,
    get_driver_loads_service,
    complete_load_service
)
from app.utils.security import require_customer_role, require_driver_role, get_current_user

router = APIRouter(prefix="/load", tags=["Load Requests"])

@router.post(
    "/create", 
    response_model=LoadRequestResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Create cargo load request",
    description="Registers a new cargo load order request. Active JWT Customer (Shipper) authorization required."
)
async def create_load(
    data: LoadRequestCreate, 
    current_user: dict = Depends(require_customer_role)
):
    return await create_load_service(current_user["id"], data)

@router.get(
    "/all", 
    response_model=List[LoadRequestResponse], 
    status_code=status.HTTP_200_OK,
    summary="Get all cargo load requests",
    description="Lists all cargo load requests registered in the network. Active JWT authorization required."
)
async def get_all_loads(
    current_user: dict = Depends(get_current_user)
):
    return await get_all_loads_service()

@router.get(
    "/my-loads", 
    response_model=List[LoadRequestResponse], 
    status_code=status.HTTP_200_OK,
    summary="Get shipper's cargo load requests",
    description="Lists all cargo load requests posted by the authenticated shipper. Active JWT Customer (Shipper) authorization required."
)
async def get_my_loads(
    current_user: dict = Depends(require_customer_role)
):
    return await get_my_loads_service(current_user["id"])

@router.put(
    "/update/{id}", 
    response_model=LoadRequestResponse, 
    status_code=status.HTTP_200_OK,
    summary="Update cargo load specifications",
    description="Modifies the locations, weights, budgets, or status of a posted load. Active JWT Customer (Shipper) ownership check required."
)
async def update_load(
    id: str,
    data: LoadRequestUpdate, 
    current_user: dict = Depends(require_customer_role)
):
    return await update_load_service(id, current_user["id"], data)

@router.delete(
    "/delete/{id}", 
    status_code=status.HTTP_200_OK,
    summary="Cancel / delete cargo load request",
    description="Removes a cargo load request from the boards. Active JWT Customer (Shipper) ownership check required."
)
async def delete_load(
    id: str,
    current_user: dict = Depends(require_customer_role)
):
    return await delete_load_service(id, current_user["id"])

@router.get(
    "/my-trips", 
    response_model=List[LoadRequestResponse], 
    status_code=status.HTTP_200_OK,
    summary="Get driver's accepted cargo shipments",
    description="Lists all cargo load requests currently accepted and assigned to the authenticated driver. Active JWT Driver authorization required."
)
async def get_driver_loads(
    current_user: dict = Depends(require_driver_role)
):
    return await get_driver_loads_service(current_user["id"])

@router.put(
    "/complete/{id}", 
    response_model=LoadRequestResponse, 
    status_code=status.HTTP_200_OK,
    summary="Mark cargo shipment as completed",
    description="Updates the shipment status to completed. Active JWT authorization (must be the shipper or assigned driver) required."
)
async def complete_load(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    return await complete_load_service(id, current_user["id"])
